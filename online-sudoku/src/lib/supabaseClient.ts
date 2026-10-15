import { createClient, SupabaseClient } from "@supabase/supabase-js";

const cleanEnv = (val?: string) =>
  val?.trim().replace(/^["']|["']$/g, "") || "";

const supabaseUrl = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL);
const supabaseAnonKey = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

let clientInstance: SupabaseClient | null = null;

export const getSupabaseClient = (): SupabaseClient => {
  if (clientInstance) return clientInstance;

  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn(
      "Supabase client environment variables (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY) are not set.",
    );
    // Create an inert client pointing to a dummy endpoint to prevent undefined runtime errors
    return createClient("https://placeholder.supabase.co", "placeholder-key");
  }

  try {
    clientInstance = createClient(supabaseUrl, supabaseAnonKey, {
      realtime: {
        params: {
          eventsPerSecond: 40,
        },
      },
    });
    return clientInstance;
  } catch (err) {
    console.error("Failed to initialize Supabase client:", err);
    return createClient("https://placeholder.supabase.co", "placeholder-key");
  }
};
