import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === '/') {
    return NextResponse.redirect(new URL('/admin/dashboard', request.url));
  }

  const isAuthPage =
    pathname === '/admin/login' || pathname === '/admin/forgot-password';
  const isApiRoute = pathname.startsWith('/api/');

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    const hasDemoSession = request.cookies.get('cg_demo_session')?.value === '1';

    if (isApiRoute) {
      if (pathname.startsWith('/api/auth/')) {
        return NextResponse.next();
      }
      if (!hasDemoSession) {
        return NextResponse.json(
          { success: false, error: 'Unauthorized' },
          { status: 401 }
        );
      }
      if (request.method === 'GET') {
        if (pathname === '/api/reports') {
          return NextResponse.json({
            success: true,
            data: {
              topColleges: [],
              topExams: [],
              topBlogs: [],
              enquiryStatusCounts: {},
              totalEnquiries: 0,
              totalRegistrations: 0,
            },
          });
        }
        return NextResponse.json({
          success: true,
          data: [],
          categories: [],
          counsellors: [],
          roles: [],
          permissions: [],
          admins: [],
          settings: [],
          profile: {
            id: 'demo-admin',
            email: 'admin@campusguide.in',
            fullName: 'CampusGuide Admin',
            roleName: 'Super Admin (Preview)',
          },
          meta: { page: 1, limit: 20, total: 0, totalPages: 0 },
        });
      }
      return NextResponse.json(
        {
          success: false,
          error:
            'Add NEXT_PUBLIC_SUPABASE_URL in apps/admin/.env.local and restart the server to save changes to Supabase.',
        },
        { status: 400 }
      );
    }

    if (!hasDemoSession && pathname.startsWith('/admin') && !isAuthPage) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
    if (hasDemoSession && isAuthPage) {
      return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    }
    return NextResponse.next();
  }

  let response = NextResponse.next({
    request: { headers: request.headers },
  });

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options?: CookieOptions }>) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({
          request: { headers: request.headers },
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && pathname.startsWith('/admin') && !isAuthPage) {
    const loginUrl = new URL('/admin/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (user && isAuthPage) {
    return NextResponse.redirect(new URL('/admin/dashboard', request.url));
  }

  return response;
}

export const config = {
  matcher: ['/', '/admin/:path*', '/api/:path*'],
};
