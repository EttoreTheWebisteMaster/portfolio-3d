"use client";

import { useEffect, useRef, useState } from "react";

import { useRouter } from "next/navigation";

import ProjectsIndex from "@/components/sections/ProjectsIndex";
import { ButtonArrow, ButtonLabel } from "@/components/ui/Button";
import { gsap, useGSAP } from "@/lib/gsap";
import useProgrammeMotion from "@/lib/useProgrammeMotion";
import { caseState, openCaseStudy } from "@/lib/caseMotion";
import { journey } from "@/lib/journey";
import { PROJECTS, slugOf, TRAILER_SECONDS, view } from "@/lib/projects";
import { pad } from "@/lib/pages";
import { ui } from "@/content/copy";

/** Seconds a finished trailer holds before the next one; the Next countdown includes them. */
const HOLD_SECONDS = 3;

/** Right column of Projects: what is on the screen, the way into it, and the index. */
export default function ProjectsPanel() {
  // Coming back from a case study, the project that was opened is the one on the screen.
  const [active, setActive] = useState(() => view.index);
  const next = (active + 1) % PROJECTS.length;
  const project = PROJECTS[active];
  const router = useRouter();
  const href = `/projects/${slugOf(project.title)}`;
  const timer = useRef<HTMLButtonElement>(null);
  const seconds = useRef<HTMLSpanElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  // Only a project the visitor picked is announced; the timer's own changes are not.
  const [announce, setAnnounce] = useState(false);
  // Seconds the finished trailer has been held on its last frame.
  const held = useRef(0);
  const first = useRef(true);

  const show = (i: number, byVisitor = false) => {
    setAnnounce(byVisitor);
    // Cut to the new trailer now, so the clock below never reads the old one's end.
    view.index = i;
    held.current = 0;
    if (view.video) view.video.currentTime = 0;
    setActive(i);
  };

  useEffect(() => router.prefetch(href), [router, href]);
  // The screen is a DOM box the 3D screen is pinned to: measured, never copied, so they cannot drift apart.
  useEffect(() => {
    const measure = () => {
      const a = root.current?.getBoundingClientRect();
      const b = stage.current?.getBoundingClientRect();
      if (!a || !b) return;
      view.frame = { x: b.left - a.left, y: b.top - a.top, w: b.width };
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (root.current) ro.observe(root.current);
    if (stage.current) ro.observe(stage.current);
    return () => ro.disconnect();
  }, []);

  // The Next timer is the trailer's own clock: the underline fills as the video plays, and the next one starts when it ends.
  useEffect(() => {
    const tick = (_: number, ms: number) => {
      // A case study is open over this page: the clock holds, and the programme lands on the project it opened.
      if (caseState.open) {
        if (view.index !== active) show(view.index);
        held.current = 0;
        return;
      }
      const video = view.video;
      // The walk-out has begun: the trailer plays on as light, but its timer and the next-project clock hold.
      if (!video || journey.current > 1.001) return;
      const length =
        Number.isFinite(video.duration) && video.duration > 0
          ? video.duration
          : TRAILER_SECONDS;
      const t = Math.min(video.currentTime, length);
      // A finished trailer stays on its last frame for a moment, so there is time to open its case study.
      const hold = video.loop ? 0 : HOLD_SECONDS;
      // A trailer that failed to load counts as finished, so the programme never freezes on it.
      const over = video.ended || !!video.error;
      held.current = over ? held.current + ms / 1000 : 0;
      if (over && held.current >= hold) {
        show(next);
        return;
      }
      const total = length + hold;
      const done = Math.min(t + held.current, total);
      timer.current?.style.setProperty("--p", String(done / total));
      if (seconds.current)
        seconds.current.textContent = `${pad(Math.ceil(total - done))}s`;
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [active, next]);

  // A new project: facts, title and lead lift in, one after another.
  useGSAP(
    () => {
      if (first.current) {
        first.current = false;
        return;
      }
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-swap]",
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            ease: "power3.out",
            stagger: 0.06,
            overwrite: true,
          }
        );
      });
    },
    { scope: root, dependencies: [active] }
  );

  useProgrammeMotion(root, panel);

  return (
    <div ref={root} className="projects-layout">
      <div ref={stage} className="projects-stage" aria-hidden="true" />
      <div ref={panel} className="projects-panel fx">
        <p data-in data-depth="0.15" className="projects-facts">
          <span className="projects-count">
            <b>{pad(active + 1)}</b> / {pad(PROJECTS.length)}
          </span>
          <span data-swap>{project.facts}</span>
        </p>
        <div data-in data-depth="0.5">
          <h3
            data-swap
            aria-live={announce ? "polite" : "off"}
            className="projects-title"
            data-long={project.title.length > 12 ? "" : undefined}
          >
            {project.title}
          </h3>
        </div>
        <div data-in data-depth="0.3">
          <p data-swap className="projects-lead">
            {project.lead}
          </p>
        </div>
        <div className="projects-actions" data-depth="0.2">
          <button
            type="button"
            data-in
            className="btn-primary"
            onClick={() =>
              openCaseStudy(() => router.push(href, { scroll: false }))
            }
          >
            <ButtonLabel>{ui.projects.open}</ButtonLabel>
          </button>
          <button
            ref={timer}
            type="button"
            data-in
            className="projects-next"
            aria-label={ui.projects.nextLabel(PROJECTS[next].title)}
            onClick={() => show(next)}
          >
            <span>
              {ui.projects.next}{" "}
              <span ref={seconds}>{pad(TRAILER_SECONDS)}s</span>
            </span>
            <b>{PROJECTS[next].title}</b>
            <ButtonArrow />
          </button>
        </div>
        <ProjectsIndex active={active} onPick={i => show(i, true)} />
      </div>
    </div>
  );
}
