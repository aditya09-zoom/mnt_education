

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '../..');
const ENV_PATH = path.join(ROOT_DIR, 'apps/admin/.env.local');
const DATA_PATH = path.join(__dirname, 'management_colleges_data.json');
const LOGOS_DIR = path.join(ROOT_DIR, 'apps/web/public/images/colleges/logos');
const CAMPUSES_DIR = path.join(ROOT_DIR, 'apps/web/public/images/colleges/campuses');

function loadEnv() {
  if (!fs.existsSync(ENV_PATH)) {
    throw new Error(`Missing env file at ${ENV_PATH}`);
  }
  const envText = fs.readFileSync(ENV_PATH, 'utf8');
  const env = {};
  for (const line of envText.split(/\r?\n/)) {
    const m = line.match(/^([^#=]+)=(.*)$/);
    if (m) env[m[1].trim()] = m[2].trim().replace(/^["']|["']$/g, '');
  }
  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required in apps/admin/.env.local');
  }
  return env;
}

function resolveLocalLogo(slug) {
  for (const ext of ['.svg', '.png', '.webp', '.jpg']) {
    const fp = path.join(LOGOS_DIR, `${slug}${ext}`);
    if (fs.existsSync(fp) && fs.statSync(fp).size >= 400) {
      return `/images/colleges/logos/${slug}${ext}`;
    }
  }
  return null;
}

function resolveLocalCampus(slug) {
  for (const ext of ['.jpg', '.jpeg', '.webp', '.png']) {
    const fp = path.join(CAMPUSES_DIR, `${slug}${ext}`);
    if (fs.existsSync(fp) && fs.statSync(fp).size >= 10000) {
      return `/images/colleges/campuses/${slug}${ext}`;
    }
  }
  return null;
}

function isMissingColumnError(err) {
  if (!err) return false;
  if (err.code === '42703' || err.code === 'PGRST204') return true;
  const msg = String(err.message || '').toLowerCase();
  return msg.includes('column') && (msg.includes('does not exist') || msg.includes('could not find'));
}

function normalizeHost(url) {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return null;
  }
}

async function insertCollegeCourseCompat(supabase, payload) {
  let res = await supabase.from('college_courses').insert(payload).select('id').single();
  if (res.error && isMissingColumnError(res.error)) {
    const {
      program_group,
      work_experience_required,
      course_description,
      application_url,
      academic_year,
      ...basePayload
    } = payload;
    res = await supabase.from('college_courses').insert(basePayload).select('id').single();
  }
  return res;
}

async function insertFeeCompat(supabase, payload) {
  let res = await supabase.from('college_fees').insert(payload);
  if (res.error && isMissingColumnError(res.error)) {
    const { academic_year, ...basePayload } = payload;
    res = await supabase.from('college_fees').insert(basePayload);
  }
  return res;
}

(async () => {
  // Remove non-campus indoor group photo if still present
  const rejectedCampus = path.join(CAMPUSES_DIR, 'st-xaviers-university-kolkata.jpg');
  if (fs.existsSync(rejectedCampus)) {
    fs.unlinkSync(rejectedCampus);
  }

  const env = loadEnv();
  const sbPath = require.resolve('@supabase/supabase-js', {
    paths: [path.join(ROOT_DIR, 'apps/admin'), ROOT_DIR],
  });
  const { createClient } = require(sbPath);
  const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

  const dataset = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));

  // 1. Lookup Management & Business category if present
  const { data: catRows } = await supabase
    .from('course_categories')
    .select('id, slug, name');
  const mgmtCategoryId =
    (catRows || []).find((c) => /management|business|mba/i.test(`${c.slug} ${c.name}`))?.id ?? null;

  // 2. Ensure Management courses exist (idempotent by slug)
  const courseIdBySlug = new Map();
  const { data: existingCourses } = await supabase.from('courses').select('id, slug');
  for (const c of existingCourses ?? []) {
    courseIdBySlug.set(c.slug, c.id);
  }

  for (const courseDef of dataset.courses) {
    if (courseIdBySlug.has(courseDef.slug)) {
      console.log(`Course exists: ${courseDef.name} (${courseDef.slug})`);
      continue;
    }
    const { data: insertedCourse, error: cErr } = await supabase
      .from('courses')
      .insert({
        name: courseDef.name,
        slug: courseDef.slug,
        category_id: mgmtCategoryId,
        level: courseDef.level,
        stream: courseDef.stream,
        degree: courseDef.degree,
        duration: courseDef.duration,
        eligibility: courseDef.eligibility,
        description: courseDef.description,
        entrance_exams: courseDef.entrance_exams,
        status: 'PUBLISHED',
      })
      .select('id, slug')
      .single();

    if (cErr || !insertedCourse) {
      throw new Error(`Failed inserting course ${courseDef.slug}: ${cErr?.message}`);
    }
    courseIdBySlug.set(insertedCourse.slug, insertedCourse.id);
    console.log(`Created course: ${courseDef.name} (${courseDef.slug})`);
  }

  // 3. Load existing colleges to enforce zero duplicate colleges
  const { data: existingColleges, error: exErr } = await supabase
    .from('colleges')
    .select('id, name, slug, official_website, logo_url, cover_image_url')
    .is('deleted_at', null);
  if (exErr) throw new Error(exErr.message);

  const bySlug = new Map();
  const byName = new Map();
  const byHost = new Map();
  for (const row of existingColleges ?? []) {
    bySlug.set(row.slug.toLowerCase(), row);
    byName.set(row.name.trim().toLowerCase(), row);
    const h = normalizeHost(row.official_website);
    if (h) byHost.set(h, row);
  }

  // 4. Enrich existing dedicated Management colleges with Executive MBA / local campus photos (no duplicates)
  for (const enrich of dataset.enrichExisting ?? []) {
    const existing = bySlug.get(enrich.slug.toLowerCase());
    if (!existing) {
      console.warn(`Enrich skipped — slug not found: ${enrich.slug}`);
      continue;
    }

    const localLogo = resolveLocalLogo(enrich.slug);
    const localCampus = resolveLocalCampus(enrich.slug);
    if ((localLogo && !existing.logo_url) || (localCampus && !existing.cover_image_url)) {
      await supabase
        .from('colleges')
        .update({
          ...(localLogo && !existing.logo_url ? { logo_url: localLogo } : {}),
          ...(localCampus && !existing.cover_image_url ? { cover_image_url: localCampus } : {}),
        })
        .eq('id', existing.id);
    }

    const { data: existingLinks } = await supabase
      .from('college_courses')
      .select('id, course_id, specialization')
      .eq('college_id', existing.id);

    for (const c of enrich.addCourses ?? []) {
      const courseId = courseIdBySlug.get(c.course_slug);
      if (!courseId) continue;

      const duplicateLink = (existingLinks ?? []).find(
        (el) =>
          el.course_id === courseId &&
          String(el.specialization || '').toLowerCase() === String(c.specialization || '').toLowerCase()
      );
      if (duplicateLink) {
        console.log(`Enrich course already exists for ${enrich.slug}: ${c.degree}`);
        continue;
      }

      const ccRes = await insertCollegeCourseCompat(supabase, {
        college_id: existing.id,
        course_id: courseId,
        program_group: c.program_group || 'Executive MBA',
        degree: c.degree || null,
        specialization: c.specialization || null,
        duration: c.duration || null,
        eligibility: c.eligibility || null,
        entrance_exam: c.entrance_exam || null,
        total_seats: c.total_seats ?? null,
        study_mode: c.study_mode || 'Regular',
        work_experience_required: c.work_experience_required || null,
        course_description: c.course_description || null,
        application_url: c.application_url || null,
        academic_year: c.academic_year || '2025-26',
      });
      if (ccRes.error || !ccRes.data) {
        throw new Error(`Enrich course insert failed (${enrich.slug}): ${ccRes.error?.message}`);
      }

      if (c.annual_fee != null || c.total_fee != null || c.fee_notes) {
        const fRes = await insertFeeCompat(supabase, {
          college_id: existing.id,
          college_course_id: ccRes.data.id,
          annual_fee: c.annual_fee ?? null,
          total_fee: c.total_fee ?? null,
          currency: 'INR',
          fee_notes: c.fee_notes || null,
          academic_year: c.academic_year || '2025-26',
        });
        if (fRes.error) throw new Error(`Enrich fee failed (${enrich.slug}): ${fRes.error.message}`);
      }
      console.log(`Enriched ${enrich.slug} with ${c.degree} (${c.course_slug})`);
    }
  }

  // 5. Upsert Pan-India Management Colleges
  let createdCount = 0;
  let updatedCount = 0;
  const verificationDate = new Date().toISOString().slice(0, 10);

  for (const item of dataset.colleges) {
    const logoUrl = resolveLocalLogo(item.slug);
    const coverImageUrl = resolveLocalCampus(item.slug);
    const itemHost = normalizeHost(item.official_website);
    const existing =
      bySlug.get(item.slug.toLowerCase()) ||
      byName.get(item.name.trim().toLowerCase()) ||
      (itemHost ? byHost.get(itemHost) : null);

    const corePayload = {
      name: item.name,
      slug: item.slug,
      code: item.code || null,
      logo_url: logoUrl,
      cover_image_url: coverImageUrl,
      college_type: item.college_type,
      category: item.category || 'Management',
      established_year: item.established_year || null,
      official_website: item.official_website || null,
      affiliated_university: item.affiliated_university || null,
      accreditation: item.accreditation || null,
      is_featured: Boolean(item.is_featured),
      featured_rank: item.is_featured ? (item.featured_rank ?? null) : null,
      short_description: item.short_description || null,
      about_college: item.about_college || null,
      key_highlights: item.key_highlights || null,
      information_source: item.information_source || null,
      source_url: item.source_url || null,
      last_verified_at: verificationDate,
      verification_status: 'VERIFIED',
      status: 'PUBLISHED',
    };

    let collegeId;
    if (existing) {
      collegeId = existing.id;
      const { error: uErr } = await supabase
        .from('colleges')
        .update(corePayload)
        .eq('id', collegeId);
      if (uErr) throw new Error(`Update failed (${item.slug}): ${uErr.message}`);
      updatedCount++;
      console.log(`Updated: ${item.name} [logo=${logoUrl || 'null'}, campus=${coverImageUrl || 'null'}]`);
    } else {
      const { data: ins, error: iErr } = await supabase
        .from('colleges')
        .insert(corePayload)
        .select('id')
        .single();
      if (iErr || !ins) throw new Error(`Insert failed (${item.slug}): ${iErr?.message}`);
      collegeId = ins.id;
      createdCount++;
      console.log(`Inserted: ${item.name} [logo=${logoUrl || 'null'}, campus=${coverImageUrl || 'null'}]`);
    }

    if (item.location) {
      const { error: lErr } = await supabase.from('college_locations').upsert(
        {
          college_id: collegeId,
          country: item.location.country || 'India',
          state: item.location.state,
          city: item.location.city,
          full_address: item.location.full_address || null,
          pin_code: item.location.pin_code || null,
        },
        { onConflict: 'college_id' }
      );
      if (lErr) throw new Error(`Location failed (${item.slug}): ${lErr.message}`);
    }

    // Overview upsert
    await supabase.from('college_overviews').upsert(
      {
        college_id: collegeId,
        summary: item.short_description || null,
        about_content: item.about_college || null,
        highlights: item.key_highlights || null,
      },
      { onConflict: 'college_id' }
    );

    // Sync courses & fees cleanly
    await supabase.from('college_fees').delete().eq('college_id', collegeId);
    await supabase.from('college_courses').delete().eq('college_id', collegeId);

    for (const c of item.courses ?? []) {
      const courseId = courseIdBySlug.get(c.course_slug);
      if (!courseId) continue;

      const ccRes = await insertCollegeCourseCompat(supabase, {
        college_id: collegeId,
        course_id: courseId,
        program_group: c.program_group || null,
        degree: c.degree || null,
        specialization: c.specialization || null,
        duration: c.duration || null,
        eligibility: c.eligibility || null,
        entrance_exam: c.entrance_exam || null,
        total_seats: c.total_seats ?? null,
        study_mode: c.study_mode || 'Regular',
        work_experience_required: c.work_experience_required || null,
        course_description: c.course_description || null,
        application_url: c.application_url || null,
        academic_year: c.academic_year || '2025-26',
      });
      if (ccRes.error || !ccRes.data) {
        throw new Error(`Course failed (${item.slug} / ${c.course_slug}): ${ccRes.error?.message}`);
      }

      if (c.annual_fee != null || c.total_fee != null || c.fee_notes) {
        const fRes = await insertFeeCompat(supabase, {
          college_id: collegeId,
          college_course_id: ccRes.data.id,
          annual_fee: c.annual_fee ?? null,
          total_fee: c.total_fee ?? null,
          currency: 'INR',
          fee_notes: c.fee_notes || null,
          academic_year: c.academic_year || '2025-26',
        });
        if (fRes.error) throw new Error(`Fee failed (${item.slug}): ${fRes.error.message}`);
      }
    }

    // Admissions sync
    await supabase.from('college_admissions').delete().eq('college_id', collegeId);
    for (const adm of item.admissions ?? []) {
      const { error: aErr } = await supabase.from('college_admissions').insert({
        college_id: collegeId,
        academic_year: adm.academic_year || '2026-27',
        notification_title: adm.notification_title || null,
        admission_process: adm.admission_process || null,
        eligibility_criteria: adm.eligibility_criteria || null,
        entrance_exams: adm.entrance_exams || [],
        application_url: adm.application_url || null,
        status: 'PUBLISHED',
      });
      if (aErr) throw new Error(`Admission failed (${item.slug}): ${aErr.message}`);
    }

    // Placements sync
    await supabase.from('college_placements').delete().eq('college_id', collegeId);
    for (const plc of item.placements ?? []) {
      const parsedYear = parseInt(String(plc.placement_year || plc.academic_year || '2025').slice(0, 4), 10) || 2025;
      const { error: pErr } = await supabase.from('college_placements').insert({
        college_id: collegeId,
        placement_year: parsedYear,
        average_package: plc.average_package ?? null,
        median_package: plc.median_package ?? null,
        highest_package: plc.highest_package ?? null,
        placement_percentage: plc.placement_percentage ?? null,
        top_recruiters: plc.top_recruiters || [],
      });
      if (pErr) throw new Error(`Placement failed (${item.slug}): ${pErr.message}`);
    }

    // Rankings sync
    await supabase.from('college_rankings').delete().eq('college_id', collegeId);
    for (const rnk of item.rankings ?? []) {
      const { error: rErr } = await supabase.from('college_rankings').insert({
        college_id: collegeId,
        agency: rnk.agency,
        rank_position: String(rnk.rank_position),
        ranking_year: rnk.ranking_year ?? null,
        accreditation: rnk.accreditation || null,
        naac_grade: rnk.naac_grade || null,
        nirf_ranking: rnk.nirf_ranking ?? null,
      });
      if (rErr) throw new Error(`Ranking failed (${item.slug}): ${rErr.message}`);
    }

    // Facilities sync
    await supabase.from('college_facilities').delete().eq('college_id', collegeId);
    if ((item.facilities ?? []).length > 0) {
      const facRows = item.facilities.map((fname) => ({
        college_id: collegeId,
        name: fname,
        is_available: true,
        description: null,
      }));
      const { error: facErr } = await supabase.from('college_facilities').insert(facRows);
      if (facErr) throw new Error(`Facilities failed (${item.slug}): ${facErr.message}`);
    }

    // FAQs sync
    await supabase.from('faqs').delete().eq('college_id', collegeId);
    if ((item.faqs ?? []).length > 0) {
      const faqRows = item.faqs.map((f, idx) => ({
        college_id: collegeId,
        question: f.question,
        answer: f.answer,
        category: 'Management Admissions',
        display_order: idx,
        is_active: true,
      }));
      const { error: faqErr } = await supabase.from('faqs').insert(faqRows);
      if (faqErr) throw new Error(`FAQ failed (${item.slug}): ${faqErr.message}`);
    }
  }

  console.log(`\nDONE! Created=${createdCount}, Updated=${updatedCount}`);
})().catch((e) => {
  console.error('SEED ERROR:', e);
  process.exit(1);
});
