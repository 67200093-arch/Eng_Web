import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ContentsList } from "@/components/ContentsList";
import { requireAgent } from "@/lib/agent";
import { getUnlockedStage } from "@/lib/stages";

export const metadata: Metadata = { title: "Case board | English Book" };

async function CaseBoard() {
  const { supabase, codename } = await requireAgent();
  const unlocked = await getUnlockedStage(supabase);

  return (
    <>
      <Link className="profile-note" href="/profile" aria-label={`Profile of ${codename}`} />
      <ContentsList unlocked={unlocked} />
    </>
  );
}

/** The first page after login. */
export default function ContentsPage() {
  return (
    <main className="board">
      <h1 className="sr-only">Case board</h1>
      <Suspense>
        <CaseBoard />
      </Suspense>
    </main>
  );
}
