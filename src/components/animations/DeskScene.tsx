"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { ContentsList } from "@/components/ContentsList";

gsap.registerPlugin(useGSAP);

const OpenBookContext = createContext<() => void>(() => {});

/** Turns the page, zooms in, then goes to /contents. Call it after a successful login. */
export const useOpenBook = () => useContext(OpenBookContext);

/**
 * The desk with the open case file. Login and sign up are both written on its
 * loose sheet, so this stays mounted while the visitor moves between them.
 */
export function DeskScene({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();
  const isSignup = pathname === "/signup";

  const [opening, setOpening] = useState(false);
  const openBook = useCallback(() => setOpening(true), []);

  // Next.js can keep this page hidden instead of unmounting it, so close the
  // book again on the way out.
  useEffect(() => () => setOpening(false), []);

  useGSAP(
    () => {
      if (!opening || !root.current) return;
      router.prefetch("/contents");

      const timeline = gsap.timeline({ onComplete: () => router.replace("/contents") });

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        timeline.to(".desk__fade", { autoAlpha: 1, duration: 0.3 });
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
    <OpenBookContext value={openBook}>
      <div ref={root} className="desk-root" data-opening={opening || undefined}>
        <div className="desk-root__backdrop" />
        <div className="desk-stage">
          <div className="desk">
            <Link className="folder-link" href={isSignup ? "/" : "/signup"}>
              <span>{isSignup ? "Log in" : "Sign up"}</span>
            </Link>

            <div className="next-page" aria-hidden>
              <p>Contents</p>
              <ContentsList />
              <div className="next-page__shade" />
            </div>

            <main className="sheet">
              <div className="sheet__back" />
              <div className="sheet__front">{children}</div>
            </main>

            <div className="desk__clip" />
          </div>
        </div>
        <div className="desk__fade" />
      </div>
    </OpenBookContext>
  );
}
