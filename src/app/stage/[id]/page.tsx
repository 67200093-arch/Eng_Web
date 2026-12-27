import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BoardNotes } from "@/components/BoardNotes";
import { SKILL_NAMES, SKILLS } from "@/content/stages";
import { requireStage } from "@/lib/stages";

export const metadata: Metadata = { title: "Stage | English Book" };

async function Stage({ params }: { params: PageProps<"/stage/[id]">["params"] }) {
  const { stage } = await requireStage((await params).id);

  return (
    <>
      <BoardNotes stage={stage} back="/contents" />
      <nav className="test-map" aria-label="Tests">
        <svg className="test-map__string" viewBox="0 0 1093 550" aria-hidden>
          <path d="M240 178 565 355M895 180 605 355" />
        </svg>
        {SKILLS.map((skill) => (
          <Link
            key={skill}
            href={`/stage/${stage}/${skill}`}
            data-skill={skill}
            aria-label={SKILL_NAMES[skill]}
            title={SKILL_NAMES[skill]}
          />
        ))}
      </nav>
    </>
  );
}

/** Inside a stage: pick a test. */
export default function StagePage({ params }: PageProps<"/stage/[id]">) {
  return (
    <main className="board">
      <Suspense>
        <Stage params={params} />
      </Suspense>
    </main>
  );
}
