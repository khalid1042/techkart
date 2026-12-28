import { NextResponse, type NextRequest } from "next/server";

// First line of defence: visitors without a session cookie are redirected
// to /login before a protected page renders. The page itself still
// verifies the signed session and loads the real user from MongoDB.
export function proxy(request: NextRequest) {
  const hasSession = request.cookies.has("techkart_session");
  if (!hasSession) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/checkout"],
};
