import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;

  // Public paths that don't need auth
  const publicPaths = ['/', '/login', '/signup', '/forgot-password', '/auth/callback'];
  if (publicPaths.some(p => path === p || path.startsWith('/auth/'))) {
    return supabaseResponse;
  }

  // Redirect unauthenticated users to login
  if (!user) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  // Get user role from database
  const { data: profile } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single();

  const role = profile?.role;

  // Role-based route protection
  if (path.startsWith('/admin') && role !== 'admin') {
    const url = request.nextUrl.clone();
    url.pathname = role === 'teacher' ? '/teacher' : '/student';
    return NextResponse.redirect(url);
  }

  if (path.startsWith('/teacher') && role !== 'teacher' && role !== 'admin') {
    const url = request.nextUrl.clone();
    url.pathname = role === 'student' ? '/student' : '/login';
    return NextResponse.redirect(url);
  }

  if (path.startsWith('/student') && role !== 'student' && role !== 'admin') {
    const url = request.nextUrl.clone();
    url.pathname = role === 'teacher' ? '/teacher' : '/login';
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
