import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * The name the user chose, or null if they haven't picked one yet. Row Level
 * Security only ever returns the user's own profile.
 */
export async function getCodename(supabase: SupabaseClient) {
  const { data, error } = await supabase.from("profiles").select("display_name").maybeSingle();
  if (error) throw error;
  return data?.display_name ?? null;
}
