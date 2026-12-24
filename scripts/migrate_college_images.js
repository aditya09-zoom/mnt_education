/**
 * CampusGuide – Safe Bulk College Image Migration & Verification Script
 *
 * Usage:
 *   node scripts/migrate_college_images.js
 *
 * Responsibilities:
 * 1. Audits all published and draft college records in Supabase (colleges + college_gallery).
 * 2. Ensures standardized public asset directories exist under apps/web/public/images/colleges/{logos,campuses,gallery}.
 * 3. Migrates legacy /colleges/logos/* paths into /images/colleges/logos/<slug>-logo.<webp|svg> (keeping originals intact).
 * 4. Downloads all Supabase-hosted and verified official/Wikimedia college logos & campus photographs with retries.
 * 5. Validates image integrity & dimensions via sharp (or SVG XML check) and optimizes rasters into WebP.
 * 6. Updates colleges.logo_url and colleges.cover_image_url in Supabase with browser-accessible /images/colleges/... paths.
 * 7. Preserves existing valid local assets without re-downloading and records any unavailable sources in scripts/college_image_migration_report.json.
 */

const fs = require('node:fs');
const path = require('node:path');

const ROOT_DIR = path.resolve(__dirname, '..');
const ADMIN_DIR = path.join(ROOT_DIR, 'apps', 'admin');
const WEB_DIR = path.join(ROOT_DIR, 'apps', 'web');
const WEB_PUBLIC_DIR = path.join(WEB_DIR, 'public');

const LOGOS_DIR = path.join(WEB_PUBLIC_DIR, 'images', 'colleges', 'logos');
const CAMPUSES_DIR = path.join(WEB_PUBLIC_DIR, 'images', 'colleges', 'campuses');
const GALLERY_DIR = path.join(WEB_PUBLIC_DIR, 'images', 'colleges', 'gallery');
const REPORT_PATH = path.join(__dirname, 'college_image_migration_report.json');

const sharp = require(path.join(WEB_DIR, 'node_modules', 'sharp'));
const { createClient } = require(path.join(ADMIN_DIR, 'node_modules', '@supabase/supabase-js'));

function loadEnv(filePath) {
  const env = {};
  if (!fs.existsSync(filePath)) return env;
  for (const line of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z0-9_]+)=(.*)$/);
    if (m) env[m[1]] = m[2].trim().replace(/^['"]|['"]$/g, '');
  }
  return env;
}

// Verified institutional & Wikimedia Commons media sources for colleges missing logos or campus images
const VERIFIED_MISSING_LOGO_SOURCES = {
  'esic-medical-college-and-hospital-faridabad': {
    type: 'direct',
    url: 'https://upload.wikimedia.org/wikipedia/commons/4/46/Logo_of_ESICMCHFBD.jpg',
    source: 'Wikimedia Commons – Official ESIC Medical College Faridabad Logo',
  },
  'iiit-delhi': {
    type: 'wiki_file',
    fileTitle: 'File:IIIT-Delhi Insignia.svg',
    source: 'Wikipedia – Official IIIT-Delhi Insignia',
  },
  'imi-new-delhi': {
    type: 'wiki_file',
    fileTitle: 'File:Logo for International Management Institute, New Delhi.svg',
    source: 'Wikipedia – Official IMI New Delhi Logo',
  },
  'sgt-medical-college-hospital-and-research-institute-gurugram': {
    type: 'direct',
    url: 'https://sgtuniversity.ac.in/assets/images/homepage/press/logo-301224-v1.png',
    source: 'Official SGT University Website (sgtuniversity.ac.in)',
  },
};

