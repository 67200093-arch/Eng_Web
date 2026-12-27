import Link from "next/link";

/** The sticky notes in the corner: back, and the number of the stage. */
export function BoardNotes({ stage, back }: { stage: number; back: string }) {
  return (
    <div className="board-notes">
      <Link href={back} aria-label="Back">
        &lt;
      </Link>
      <h1 aria-label={`Stage ${stage}`}>{stage}</h1>
    </div>
  );
}
