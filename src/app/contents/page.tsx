import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ContentsList } from "@/components/ContentsList";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { logOut } from "./actions";

export const metadata: Metadata = { title: "Contents | English Book" };

async function AgentName() {
  await connection(); // the session check needs a real request, not a prefetch
  if (!isSupabaseConfigured) redirect("/");
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/");
  return data.claims.user_metadata?.display_name || data.claims.email;
}

/** Placeholder until the design for the learning pages is ready. */
export default function ContentsPage() {
  return (
    <main className="contents-page">
      <h1>Contents</h1>
      <p className="contents-page__name">
        <Suspense fallback={"\u00a0"}>
          <AgentName />
        </Suspense>
      </p>
      <ContentsList />
      <form action={logOut}>
        <button className="contents-page__logout">Log out</button>
      </form>
    </main>
  );
}
