import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getCodename } from "@/lib/supabase/profile";
import { createClient } from "@/lib/supabase/server";

/**
 * The logged-in user, for pages behind the login. Sends guests to the login
 * page and new users to pick a codename. Call it inside <Suspense>.
 */
export async function requireAgent() {
  await connection(); // the session check needs a real request, not a prefetch
  if (!isSupabaseConfigured) redirect("/");

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/");

  const codename = await getCodename(supabase);
  if (!codename) redirect("/codename");

  return { supabase, codename, email: data.claims.email ?? "" };
}
