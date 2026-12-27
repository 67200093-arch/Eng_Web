"use client";

import Link from "next/link";
import { useState } from "react";
import { FormMessage } from "@/components/auth/FormMessage";
import { Padlock } from "@/components/Padlock";
import { STAGES } from "@/content/stages";

/** The stages, pinned to the board and joined with string. */
export function ContentsList({ unlocked }: { unlocked: number }) {
  const [tried, setTried] = useState<number | null>(null);

  return (
    <nav className="case-map" aria-label="Stages">
      <ol>
        {STAGES.map((stage) => (
          <li key={stage} className="case" data-stage={stage}>
            {stage <= unlocked ? (
              <Link href={`/stage/${stage}`} aria-label={`Stage ${stage}`}>
                {stage}
              </Link>
            ) : (
              <Padlock stage={stage} onClick={() => setTried(stage)} />
            )}
          </li>
        ))}
      </ol>
      <svg className="case-map__string" viewBox="0 0 820 445" aria-hidden>
        <path d="M107 21Q357 115 411 307" />
        <path d="M720 32Q477 120 411 307" />
      </svg>
      {STAGES.map((stage) => (
        <span key={stage} className="case-map__pin" data-stage={stage} />
      ))}
      <FormMessage
        message={tried ? { kind: "info", text: `Stage ${tried} is locked. Pass stage ${tried - 1} first.` } : null}
      />
    </nav>
  );
}
