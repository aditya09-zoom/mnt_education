import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';

const MIME_BY_EXT: Record<string, string> = {
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
};

function findWebPublicDir(): string | null {
  const candidates = [
    path.resolve(process.cwd(), '../web/public'),
    path.resolve(process.cwd(), 'apps/web/public'),
    path.resolve(process.cwd(), '../../apps/web/public'),
  ];
  for (const dir of candidates) {
    if (fsSync.existsSync(dir)) {
      return dir;
    }
  }
  return null;
}

export async function serveWebPublicAsset(
  prefix: 'images' | 'colleges',
  segments: string[]
): Promise<NextResponse> {
  if (!Array.isArray(segments) || segments.length === 0) {
    return new NextResponse('Not Found', { status: 404 });
  }

  const sanitizedSegments = segments.map((s) => decodeURIComponent(s));
  if (sanitizedSegments.some((s) => !s || s === '.' || s === '..' || s.includes('\\') || s.includes('\0'))) {
    return new NextResponse('Invalid Path', { status: 400 });
  }

  const webPublicRoot = findWebPublicDir();
  if (webPublicRoot) {
    const allowedSubRoot = path.resolve(webPublicRoot, prefix);
    const targetFile = path.resolve(allowedSubRoot, ...sanitizedSegments);

    if (!targetFile.startsWith(allowedSubRoot + path.sep)) {
      return new NextResponse('Forbidden', { status: 403 });
    }

    try {
      const stat = await fs.stat(targetFile);
      if (stat.isFile()) {
        const ext = path.extname(targetFile).toLowerCase();
        const contentType = MIME_BY_EXT[ext] || 'application/octet-stream';
        const buffer = await fs.readFile(targetFile);
        return new NextResponse(new Uint8Array(buffer), {
          status: 200,
          headers: {
            'Content-Type': contentType,
            'Content-Length': String(buffer.byteLength),
            'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
          },
        });
      }
    } catch {
      // Fall through to remote web origin fallback or 404
    }
  }

  const webOrigin = (process.env.NEXT_PUBLIC_WEB_URL || '').trim().replace(/\/+$/, '');
  if (webOrigin && /^https?:\/\//i.test(webOrigin)) {
    const remoteUrl = `${webOrigin}/${prefix}/${sanitizedSegments.map(encodeURIComponent).join('/')}`;
    return NextResponse.redirect(remoteUrl, 307);
  }

  return new NextResponse('Asset Not Found', { status: 404 });
}
