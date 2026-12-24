import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const PUBLIC_AUTH_PAGES = new Set(['/admin/login', '/admin/forgot-password']);
const PUBLIC_API_PREFIXES = ['/api/auth/login', '/api/auth/logout', '/api/auth/demo-login'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === '/') {
    return NextResponse.redirect(new URL('/admin/dashboard', request.url));
  }

  const isAuthPage = PUBLIC_AUTH_PAGES.has(pathname);
  const isApiRoute = pathname.startsWith('/api/');
  const isPublicAuthApi = PUBLIC_API_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    const hasDemoSession = request.cookies.get('cg_demo_session')?.value === '1';

    if (isApiRoute) {
      if (isPublicAuthApi) {
        return NextResponse.next();
      }
      if (!hasDemoSession) {
        return NextResponse.json(
          { success: false, error: 'Unauthorized: Admin authentication required.' },
          { status: 401 }
        );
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

  if (isPublicAuthApi) {
    return response;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let isActiveAdmin = false;
  if (user) {
    const { data: adminProfile } = await supabase
      .from('admin_profiles')
      .select('id, is_active')
      .eq('id', user.id)
      .maybeSingle();

    isActiveAdmin = Boolean(adminProfile && adminProfile.is_active === true);
  }

  // Strictly block non-admin / unauthenticated requests on every Admin API endpoint
  if (isApiRoute) {
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Please log in as an administrator.' },
        { status: 401 }
      );
    }
    if (!isActiveAdmin) {
      return NextResponse.json(
        {
          success: false,
          error: 'Forbidden: Only authorized administrators can access the Admin Panel.',
        },
        { status: 403 }
      );
    }
    return response;
  }

  // Strictly block non-admin / unauthenticated users from entering /admin/* pages
  if (pathname.startsWith('/admin') && !isAuthPage) {
    if (!user) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('next', pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (!isActiveAdmin) {
      await supabase.auth.signOut();
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('error', 'unauthorized');
      const deniedResponse = NextResponse.redirect(loginUrl);
      response.cookies.getAll().forEach((c) => {
        deniedResponse.cookies.set(c.name, c.value, c);
      });
      return deniedResponse;
    }
  }

  // Only redirect away from login/forgot-password if the user is an active Admin
  if (isActiveAdmin && isAuthPage) {
    return NextResponse.redirect(new URL('/admin/dashboard', request.url));
  }

  return response;
}

export const config = {
  matcher: ['/', '/admin/:path*', '/api/:path*'],
};
