"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { preload } from "react-dom";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { ContentsList } from "@/components/ContentsList";

gsap.registerPlugin(useGSAP);

type Destination = "/contents" | "/codename";

const OpenBookContext = createContext<(destination: Destination) => void>(() => {});

/**
 * Leaves the desk after a successful login. For /contents the page turns and
 * the camera zooms in; for /codename the desk fades into the pin board.
 */
export const useOpenBook = () => useContext(OpenBookContext);

/**
 * The desk. Login is written on the loose sheet of a case file, sign up on a
 * form of its own. Where each sheet lies is set in globals.css, per data-scene.
 */
export function DeskScene({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();
  const scene = pathname === "/signup" ? "signup" : "login";

  // Both desks, so moving between login and sign up never shows a bare table.
  preload("/desk/desk.webp", { as: "image" });
  preload("/desk/signup-desk.webp", { as: "image" });
  preload("/desk/signup-sheet.webp", { as: "image" });

  const [opening, setOpening] = useState<Destination | null>(null);

  // Next.js can keep this page hidden instead of unmounting it, so close the
  // book again on the way out.
  useEffect(() => () => setOpening(null), []);

  useGSAP(
    () => {
      if (!opening || !root.current) return;
      router.prefetch(opening);

      const timeline = gsap.timeline({ onComplete: () => router.replace(opening) });

      if (
        opening === "/codename" ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        timeline.to(".desk__fade", { autoAlpha: 1, duration: 0.4 });
        return;
      }

      // Aim the zoom at the middle of the sheet, wherever it is on this screen.
      const sheet = root.current.querySelector(".sheet")!.getBoundingClientRect();
      const zoom = 1.15 * Math.max(innerWidth / sheet.width, innerHeight / sheet.height);

      timeline
        .fromTo(".sheet", { "--turn": "0deg" }, { "--turn": "-160deg", duration: 1.3, ease: "power2.inOut" })
        .fromTo(".next-page__shade", { opacity: 0.5 }, { opacity: 0, duration: 1.1 }, 0.1)
        .to(
          ".desk",
          {
            x: innerWidth / 2 - (sheet.left + sheet.width / 2),
            y: innerHeight / 2 - (sheet.top + sheet.height / 2),
            scale: zoom,
            duration: 1,
            ease: "power2.in",
          },
          1.05,
        )
        .to(".desk__fade", { autoAlpha: 1, duration: 0.45, ease: "none" }, 1.6);
    },
    { scope: root, dependencies: [opening] },
  );

  return (
    <OpenBookContext value={setOpening}>
      <div ref={root} className="desk-root" data-opening={opening ?? undefined}>
        <div key={`${scene}-desk`} className="desk-root__backdrop" data-scene={scene} />
        <div key={scene} className="desk-stage" data-scene={scene}>
          <div className="desk">
            {scene === "login" && (
              <Link className="folder-link" href="/signup">
                <span>Sign up</span>
              </Link>
            )}

            <div className="next-page" aria-hidden>
              <p>Contents</p>
              <ContentsList />
              <div className="next-page__shade" />
            </div>

            <main className="sheet">
              <div className="sheet__back" />
              <div className="sheet__front">{children}</div>
            </main>

            {scene === "login" && <div className="desk__clip" />}
          </div>
        </div>
        <div className="desk__fade" />
      </div>
    </OpenBookContext>
  );
}
