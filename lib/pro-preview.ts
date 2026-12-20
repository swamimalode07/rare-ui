import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// proxy.ts repeats both values in its matcher, which has to be constant
export const PREVIEW_COOKIE = "rareui-pro-preview";
export const PREVIEW_PATH = "/pro-preview";

const THIRTY_DAYS = 60 * 60 * 24 * 30;

// lets the owner see the pro build on the live domain while everyone else gets the normal site
export function proPreview(request: NextRequest): NextResponse | null {
  const secret = process.env.PRO_PREVIEW_KEY;
  const target = process.env.PRO_PREVIEW_URL;
  const bypass = process.env.PRO_PREVIEW_BYPASS;
  if (!secret || !target || !bypass) return null;

  const { pathname, search, searchParams } = request.nextUrl;

  if (pathname === PREVIEW_PATH) {
    if (searchParams.get("key") !== secret) return null;
    const response = NextResponse.redirect(new URL("/", request.url));
    response.headers.set("Cache-Control", "no-store");
    response.headers.set("Referrer-Policy", "no-referrer");
    response.cookies.set(PREVIEW_COOKIE, secret, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      maxAge: THIRTY_DAYS,
      path: "/",
    });
    return response;
  }

  if (request.cookies.get(PREVIEW_COOKIE)?.value !== secret) return null;

  const headers = new Headers(request.headers);
  // the copy must never see the cookie, or it could forward to itself forever
  headers.delete("cookie");
  headers.set("x-vercel-protection-bypass", bypass);
  const response = NextResponse.rewrite(new URL(`${pathname}${search}`, target), {
    request: { headers },
  });
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
