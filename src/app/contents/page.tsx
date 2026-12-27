import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ContentsList } from "@/components/ContentsList";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getCodename } from "@/lib/supabase/profile";
import { createClient } from "@/lib/supabase/server";
import { logOut } from "./actions";

export const metadata: Metadata = { title: "Contents | English Book" };

async function Contents() {
  await connection(); // the session check needs a real request, not a prefetch
  if (!isSupabaseConfigured) redirect("/");
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/");
  const codename = await getCodename(supabase);
  if (!codename) redirect("/codename");

  return (
    <>
      <h1>Contents</h1>
      <p className="contents-page__name">{codename}</p>
      <ContentsList />
      <form action={logOut}>
        <button className="contents-page__logout">Log out</button>
      </form>
    </>
  );
}

/** Placeholder until the design for the learning pages is ready. */
export default function ContentsPage() {
  return (
    <main className="contents-page">
      <Suspense>
        <Contents />
      </Suspense>
    </main>
  );
}
