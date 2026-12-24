import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi, logActivity } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { STORAGE_BUCKETS } from '@shared/constants';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
  'image/avif',
  'image/gif',
]);

const EXT_BY_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
  'image/avif': 'avif',
  'image/gif': 'gif',
};

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

export async function POST(req: NextRequest) {
  const { session, error } = await requireAdminApi([
    'media:write',
    'colleges:write',
    'blogs:write',
    'exams:write',
  ]);
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const bucket = ((formData.get('bucket') as string) || 'website-assets').trim();
    const rawFolder = ((formData.get('folder') as string) || 'general-assets').trim();
    const altText = ((formData.get('alt_text') as string) || '').trim();

    if (!file || typeof file.arrayBuffer !== 'function') {
      return NextResponse.json({ success: false, error: 'No image file provided.' }, { status: 400 });
    }

    if (file.size <= 0) {
      return NextResponse.json({ success: false, error: 'Selected image file is empty.' }, { status: 400 });
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Unsupported file type. Allowed formats: PNG, JPG, WEBP, SVG, AVIF, GIF.',
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, error: 'File size exceeds the 10 MB maximum limit.' },
        { status: 400 }
      );
    }

    if (!STORAGE_BUCKETS.includes(bucket as (typeof STORAGE_BUCKETS)[number])) {
      return NextResponse.json({ success: false, error: 'Invalid storage bucket.' }, { status: 400 });
    }

    const folder = rawFolder.replace(/[^a-zA-Z0-9-_/]/g, '').replace(/^\/+|\/+$/g, '') || 'general-assets';
    const ext = EXT_BY_MIME[file.type] || file.name.split('.').pop()?.toLowerCase() || 'png';
    const safeName =
      file.name
        .replace(/\.[^/.]+$/, '')
        .toLowerCase()
        .replace(/[^a-z0-9-_]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 48) || 'asset';
    const storagePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}.${ext}`;

    // Use service-role client on the server after active-admin session verification
    // so role-specific RLS differences never block valid college/media uploads.
    const supabase = process.env.SUPABASE_SERVICE_ROLE_KEY
      ? createAdminSupabaseClient()
      : await createServerSupabaseClient();

    const arrayBuffer = await file.arrayBuffer();

    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(storagePath, arrayBuffer, {
        contentType: file.type,
        cacheControl: '31536000',
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { success: false, error: `Storage upload failed: ${uploadError.message}` },
        { status: 500 }
      );
    }

    const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(storagePath);
    if (!urlData?.publicUrl) {
      return NextResponse.json(
        { success: false, error: 'Failed to resolve public URL from Supabase Storage.' },
        { status: 500 }
      );
    }

    const { data: mediaRecord, error: dbError } = await supabase
      .from('media')
      .insert({
        file_name: file.name,
        bucket,
        storage_path: storagePath,
        public_url: urlData.publicUrl,
        mime_type: file.type,
        size_bytes: file.size,
        alt_text: altText || file.name,
        folder,
        uploaded_by: session.userId,
      })
      .select()
      .single();

    if (dbError) {
      // Do not fail the college image upload if only the auxiliary media catalog insert had an issue,
      // but still return the verified public URL.
      await logActivity({
        adminId: session.userId,
        action: 'uploaded',
        module: 'media',
        entityLabel: file.name,
        metadata: { bucket, storagePath, publicUrl: urlData.publicUrl },
      });

      return NextResponse.json({
        success: true,
        data: {
          id: null,
          file_name: file.name,
          bucket,
          storage_path: storagePath,
          public_url: urlData.publicUrl,
          mime_type: file.type,
          size_bytes: file.size,
          folder,
        },
      });
    }

    await logActivity({
      adminId: session.userId,
      action: 'uploaded',
      module: 'media',
      entityId: mediaRecord.id,
      entityLabel: file.name,
    });

    return NextResponse.json({ success: true, data: mediaRecord });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : 'Upload failed' },
      { status: 500 }
    );
  }
}