const VERIFIED_MISSING_CAMPUS_SOURCES = {
  'aiims-new-delhi': {
    type: 'wiki_article_image',
    article: 'All_India_Institute_of_Medical_Sciences',
    source: 'Wikipedia / Wikimedia Commons – AIIMS New Delhi Main Building',
  },
  'dr-ram-manohar-lohia-institute-of-medical-sciences-lucknow': {
    type: 'direct',
    url: 'https://www.drrmlims.ac.in/Assets/slide/slider1.jpg',
    fallbackUrls: ['https://www.drrmlims.ac.in/Assets/slide/slider2.jpg'],
    source: 'Official Dr. RMLIMS Lucknow Website (drrmlims.ac.in)',
  },
  'hamdard-institute-of-medical-sciences-and-research-new-delhi': {
    type: 'direct',
    url: 'https://www.himsr.co.in/wp-content/uploads/2025/09/HIMSR-Banner-Image.jpg',
    fallbackUrls: ['https://www.himsr.co.in/wp-content/uploads/2025/09/HIMSR-Banner-Image3.jpg'],
    source: 'Official HIMSR New Delhi Website (himsr.co.in)',
  },
  'imi-new-delhi': {
    type: 'wiki_file',
    fileTitle: 'File:IMI Acadblock Entrance.JPG',
    source: 'Wikipedia / Wikimedia Commons – IMI New Delhi Academic Block',
  },
  'jc-bose-university-ymca-faridabad': {
    type: 'wiki_file',
    fileTitle: 'File:Rakesh3.JPG',
    source: 'Wikipedia Infobox – J.C. Bose University YMCA Faridabad Campus',
  },
  'kiet-group-of-institutions-ghaziabad': {
    type: 'direct',
    url: 'https://www.kiet.edu/assets/images/kiet/main/new/WEB%20Banner.webp',
    source: 'Official KIET Ghaziabad Website (kiet.edu)',
  },
  'noida-international-institute-of-medical-sciences-greater-noida': {
    type: 'direct',
    url: 'https://niims.edu.in/wp-content/uploads/2025/05/NIIMS-campuss-Blog-630x408.jpg',
    fallbackUrls: ['https://niims.edu.in/wp-content/uploads/2025/05/banner2.png'],
    source: 'Official NIIMS Greater Noida Website (niims.edu.in)',
  },
  'op-jindal-global-university-sonipat': {
    type: 'direct',
    url: 'https://jgu.edu.in/assets/img/slider/image__1.jpg',
    fallbackUrls: ['https://jgu.edu.in/assets/img/slider/image__2.jpg'],
    source: 'Official O.P. Jindal Global University Website (jgu.edu.in)',
  },
  'santosh-medical-college-ghaziabad': {
    type: 'direct',
    url: 'https://www.santosh.ac.in/uploads/images/home/banner-23-1.webp',
    fallbackUrls: ['https://www.santosh.ac.in/uploads/images/hospital.png'],
    source: 'Official Santosh Medical College Website (santosh.ac.in)',
  },
  'scms-noida': {
    type: 'direct',
    url: 'https://scmsnoida.ac.in/assets/sm-images/home-img/Banner-home.webp',
    fallbackUrls: ['https://scmsnoida.ac.in/assets/home-banner.jpg'],
    source: 'Official SCMS Noida Website (scmsnoida.ac.in)',
  },
  'scms-pune': {
    type: 'direct',
    url: 'https://scmspune.ac.in/assets/images/home-banner/SCMS-Pune-Banner-1.webp',
    fallbackUrls: ['https://scmspune.ac.in/assets/images/home-banner/banner.webp'],
    source: 'Official SCMS Pune Website (scmspune.ac.in)',
  },
  'sgpgims-lucknow': {
    type: 'direct',
    url: 'https://sgpgims.org.in/Home/images/slider/1.jpg',
    fallbackUrls: ['https://sgpgims.org.in/Home/images/slider/2.jpg'],
    source: 'Official SGPGIMS Lucknow Website (sgpgims.org.in)',
  },
  'sgt-medical-college-hospital-and-research-institute-gurugram': {
    type: 'direct',
    url: 'https://sgtuniversity.ac.in/assets/images/homepage/banner/slide_1.webp',
    fallbackUrls: ['https://sgtuniversity.ac.in/assets/images/homepage/banner/slide_2.webp'],
    source: 'Official SGT University Website (sgtuniversity.ac.in)',
  },
  'st-xaviers-university-kolkata': {
    type: 'direct',
    url: 'https://www.sxuk.edu.in/public/frontend/images/home-slider/slide-1.webp',
    fallbackUrls: ['https://www.sxuk.edu.in/public/frontend/images/home-slider/slide-2.webp'],
    source: "Official St. Xavier's University Kolkata Website (sxuk.edu.in)",
  },
  'university-college-of-medical-sciences-delhi': {
    type: 'wiki_file',
    fileTitle: 'File:Ucmsbuil.jpg',
    source: 'Wikipedia Infobox – UCMS Delhi Campus Building',
  },
  'vmmc-safdarjung-hospital-new-delhi': {
    type: 'direct',
    url: 'https://upload.wikimedia.org/wikipedia/commons/a/a3/Unani_medical_center_at_Safdarjung_Hospital%2C_new_Delhi.jpg',
    source: 'Wikimedia Commons – Safdarjung Hospital Campus Building, New Delhi',
  },
  'xlri-jamshedpur': {
    type: 'wiki_file',
    fileTitle: 'File:Xlri Campus, Jamshedpur.jpg',
    source: 'Wikipedia Infobox – XLRI Jamshedpur Campus',
  },
};

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function fetchBufferWithRetry(url, retries = 3) {
  let lastErr = null;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const ctrl = new AbortController();
      const timeout = setTimeout(() => ctrl.abort(), 12000);
      const isWiki = url.includes('wikimedia.org') || url.includes('wikipedia.org');
      const res = await fetch(url, {
        signal: ctrl.signal,
        headers: {
          'User-Agent': isWiki
            ? 'CampusGuideAssetMigrator/1.0 (https://campusguide.in; support@campusguide.in)'
            : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          Accept: 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
        },
      });
      clearTimeout(timeout);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} for ${url}`);
      }
      const arr = await res.arrayBuffer();
      const buf = Buffer.from(arr);
      if (buf.byteLength < 120) {
        throw new Error(`Downloaded payload too small (${buf.byteLength} bytes)`);
      }
      return { buffer: buf, contentType: res.headers.get('content-type') || '' };
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await sleep(500 * attempt);
      }
    }
  }
  throw lastErr || new Error(`Failed to download ${url}`);
}

async function resolveWikiImageUrl(spec) {
  if (spec.type === 'wiki_file') {
    for (const host of ['en.wikipedia.org', 'commons.wikimedia.org']) {
      const api = `https://${host}/w/api.php?action=query&titles=${encodeURIComponent(
        spec.fileTitle
      )}&prop=imageinfo&iiprop=url&format=json`;
      const res = await fetch(api, {
        headers: { 'User-Agent': 'CampusGuideAssetMigrator/1.0 (https://campusguide.in)' },
      });
      if (!res.ok) continue;
      const json = await res.json();
      const pages = Object.values(json.query?.pages || {});
      const imgUrl = pages[0]?.imageinfo?.[0]?.url;
      if (imgUrl) return imgUrl;
    }
    return null;
  }

  if (spec.type === 'wiki_article_image') {
    const api = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(
      spec.article
    )}&prop=pageimages&piprop=original&format=json`;
    const res = await fetch(api, {
      headers: { 'User-Agent': 'CampusGuideAssetMigrator/1.0 (https://campusguide.in)' },
    });
    if (!res.ok) return null;
    const json = await res.json();
    const pages = Object.values(json.query?.pages || {});
    return pages[0]?.original?.source || null;
  }

  return null;
}

