"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { MAX_CODENAME_LENGTH } from "./limits";

export type CodenameState = { error: string } | null;

async function storeCodename(form: FormData): Promise<CodenameState> {
  const codename = String(form.get("codename") ?? "").trim();
  if (!codename) return { error: "Every detective needs a codename." };
  if (codename.length > MAX_CODENAME_LENGTH) return { error: "That codename is too long." };

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) redirect("/");

  const { data, error } = await supabase
    .from("profiles")
    .update({ display_name: codename })
    .eq("id", auth.claims.sub)
    .select("id");
  if (error || data.length === 0) return { error: "Couldn't save it. Please try again." };
  return null;
}

/** The first codename, from the note on the board. */
export async function saveCodename(_: CodenameState, form: FormData): Promise<CodenameState> {
  return (await storeCodename(form)) ?? redirect("/contents");
}

/** A new codename, from the profile page. Returns null once it is saved. */
export async function changeCodename(form: FormData): Promise<CodenameState> {
  return storeCodename(form);
}
