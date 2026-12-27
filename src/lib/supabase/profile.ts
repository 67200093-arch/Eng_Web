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

/** Total seconds the user has spent on the site. */
export async function getUsageSeconds(supabase: SupabaseClient): Promise<number> {
  const { data, error } = await supabase.from("profiles").select("usage_seconds").maybeSingle();
  // The rest of the profile still works on a database without this column.
  if (error) console.error("Couldn't read the usage time:", error.message);
  return data?.usage_seconds ?? 0;
}
