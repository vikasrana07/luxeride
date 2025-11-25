import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const AUTH_REQUIRED_ROUTES = [
  "/profile",
  "/bookings",
  "/my-bookings",
  "/checkout",
  "/cars/add",
  "/cars/edit",
  "/cars/",
  "/dashboard",
];

const ADMIN_ROUTES = [
  "/admin",
  "/admin/cars",
  "/admin/bookings",
  "/admin/users",
];

export async function updateSession(request: NextRequest) {
  const url = new URL(request.url);
  const response = NextResponse.next();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies?.getAll?.() ?? [];
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            response.cookies.set(name, value)
          );
        },
      },
    }
  );

  const { data } = await supabase.auth.getClaims();
  const user = data?.claims || null;

  const pathname = url.pathname;

  const isAuthRoute =
    AUTH_REQUIRED_ROUTES.some((route) => pathname.startsWith(route)) ||
    (pathname.startsWith("/cars/") && pathname.endsWith("/checkout"));

  const isAdminRoute = ADMIN_ROUTES.some((route) =>
    pathname.startsWith(route)
  );

  const isLoginPage =
    pathname.startsWith("/login") || pathname.startsWith("/auth");

  // ⭐ If already logged in → redirect away from login/signup pages
  if (user && isLoginPage) {
    return NextResponse.redirect(new URL("/my-bookings", url.origin));
  }

  // 🔐 Block unauthenticated users from protected routes
  if (!user && isAuthRoute && !isLoginPage) {
    const loginUrl = new URL("/auth/login", url.origin);
    loginUrl.searchParams.set("redirect", pathname); 
    return NextResponse.redirect(loginUrl);
  }

  // 🔐 Admin-only routes
  if (isAdminRoute) {
    if (!user) {
      const loginUrl = new URL("/auth/login", url.origin);
      loginUrl.searchParams.set("redirect", pathname); 
      return NextResponse.redirect(loginUrl);
    }

    const role =
      user.role || user.app_metadata?.role;

    if (role !== "admin") {
      return NextResponse.redirect(new URL("/not-authorized", url.origin));
    }
  }

  return response;
}
