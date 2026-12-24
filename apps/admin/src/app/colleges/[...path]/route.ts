import { type NextRequest } from 'next/server';
import { serveWebPublicAsset } from '@/lib/media/serveWebPublicAsset';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return serveWebPublicAsset('colleges', path);
}
