import { NextResponse, type NextRequest } from "next/server";

export function GET(request: NextRequest) {
  const nextPath = request.nextUrl.searchParams.get("next") ?? "/";
  return NextResponse.redirect(
    new URL(`/sign-in?next=${encodeURIComponent(nextPath)}`, request.url),
  );
}
