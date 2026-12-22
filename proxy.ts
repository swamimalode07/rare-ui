import { NextResponse } from "next/server";
import type { NextFetchEvent, NextRequest } from "next/server";
import { isReleased } from "@/lib/flags";
import { installerId, trackInstall } from "@/lib/installs";
import { proPreview } from "@/lib/pro-preview";

export const config = {
  matcher: [
    "/r/:path*",
    "/components/:slug",
    "/pro-preview",
    {
      source: "/:path*",
      has: [{ type: "cookie", key: "rareui-pro-preview" }],
    },
  ],
};

export function proxy(request: NextRequest, event: NextFetchEvent) {
  const preview = proPreview(request);
  if (preview) return preview;

  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/components/")) {
    if (process.env.NODE_ENV === "development" || isReleased(pathname)) {
      return NextResponse.next();
    }
    // the catch-all slug page renders the docs not-found with a 404
    return NextResponse.rewrite(new URL("/components/unreleased", request.url));
  }

  if (!pathname.startsWith("/r/")) return NextResponse.next();

  const component = requestedComponent(pathname);
  const agent = request.headers.get("user-agent") ?? "";

  // the cli names itself; browsers and crawlers hit the same urls and are not installs
  if (component && agent.toLowerCase().includes("shadcn")) {
    event.waitUntil(report(component, request));
  }

  return NextResponse.next();
}

async function report(component: string, request: NextRequest) {
  await trackInstall({
    component,
    installerId: await installerId(request.headers.get("x-forwarded-for")),
  });
}

// next treats the .json as an optional suffix, so the path can arrive either way
function requestedComponent(pathname: string) {
  const name = pathname.slice("/r/".length).replace(/\.json$/, "");
  if (!name || name.includes("/") || name === "registry") return null;
  return name;
}