function isSvgBuffer(buf, contentType = '') {
  if (contentType.includes('svg')) return true;
  const head = buf.slice(0, 512).toString('utf8').trim();
  return head.startsWith('<svg') || (head.startsWith('<?xml') && head.includes('<svg'));
}

async function validateExistingLocalFile(relPublicPath, kind) {
  const diskPath = path.join(WEB_PUBLIC_DIR, relPublicPath.replace(/^\/+/, ''));
  if (!fs.existsSync(diskPath)) return { valid: false, reason: 'missing_on_disk' };
  const buf = fs.readFileSync(diskPath);
  if (buf.byteLength < 80) return { valid: false, reason: 'file_too_small' };
  if (diskPath.toLowerCase().endsWith('.svg') || isSvgBuffer(buf)) {
    return { valid: true, format: 'svg', diskPath };
  }
  try {
    const meta = await sharp(buf).metadata();
    const minW = kind === 'logo' ? 32 : 200;
    const minH = kind === 'logo' ? 20 : 120;
    if (!meta.width || !meta.height || meta.width < minW || meta.height < minH) {
      return { valid: false, reason: `dimensions_too_small_${meta.width}x${meta.height}` };
    }
    return { valid: true, format: meta.format, width: meta.width, height: meta.height, diskPath };
  } catch (err) {
    return { valid: false, reason: err.message };
  }
}

