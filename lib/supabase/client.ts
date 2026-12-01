"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseConfig } from "./config";
import type { Database } from "./database";

export function createClient() {
  const { supabaseUrl, publishableKey } = getSupabaseConfig();
  return createBrowserClient<Database>(supabaseUrl, publishableKey);
}
