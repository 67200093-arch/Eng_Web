import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { STAGES } from "@/content/stages";
import { requireAgent } from "@/lib/agent";
import { getUnlockedStage } from "@/lib/stages";

export const metadata: Metadata = { title: "Stage | English Book" };

async function Stage({ params }: { params: PageProps<"/stage/[id]">["params"] }) {
  const { id } = await params;
  const stage = STAGES.find((number) => String(number) === id);
  if (!stage) notFound();

  // Checked here too, so typing the address doesn't open a locked stage.
  const { supabase } = await requireAgent();
  if (stage > (await getUnlockedStage(supabase))) redirect("/contents");

  return (
    <div className="note">
      <div className="note__paper">
        <h1>
          Stage {stage}
          <small>This case file is still being written.</small>
        </h1>
        <Link className="note__back" href="/contents">
          Back to the board
        </Link>
      </div>
    </div>
  );
}

/** Placeholder until the exercises are ready. */
export default function StagePage({ params }: PageProps<"/stage/[id]">) {
  return (
    <main className="board">
      <Suspense>
        <Stage params={params} />
      </Suspense>
    </main>
  );
}