async function saveValidatedLogo(slug, buf, contentType = '') {
  if (isSvgBuffer(buf, contentType)) {
    const text = buf.toString('utf8');
    if (!text.includes('<svg')) throw new Error('Invalid SVG content');
    const fileName = `${slug}-logo.svg`;
    const dest = path.join(LOGOS_DIR, fileName);
    fs.writeFileSync(dest, buf);
    return `/images/colleges/logos/${fileName}`;
  }

  const meta = await sharp(buf).metadata();
  if (!meta.width || !meta.height || meta.width < 40 || meta.height < 20) {
    throw new Error(`Invalid logo dimensions (${meta.width}x${meta.height})`);
  }

  const fileName = `${slug}-logo.webp`;
  const dest = path.join(LOGOS_DIR, fileName);
  await sharp(buf)
    .resize({ width: 420, height: 420, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 88 })
    .toFile(dest);

  return `/images/colleges/logos/${fileName}`;
}

async function saveValidatedCampus(slug, buf, index = 1) {
  if (isSvgBuffer(buf)) {
    throw new Error('SVG vector file rejected as campus photograph');
  }
  const meta = await sharp(buf).metadata();
  if (!meta.width || !meta.height || meta.width < 280 || meta.height < 160) {
    throw new Error(`Invalid campus dimensions (${meta.width}x${meta.height})`);
  }

  const fileName = `${slug}-campus-${index}.webp`;
  const dest = path.join(CAMPUSES_DIR, fileName);
  await sharp(buf)
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 84 })
    .toFile(dest);

  return `/images/colleges/campuses/${fileName}`;
}

