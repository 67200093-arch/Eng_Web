import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BoardNotes } from "@/components/BoardNotes";
import { SKILL_NAMES, SKILLS } from "@/content/stages";
import { requireStage } from "@/lib/stages";

export const metadata: Metadata = { title: "Test | English Book" };

async function Test({ params }: { params: PageProps<"/stage/[id]/[skill]">["params"] }) {
  const { id, skill: name } = await params;
  const skill = SKILLS.find((known) => known === name);
  if (!skill) notFound();
  const { stage } = await requireStage(id);

  return (
    <>
      <BoardNotes stage={stage} back={`/stage/${stage}`} />
      <div className="note">
        <div className="note__paper">
          <h2>
            {SKILL_NAMES[skill]}
            <small>This test is still being written.</small>
          </h2>
        </div>
      </div>
    </>
  );
}

/** Placeholder until the questions are ready. */
export default function TestPage({ params }: PageProps<"/stage/[id]/[skill]">) {
  return (
    <main className="board">
      <Suspense>
        <Test params={params} />
      </Suspense>
    </main>
  );
}
