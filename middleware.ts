import createIntlMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "@/i18n/routing";
import { updateSession } from "@/lib/supabase/middleware";

const intl = createIntlMiddleware(routing);
const COOKIE = "NEXT_LOCALE";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Staff panel: English only, no locale prefix; just keep the auth session fresh.
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const response = NextResponse.next({ request });
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return updateSession(request, response);
  }
  const first = pathname.split("/")[1];
  const hasLocalePrefix = (routing.locales as readonly string[]).includes(first);

  // Tamil by default; a language the visitor picked earlier (cookie) wins over the browser's.
  if (!hasLocalePrefix) {
    const saved = request.cookies.get(COOKIE)?.value;
    const locale =
      saved && (routing.locales as readonly string[]).includes(saved)
        ? saved
        : routing.defaultLocale;
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(url);
  }

  const response = intl(request);
  // Remember the language the visitor is now reading.
  if (request.cookies.get(COOKIE)?.value !== first) {
    response.cookies.set(COOKIE, first, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  }
  return updateSession(request, response);
}

export const config = {
  // Skip Next internals, API routes and static files.
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
