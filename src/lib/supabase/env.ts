export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** False until .env.local is filled in, so the pages still render without it. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);
