import { NextResponse, type NextRequest } from "next/server";
import { openSession, SESSION_COOKIE } from "@/lib/session";

/**
 * Nothing but the login page is reachable without the family code. This covers
 * the files in public/ too (family photo, 3D model).
 */
export function proxy(request: NextRequest) {
  if (openSession(request.cookies.get(SESSION_COOKIE)?.value)) {
    return NextResponse.next();
  }
  return NextResponse.redirect(new URL("/entrer", request.url));
}

export const config = {
  matcher: ["/((?!entrer$|_next/static/|house-with-garden\\.ico$).*)"],
};
