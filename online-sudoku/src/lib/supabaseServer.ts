import { createClient, SupabaseClient } from "@supabase/supabase-js";

let serverClientInstance: SupabaseClient | null = null;

export const getSupabaseServerClient = (): SupabaseClient | null => {
  if (serverClientInstance) return serverClientInstance;

  const supabaseUrl =
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;

  // Prefer service role key for trusted backend operations if available,
  // otherwise fallback to anon key for server-validated requests.
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const anonKey =
    process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  const validServiceKey =
    serviceKey && !serviceKey.includes("[SENSITIVE]") && serviceKey.length > 20
      ? serviceKey
      : null;

  const keyToUse = validServiceKey || anonKey;

  if (!supabaseUrl || !keyToUse) {
    return null;
  }

  try {
    serverClientInstance = createClient(supabaseUrl, keyToUse, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    return serverClientInstance;
  } catch (err) {
    console.error("Failed to initialize Supabase server client:", err);
    return null;
  }
};
