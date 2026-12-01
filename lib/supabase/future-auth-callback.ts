import { NextResponse, type NextRequest } from "next/server";
import { SupabaseConfigError } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

function safeNextPath(value: string | null) {
  if (!value?.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return "/";
  }
  return value;
}

export async function exchangeFutureAuthCallback(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  if (!code) {
    return NextResponse.redirect(
      new URL("/sign-in?error=callback", request.url),
    );
  }

  let supabase: Awaited<ReturnType<typeof createClient>>;
  try {
    supabase = await createClient();
  } catch (error) {
    if (error instanceof SupabaseConfigError) {
      return NextResponse.redirect(
        new URL("/sign-in?error=configuration", request.url),
      );
    }
    throw error;
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(
      new URL("/sign-in?error=callback", request.url),
    );
  }

  return NextResponse.redirect(
    new URL(safeNextPath(url.searchParams.get("next")), request.url),
  );
}