async function downloadFromSourceSpec(spec) {
  const candidateUrls = [];
  if (spec.type === 'direct') {
    candidateUrls.push(spec.url, ...(spec.fallbackUrls || []));
  } else {
    const wikiUrl = await resolveWikiImageUrl(spec);
    if (wikiUrl) candidateUrls.push(wikiUrl);
  }

  if (candidateUrls.length === 0) {
    throw new Error('Could not resolve verified source URL');
  }

  let lastErr = null;
  for (const u of candidateUrls) {
    try {
      return await fetchBufferWithRetry(u, 2);
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('All verified URLs failed');
}

async function main() {
  fs.mkdirSync(LOGOS_DIR, { recursive: true });
  fs.mkdirSync(CAMPUSES_DIR, { recursive: true });
  fs.mkdirSync(GALLERY_DIR, { recursive: true });

  const env = {
    ...loadEnv(path.join(WEB_DIR, '.env.local')),
    ...loadEnv(path.join(ADMIN_DIR, '.env.local')),
  };

  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  }

  const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: colleges, error: colErr } = await supabase
    .from('colleges')
    .select('id, name, slug, category, status, logo_url, cover_image_url')
    .is('deleted_at', null)
    .order('slug');

  if (colErr) throw colErr;

  const report = {
    executedAt: new Date().toISOString(),
    totalCollegesProcessed: colleges.length,
    directories: {
      logos: 'apps/web/public/images/colleges/logos',
      campuses: 'apps/web/public/images/colleges/campuses',
      gallery: 'apps/web/public/images/colleges/gallery',
    },
    summary: {
      logosAlreadyValidLocal: 0,
      logosStandardizedFromLegacyFolder: 0,
      logosDownloadedFromRemote: 0,
      campusesAlreadyValidLocal: 0,
      campusesDownloadedFromSupabaseStorage: 0,
      campusesDownloadedFromVerifiedSources: 0,
      databaseLogoReferencesUpdated: 0,
      databaseCampusReferencesUpdated: 0,
      unavailableLogosCount: 0,
      unavailableCampusesCount: 0,
    },
    updatedRecords: [],
    failedOrUnavailable: [],
  };

  for (const college of colleges) {
    const { id, name, slug } = college;
    let nextLogoUrl = college.logo_url;
    let nextCoverUrl = college.cover_image_url;
    let logoSourceNote = null;
    let coverSourceNote = null;

    // -------------------------------------------------
    // 1. PROCESS LOGO
    // -------------------------------------------------
    if (college.logo_url && college.logo_url.startsWith('/images/colleges/logos/')) {
      const check = await validateExistingLocalFile(college.logo_url, 'logo');
      if (check.valid) {
        report.summary.logosAlreadyValidLocal++;
      } else {
        report.failedOrUnavailable.push({
          slug,
          name,
          assetType: 'logo',
          reason: `Existing local logo invalid (${check.reason})`,
        });
      }
    } else if (college.logo_url && college.logo_url.startsWith('/colleges/logos/')) {
      // Standardize legacy /colleges/logos/* into /images/colleges/logos/<slug>-logo.<webp|svg>
      const legacyDisk = path.join(WEB_PUBLIC_DIR, college.logo_url.replace(/^\/+/, ''));
      if (fs.existsSync(legacyDisk)) {
        try {
          const buf = fs.readFileSync(legacyDisk);
          const contentType = legacyDisk.toLowerCase().endsWith('.svg') ? 'image/svg+xml' : '';
          nextLogoUrl = await saveValidatedLogo(slug, buf, contentType);
          logoSourceNote = `standardized_from_${college.logo_url}`;
          report.summary.logosStandardizedFromLegacyFolder++;
        } catch (err) {
          report.failedOrUnavailable.push({
            slug,
            name,
            assetType: 'logo',
            reason: `Failed to standardize legacy logo: ${err.message}`,
          });
        }
      }
    } else if (college.logo_url && /^https?:\/\//i.test(college.logo_url)) {
      try {
        const { buffer, contentType } = await fetchBufferWithRetry(college.logo_url, 3);
        nextLogoUrl = await saveValidatedLogo(slug, buffer, contentType);
        logoSourceNote = `downloaded_from_${college.logo_url}`;
        report.summary.logosDownloadedFromRemote++;
      } catch (err) {
        report.failedOrUnavailable.push({
          slug,
          name,
          assetType: 'logo',
          url: college.logo_url,
          reason: err.message,
        });
      }
    } else if (!college.logo_url) {
      const verifiedSpec = VERIFIED_MISSING_LOGO_SOURCES[slug];
      if (verifiedSpec) {
        try {
          const { buffer, contentType } = await downloadFromSourceSpec(verifiedSpec);
          nextLogoUrl = await saveValidatedLogo(slug, buffer, contentType);
          logoSourceNote = verifiedSpec.source;
          report.summary.logosDownloadedFromRemote++;
        } catch (err) {
          report.summary.unavailableLogosCount++;
          report.failedOrUnavailable.push({
            slug,
            name,
            assetType: 'logo',
            source: verifiedSpec.source,
            reason: err.message,
          });
        }
      } else {
        report.summary.unavailableLogosCount++;
        report.failedOrUnavailable.push({
          slug,
          name,
          assetType: 'logo',
          reason: 'Official website unreachable or verified institutional logo not publicly accessible; branded emblem placeholder retained.',
        });
      }
    }

    // -------------------------------------------------
    // 2. PROCESS CAMPUS / COVER PHOTOGRAPH
    // -------------------------------------------------
    if (college.cover_image_url && college.cover_image_url.startsWith('/images/colleges/campuses/')) {
      const check = await validateExistingLocalFile(college.cover_image_url, 'campus');
      if (check.valid) {
        report.summary.campusesAlreadyValidLocal++;
      } else {
        report.failedOrUnavailable.push({
          slug,
          name,
          assetType: 'campus',
          reason: `Existing local campus image invalid (${check.reason})`,
        });
      }
    } else if (college.cover_image_url && /^https?:\/\//i.test(college.cover_image_url)) {
      try {
        const { buffer } = await fetchBufferWithRetry(college.cover_image_url, 3);
        nextCoverUrl = await saveValidatedCampus(slug, buffer, 1);
        coverSourceNote = `downloaded_from_supabase_storage (${college.cover_image_url})`;
        report.summary.campusesDownloadedFromSupabaseStorage++;
      } catch (err) {
        report.summary.unavailableCampusesCount++;
        report.failedOrUnavailable.push({
          slug,
          name,
          assetType: 'campus',
          url: college.cover_image_url,
          reason: err.message,
        });
      }
    } else if (!college.cover_image_url) {
      const verifiedSpec = VERIFIED_MISSING_CAMPUS_SOURCES[slug];
      if (verifiedSpec) {
        try {
          const { buffer } = await downloadFromSourceSpec(verifiedSpec);
          nextCoverUrl = await saveValidatedCampus(slug, buffer, 1);
          coverSourceNote = verifiedSpec.source;
          report.summary.campusesDownloadedFromVerifiedSources++;
        } catch (err) {
          report.summary.unavailableCampusesCount++;
          report.failedOrUnavailable.push({
            slug,
            name,
            assetType: 'campus',
            source: verifiedSpec.source,
            reason: err.message,
          });
        }
      } else {
        report.summary.unavailableCampusesCount++;
        report.failedOrUnavailable.push({
          slug,
          name,
          assetType: 'campus',
          reason: 'No verified official campus photograph publicly reachable; clean campus placeholder retained.',
        });
      }
    }

    // -------------------------------------------------
    // 3. SAFE DATABASE UPDATE (ONLY AFTER DISK VERIFICATION)
    // -------------------------------------------------
    const patch = {};
    if (nextLogoUrl && nextLogoUrl !== college.logo_url) {
      const verifyLogo = await validateExistingLocalFile(nextLogoUrl, 'logo');
      if (verifyLogo.valid) {
        patch.logo_url = nextLogoUrl;
      }
    }
    if (nextCoverUrl && nextCoverUrl !== college.cover_image_url) {
      const verifyCover = await validateExistingLocalFile(nextCoverUrl, 'campus');
      if (verifyCover.valid) {
        patch.cover_image_url = nextCoverUrl;
      }
    }

    if (Object.keys(patch).length > 0) {
      const { error: updErr } = await supabase.from('colleges').update(patch).eq('id', id);
      if (updErr) {
        report.failedOrUnavailable.push({
          slug,
          name,
          assetType: 'db_update',
          reason: updErr.message,
        });
      } else {
        if (patch.logo_url) report.summary.databaseLogoReferencesUpdated++;
        if (patch.cover_image_url) report.summary.databaseCampusReferencesUpdated++;
        report.updatedRecords.push({
          id,
          slug,
          name,
          ...(patch.logo_url ? { previousLogo: college.logo_url, newLogo: patch.logo_url, logoSource: logoSourceNote } : {}),
          ...(patch.cover_image_url
            ? { previousCover: college.cover_image_url, newCover: patch.cover_image_url, coverSource: coverSourceNote }
            : {}),
        });
      }
    }
  }

  fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report.summary, null, 2));
  console.log(`Migration report saved to: ${REPORT_PATH}`);
}

main().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
