import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const IMPORT_EXPIRES_AT_MS = Date.parse("2027-01-03T23:59:59Z");

export function middleware(request: NextRequest) {
  if (!request.nextUrl.pathname.startsWith("/admin/import-replit")) {
    return NextResponse.next();
  }
  if (Date.now() > IMPORT_EXPIRES_AT_MS) {
    return new NextResponse("Gone", { status: 410 });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/import-replit", "/admin/import-replit/:path*"],
};
