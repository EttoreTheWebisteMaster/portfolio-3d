"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import {
  abandonDive,
  caseState,
  diveState,
  hush,
  land,
  LAND_SCALE,
  retreatFromCase,
  whenLanded,
} from "@/lib/caseMotion";
import { gsap } from "@/lib/gsap";
import { ease, seg } from "@/lib/journey";
import { ui } from "@/content/copy";

let shells = 0;

/** The shortest dissolve into the case study, in seconds. */
const LATE_FADE = 0.15;

/** What leaves first when the case study closes: all its text and its X. */
const LEAVING =
  ".case-scene, .case-copy, .case-chapters, .case-next, .case-close";

/** Seconds the case study takes to blur and zoom into the screen on its way out. */
const LEAVE = 0.25;
/** How long after a link to the next case study the X waits for it (s); past this the route counts as slow and the X works again. */
const ROUTE_GRACE = 2;

/**
 * The case study as a layer over Projects. It owns the landing, the way out (Esc, the corner X, any link to another page)
 * and the hand-off with the page behind: the bottom bar hides, the journey stops, and closing plays the dive backwards.
 */
export default function CaseShell({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  /** The move into another case study, while it plays. */
  const onward = useRef<gsap.core.Timeline | null>(null);
  /** False for a visitor who asked for less motion. */
  const moves = useRef(false);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      moves.current = true;
      return () => {
        moves.current = false;
      };
    });
    return () => mm.revert();
  }, []);

  useEffect(() => {
    shells++;
    caseState.open = true;
    caseState.shown = true;
    // A shell that takes over from another starts clean.
    caseState.closing = false;
    caseState.after = null;
    // A reopened case study starts at the top.
    if (scroll.current) scroll.current.scrollTop = 0;
    scroll.current?.focus({ preventScroll: true });

    // Next keeps a closed case study alive, hidden: a reopened one starts again, whole.
    gsap.set(root.current, { clearProps: "visibility,opacity" });
    gsap.set(root.current?.querySelectorAll(LEAVING) ?? [], {
      clearProps: "opacity",
    });
    gsap.set(scroll.current, { clearProps: "scale,opacity" });

    // Opened from the programme, the overlay mounts while the dive is still flying and stays unseen under it: it dissolves in
    // over the last of the dive, which has by then framed the screen exactly as the footage lands, and then it is the picture.
    if (caseState.diving) gsap.set(root.current, { opacity: 0 });
    // A route that arrives late in the dive (or after it) still dissolves in, never pops.
    const mounted = performance.now();
    const fade = () => {
      const age = (performance.now() - mounted) / 1000;
      const opacity = Math.min(
        seg(diveState.v, [0.88, 1]),
        seg(age, [0, LATE_FADE])
      );
      gsap.set(root.current, { opacity });
      if (opacity >= 1) land();
    };
    if (caseState.diving) gsap.ticker.add(fade);
    // The programme behind stays away until the case study has closed.
    const stopWait = whenLanded(() => {
      gsap.ticker.remove(fade);
      gsap.set(root.current, { clearProps: "opacity" });
    });

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    // Opened from the programme, Projects is the entry before: step back to it. Opened from a link, replace this entry.
    const toProjects = () =>
      caseState.programme
        ? router.back()
        : router.replace("/projects", { scroll: false });
    const leave = (after?: () => void) => {
      // Mid-dive the overlay is not on the screen yet: nothing to close. Just after a link to the next case study the route is
      // in flight: closing then would race it and leave Projects half-dived, so the X waits a moment for the next case study.
      const going = onward.current;
      if (
        caseState.closing ||
        caseState.diving ||
        (going?.isActive() && going.time() < LEAVE + ROUTE_GRACE)
      )
        return;
      // A slow or failed route no longer holds the X: this page comes back and closes.
      going?.progress(1).kill();
      caseState.closing = true;
      caseState.after = after ?? null;
      const finish = () => {
        // The overlay is gone; the camera backs out of the screen, which is waiting under it.
        gsap.set(root.current, { visibility: "hidden" });
        retreatFromCase(toProjects);
      };
      if (reduced.matches) {
        gsap.set(root.current, { visibility: "hidden" });
        diveState.v = 0;
        hush(false);
        toProjects();
        return;
      }
      // The case study's text and bars go first; the zoom into the screen keeps its own timing.
      // The programme behind stays away from the first frame of the way out, however the case study was opened.
      hush(true);
      gsap
        .timeline({ onComplete: finish })
        .to(root.current?.querySelectorAll(LEAVING) ?? [], {
          opacity: 0,
          duration: 0.35,
          ease: "none",
        })
        // The footage goes soft and bright as the page zooms and dissolves into the blurred screen behind it.
        .to(
          root.current?.querySelectorAll("[data-trailer]") ?? [],
          {
            "--trailer-blur": "22px",
            "--trailer-light": 1,
            scale: LAND_SCALE,
            duration: LEAVE,
            ease,
          },
          "<0.1"
        )
        .to(root.current, { opacity: 0, duration: LEAVE, ease }, ">-0.1");
    };
    caseState.close = leave;

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      leave();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      // Back during the move to another case study must not open it afterwards.
      onward.current?.kill();
      window.removeEventListener("keydown", onKey);
      gsap.ticker.remove(fade);
      stopWait();
      shells--;
      // Another case study mounts in the same commit when one links to the next: only a real exit resets the page behind.
      window.setTimeout(() => {
        if (shells > 0) return;
        const { closing, after } = caseState;
        caseState.open = false;
        caseState.shown = false;
        caseState.programme = false;
        abandonDive();
        caseState.closing = false;
        caseState.after = null;
        caseState.close = () => {};
        // Left by the browser's Back rather than the X: the camera still backs out of the screen.
        if (!closing) retreatFromCase();
        else after?.();
      }, 0);
    };
  }, [router]);

  // One case study into another: this one fades to the page's dark first, so the next one's entrance is not a cut.
  const toCase = (e: React.MouseEvent) => {
    const link = (e.target as Element).closest('a[href^="/projects/"]');
    const href = link?.getAttribute("href");
    // A link into a new tab (the full-size design plates) or a download is left to the browser.
    if (!href || link?.matches("[target], [download]") || !moves.current)
      return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return;
    e.preventDefault();
    if (caseState.closing) return;
    onward.current?.kill();
    // The X goes with the page: it cannot be pressed while the next case study is on its way.
    const away = [scroll.current, root.current?.querySelector(".case-close")];
    onward.current = gsap
      .timeline()
      .to(away, { opacity: 0, duration: LEAVE, ease: "none" })
      .call(() => router.replace(href, { scroll: false }))
      // Still here seconds later: the other case study never came, so this one is shown again.
      .to(away, { opacity: 1, duration: LEAVE, ease: "none" }, "+=8");
  };

  return (
    <div
      ref={root}
      onClickCapture={toCase}
      className="case-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={ui.caseStudy.dialog}
    >
      <div
        ref={scroll}
        className="case-scroll"
        data-case-scroll
        tabIndex={-1}
        onScroll={e =>
          e.currentTarget.toggleAttribute(
            "data-scrolled",
            e.currentTarget.scrollTop > 8
          )
        }
      >
        {children}
      </div>
      <button
        type="button"
        className="case-close"
        aria-label={ui.caseStudy.close}
        onClick={() => caseState.close()}
      >
        <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path
            d="M2 2l10 10M12 2 2 12"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </svg>
      </button>
    </div>
  );
}
