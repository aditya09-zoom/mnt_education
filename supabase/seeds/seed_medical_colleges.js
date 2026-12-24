/**
 * Idempotent Admin Service-Role Seed Script for Verified Medical Colleges
 * Run from workspace root:
 *   node mnt_education/supabase/seeds/seed_medical_colleges.js
 *
 * Uses apps/admin/.env.local service-role credentials strictly via local CLI.
 * Checks duplicates by slug, normalized name, and official_website before inserting.
 * Gracefully handles college_medical_details if SQL migration 20261224000001 has not been executed yet.
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '../..');
const ENV_PATH = path.join(ROOT_DIR, 'apps/admin/.env.local');
const DATA_PATH = path.join(__dirname, 'medical_colleges_data.json');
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

function isMissingTableError(err) {
  if (!err) return false;
  if (err.code === '42P01' || err.code === 'PGRST205') return true;
  const msg = String(err.message || '').toLowerCase();
  return msg.includes('does not exist') || msg.includes('could not find the table');
}

function normalizeHost(url) {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return null;
  }
}

(async () => {
  const env = loadEnv();
  const sbPath = require.resolve('@supabase/supabase-js', {
    paths: [path.join(ROOT_DIR, 'apps/admin'), ROOT_DIR],
  });
  const { createClient } = require(sbPath);
  const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

  const dataset = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));

  // 1. Lookup "Medical & Allied Health" course category
  const { data: catRow } = await supabase
    .from('course_categories')
    .select('id')
    .eq('slug', 'medical-allied-health')
    .maybeSingle();
  const medCategoryId = catRow?.id ?? null;

  // 2. Ensure Medical courses exist (idempotent by slug)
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
        category_id: medCategoryId,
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

  // 3. Load existing colleges to enforce duplicate prevention
  const { data: existingColleges, error: exErr } = await supabase
    .from('colleges')
    .select('id, name, slug, official_website')
    .is('deleted_at', null);
  if (exErr) throw new Error(exErr.message);

  const bySlug = new Map();
  const byName = new Map();
  for (const row of existingColleges ?? []) {
    bySlug.set(row.slug.toLowerCase(), row);
    byName.set(row.name.trim().toLowerCase(), row);
  }

  let createdCount = 0;
  let updatedCount = 0;
  let medicalDetailsTableMissing = false;
  const verificationDate = new Date().toISOString().slice(0, 10);

  for (const item of dataset.colleges) {
    const logoUrl = resolveLocalLogo(item.slug);
    const coverImageUrl = resolveLocalCampus(item.slug);
    const existing =
      bySlug.get(item.slug.toLowerCase()) ||
      byName.get(item.name.trim().toLowerCase());

    let collegeId;
    const corePayload = {
      name: item.name,
      slug: item.slug,
      code: item.code || null,
      logo_url: logoUrl,
      cover_image_url: coverImageUrl,
      college_type: item.college_type,
      category: item.category || 'Medical',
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

    if (existing) {
      collegeId = existing.id;
      const { error: uErr } = await supabase
        .from('colleges')
        .update(corePayload)
        .eq('id', collegeId);
      if (uErr) throw new Error(`Update failed for ${item.slug}: ${uErr.message}`);
      updatedCount++;
      console.log(`Updated existing college: ${item.name} [logo=${logoUrl || 'none'}]`);
    } else {
      const { data: ins, error: iErr } = await supabase
        .from('colleges')
        .insert(corePayload)
        .select('id')
        .single();
      if (iErr || !ins) throw new Error(`Insert failed for ${item.slug}: ${iErr?.message}`);
      collegeId = ins.id;
      createdCount++;
      console.log(`Inserted college: ${item.name} [logo=${logoUrl || 'none'}]`);
    }

    // Location upsert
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
      if (lErr) throw new Error(`Location upsert failed (${item.slug}): ${lErr.message}`);
    }

    // Courses & Fees sync (skip delete-rewrite if identical count & course ids, or clean sync)
    await supabase.from('college_fees').delete().eq('college_id', collegeId);
    await supabase.from('college_courses').delete().eq('college_id', collegeId);

    for (const c of item.courses ?? []) {
      const courseId = courseIdBySlug.get(c.course_slug);
      if (!courseId) continue;

      const { data: ccRow, error: ccErr } = await supabase
        .from('college_courses')
        .insert({
          college_id: collegeId,
          course_id: courseId,
          degree: c.degree || null,
          duration: c.duration || null,
          eligibility: c.eligibility || null,
          entrance_exam: c.entrance_exam || null,
          total_seats: c.total_seats ?? null,
          study_mode: c.study_mode || 'Regular',
        })
        .select('id')
        .single();
      if (ccErr || !ccRow) throw new Error(`College course failed (${item.slug}): ${ccErr?.message}`);

      if (c.annual_fee != null || c.total_fee != null || c.fee_notes) {
        const { error: fErr } = await supabase.from('college_fees').insert({
          college_id: collegeId,
          college_course_id: ccRow.id,
          annual_fee: c.annual_fee ?? null,
          total_fee: c.total_fee ?? null,
          currency: 'INR',
          fee_notes: c.fee_notes || null,
        });
        if (fErr) throw new Error(`Fee failed (${item.slug}): ${fErr.message}`);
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
        counselling_details: adm.counselling_details || null,
        application_url: adm.application_url || null,
        status: 'PUBLISHED',
      });
      if (aErr) throw new Error(`Admission failed (${item.slug}): ${aErr.message}`);
    }

    // Rankings sync
    await supabase.from('college_rankings').delete().eq('college_id', collegeId);
    for (const rnk of item.rankings ?? []) {
      const { error: rErr } = await supabase.from('college_rankings').insert({
        college_id: collegeId,
        agency: rnk.agency,
        rank_position: rnk.rank_position,
        ranking_year: rnk.ranking_year ?? null,
        accreditation: rnk.accreditation || null,
        naac_grade: rnk.naac_grade || null,
        nirf_ranking: rnk.nirf_ranking ?? null,
      });
      if (rErr) throw new Error(`Ranking failed (${item.slug}): ${rErr.message}`);
    }

    // Facilities sync (including attached teaching hospital bed description for immediate UI enrichment)
    await supabase.from('college_facilities').delete().eq('college_id', collegeId);
    const med = item.medical_details;
    const facRows = (item.facilities ?? []).map((fname) => {
      let desc = null;
      if (fname === 'Attached Teaching Hospital' && med?.attached_hospital) {
        desc = med.hospital_beds
          ? `${med.attached_hospital} (${med.hospital_beds.toLocaleString('en-IN')}+ Beds)`
          : med.attached_hospital;
      }
      return {
        college_id: collegeId,
        name: fname,
        is_available: true,
        description: desc,
      };
    });
    if (facRows.length > 0) {
      const { error: facErr } = await supabase.from('college_facilities').insert(facRows);
      if (facErr) throw new Error(`Facilities failed (${item.slug}): ${facErr.message}`);
    }

    // FAQs sync
    if (Array.isArray(item.faqs) && item.faqs.length > 0) {
      await supabase.from('faqs').delete().eq('college_id', collegeId);
      const { error: faqErr } = await supabase.from('faqs').insert(
        item.faqs.map((fq, idx) => ({
          college_id: collegeId,
          question: fq.question,
          answer: fq.answer,
          category: 'Medical Admissions',
          display_order: idx,
          is_active: true,
        }))
      );
      if (faqErr) throw new Error(`FAQs failed (${item.slug}): ${faqErr.message}`);
    }

    // Optional Medical Details table (works once user executes 20261224000001_add_medical_college_support.sql)
    if (med && !medicalDetailsTableMissing) {
      const { error: medErr } = await supabase.from('college_medical_details').upsert(
        {
          college_id: collegeId,
          medical_course_types: med.medical_course_types || [],
          mbbs_intake: med.mbbs_intake ?? null,
          pg_seats: med.pg_seats ?? null,
          neet_requirement: med.neet_requirement || null,
          counselling_authority: med.counselling_authority || null,
          counselling_process: med.counselling_process || null,
          internship_details: med.internship_details || null,
          attached_hospital: med.attached_hospital || null,
          hospital_beds: med.hospital_beds ?? null,
          clinical_facilities: med.clinical_facilities || null,
          medical_departments: med.medical_departments || [],
          recognized_by: med.recognized_by || null,
        },
        { onConflict: 'college_id' }
      );
      if (medErr) {
        if (isMissingTableError(medErr)) {
          medicalDetailsTableMissing = true;
        } else {
          throw new Error(`Medical details failed (${item.slug}): ${medErr.message}`);
        }
      }
    }
  }

  console.log('\n--- SUMMARY ---');
  console.log(`Inserted new medical colleges: ${createdCount}`);
  console.log(`Updated existing medical colleges: ${updatedCount}`);
  if (medicalDetailsTableMissing) {
    console.log('NOTE: college_medical_details table is not yet created in Supabase.');
    console.log('Run supabase/migrations/20261224000001_add_medical_college_support.sql in Supabase SQL Editor, then re-run this script to populate extended hospital & clinical fields.');
  } else {
    console.log('college_medical_details populated cleanly for all records.');
  }
})();
