"use client";

import { useEffect, useRef, useState } from "react";

import { presence } from "@/lib/caseMotion";
import { gsap } from "@/lib/gsap";
import { journey } from "@/lib/journey";
import { pad } from "@/lib/pages";
import { PROJECTS, view } from "@/lib/projects";
import { ui } from "@/content/copy";

type Props = {
  active: number;
  onPick: (i: number) => void;
};

const N = PROJECTS.length;
/** The drum shows this many rows either side of the middle; the rest wait out of sight. */
const REACH = 2.4;
/** Scroll distance (px) and swipe distance that count as one step, and the pause between two steps. */
const WHEEL_STEP = 40;
const SWIPE_STEP = 36;
const STEP_GAP = 200;
/** A pause this long between wheel events is a new gesture: the partial scroll is forgotten. */
const IDLE = 120;

/** The offset of a row from the middle, the short way round the loop. Two rows never loop: 02 would sit above 01. */
const wrap = (d: number) => (N > 2 ? ((((d + N / 2) % N) + N) % N) - N / 2 : d);

/** An even count has one row opposite the middle: the loop's seam sits half a slot past it, so it never rests there. */
const MID = N % 2 || N < 3 ? 0 : 0.5;

const rowAt = (x: number, y: number) => {
  const row = document
    .elementFromPoint(x, y)
    ?.closest<HTMLElement>("[data-row]");
  return row ? Number(row.dataset.row) : null;
};

/** Too little height for the drum (under the screen, or a short laptop): the CSS lays the index out as a strip that scrolls under the thumb, and only a tap picks a project. */
const strip = (el: HTMLElement | null) =>
  !!el && getComputedStyle(el).display === "flex";
/** The strip loops: a copy of the list either side of the real one (0), so past the last project comes the first. */
const COPIES = [-1, 0, 1] as const;
const REAL = "li:not([data-copy])";

/** Keeps the middle of the strip on the real list: past either end of it, the strip jumps a whole list's width back, onto the same picture. */
const loop = (el: HTMLElement) => {
  const first = el.querySelector<HTMLElement>(REAL);
  const copy = el.firstElementChild as HTMLElement | null;
  if (!first || !copy) return;
  const w = first.offsetLeft - copy.offsetLeft;
  const mid = el.scrollLeft + el.clientWidth / 2;
  if (mid < first.offsetLeft) el.scrollLeft += w;
  else if (mid >= first.offsetLeft + w) el.scrollLeft -= w;
};
/** The strip has stopped this long: it may jump a lap without cutting a fling short. */
const SETTLE = 120;

/** The programme: a drum that loops from three projects up. The selected project always sits in the middle; scroll, swipe, the arrow keys or a click turn it. Where the height is short it is a free-scrolling strip instead. */
export default function ProjectsIndex({ active, onPick }: Readonly<Props>) {
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  // Where the drum is, as a (fractional, unbounded) row number; it eases towards `active`.
  const pos = useRef({ v: active });
  const now = useRef(active);
  const pick = useRef(onPick);
  /** The strip has been placed once: later moves glide, the first one does not. */
  const placed = useRef(false);
  /** The strip is gliding to a pick: no lap jump until it lands, or the jump would stop it half way. */
  const gliding = useRef(false);
  const settle = useRef(0);
  // The window listeners below read the latest selection and handler from here.
  useEffect(() => {
    now.current = active;
    pick.current = onPick;
  });

  /** Lays the rows out round the middle for the current position. */
  const render = () => {
    const el = list.current;
    if (!el) return;
    if (strip(el)) {
      gsap.set(el.querySelectorAll("li"), {
        clearProps: "transform,opacity,visibility",
        "--near": 0,
      });
      if (!gliding.current) loop(el);
      return;
    }
    el.querySelectorAll<HTMLElement>(REAL).forEach((li, i) => {
      const d = wrap(i - pos.current.v - MID) + MID;
      const far = Math.abs(d);
      // A short loop folds within reach: a row is gone by the time it jumps ends.
      const fold = N > 2 ? Math.min(1, (N / 2 - Math.abs(d - MID)) * 2) : 1;
      gsap.set(li, {
        y: d * li.offsetHeight,
        autoAlpha: far > REACH ? 0 : (1 - far * 0.3) * fold,
        "--near": Math.max(0, 1 - far),
      });
    });
  };

  // The drum eases to the new selection the short way round.
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const to = pos.current.v + wrap(active - pos.current.v);
    gsap.to(pos.current, {
      v: to,
      duration: reduced.matches ? 0 : 0.42,
      ease: "power3.out",
      overwrite: true,
      onUpdate: render,
      onComplete: render,
    });
    if (reduced.matches) render();
    // The strip centres the picked project, with its neighbours either side: the row that has the focus (the keys move it on
    // the real list), else the copy of it nearest the middle.
    const el = list.current;
    if (!el || !strip(el)) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    const focused = el.querySelector<HTMLElement>(
      `[data-row="${active}"]:focus`
    );
    const row = focused
      ? (focused.parentElement as HTMLElement)
      : Array.from(
          el.querySelectorAll<HTMLElement>(`[data-row="${active}"]`),
          b => b.parentElement as HTMLElement
        ).sort(
          (a, b) =>
            Math.abs(a.offsetLeft + a.offsetWidth / 2 - mid) -
            Math.abs(b.offsetLeft + b.offsetWidth / 2 - mid)
        )[0];
    if (!row) return;
    const left = row.offsetLeft - (el.clientWidth - row.offsetWidth) / 2;
    const land = () => {
      gliding.current = false;
      loop(el);
    };
    if (reduced.matches || !placed.current) {
      el.scrollLeft = left;
      land();
    } else {
      gliding.current = true;
      gsap.to(el, {
        scrollTo: { x: left, autoKill: true, onAutoKill: land },
        duration: 0.5,
        ease: "power3.out",
        overwrite: true,
        onComplete: land,
      });
    }
    placed.current = true;
  }, [active]);

  // Re-lay whenever the list's box changes size (resize, orientation, the column around it): its height picks drum or strip.
  // Free the tween on unmount.
  useEffect(() => {
    const redo = () => render();
    redo();
    const watch = new ResizeObserver(redo);
    if (box.current) watch.observe(box.current);
    const p = pos.current;
    const el = list.current;
    return () => {
      watch.disconnect();
      gsap.killTweensOf(p);
      if (el) gsap.killTweensOf(el);
      window.clearTimeout(settle.current);
    };
  }, []);

  // Only reachable once Projects is the page: from Home it must neither take hovers nor swallow the wheel.
  useEffect(() => {
    let on: boolean | null = null;
    const tick = () => {
      // The card never outlives the programme: once it starts to leave, the card goes with it.
      const live = journey.current > 0.95 && presence.v > 0.98;
      if (live === on) return;
      on = live;
      box.current?.toggleAttribute("inert", !live);
      if (!live) setHover(null);
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);

  // Landing on a new row is news for the room: the crowd reacts.
  useEffect(() => {
    if (hover !== null) view.pulse += 1;
  }, [hover]);

  // Wheel and swipe turn the drum, one project per step (the strip just scrolls). Heard on the window, in the capture phase, because the page snapper stops these events before they reach the list.
  useEffect(() => {
    const over = (e: Event) =>
      e.target instanceof Element && e.target.closest(".projects-list");
    let acc = 0;
    let last = 0;
    let seen = 0;
    const step = (dir: number) => {
      const t = performance.now();
      if (t - last < STEP_GAP) return;
      last = t;
      acc = 0;
      // The rows move under a still cursor: forget the row it was on until it moves again.
      setHover(null);
      pick.current((now.current + dir + N) % N);
    };
    const wheel = (e: WheelEvent) => {
      if (!over(e) || strip(list.current)) return;
      e.preventDefault();
      if (e.timeStamp - seen > IDLE) acc = 0;
      seen = e.timeStamp;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 120 : 1;
      const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      acc += d * unit;
      if (Math.abs(acc) >= WHEEL_STEP) step(Math.sign(acc));
    };
    let from = { x: 0, y: 0 };
    const start = (e: TouchEvent) => {
      if (over(e)) from = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };
    const move = (e: TouchEvent) => {
      // On the strip a swipe only scrolls it.
      if (!over(e) || strip(list.current)) return;
      const t = e.touches[0];
      const d = from.y - t.clientY;
      if (Math.abs(d) < SWIPE_STEP) return;
      from = { x: t.clientX, y: t.clientY };
      step(Math.sign(d));
    };
    window.addEventListener("wheel", wheel, { capture: true, passive: false });
    window.addEventListener("touchstart", start, {
      capture: true,
      passive: true,
    });
    window.addEventListener("touchmove", move, {
      capture: true,
      passive: true,
    });
    return () => {
      window.removeEventListener("wheel", wheel, { capture: true });
      window.removeEventListener("touchstart", start, { capture: true });
      window.removeEventListener("touchmove", move, { capture: true });
    };
  }, []);

  return (
    <div
      ref={box}
      className="projects-list"
      onPointerMove={e => {
        if (e.pointerType === "touch") return;
        setHover(rowAt(e.clientX, e.clientY));
      }}
      onPointerLeave={() => setHover(null)}
    >
      <div className="projects-pick" aria-hidden="true" />
      <ul
        ref={list}
        className="projects-index"
        onScroll={e => {
          const el = e.currentTarget;
          window.clearTimeout(settle.current);
          if (!gliding.current)
            settle.current = window.setTimeout(() => loop(el), SETTLE);
        }}
        aria-label={ui.projects.all}
        onKeyDown={e => {
          const dir =
            e.key === "ArrowDown" || e.key === "ArrowRight"
              ? 1
              : e.key === "ArrowUp" || e.key === "ArrowLeft"
                ? -1
                : 0;
          if (!dir) return;
          e.preventDefault();
          const to = (active + dir + N) % N;
          onPick(to);
          // Focus travels with the selection, so it never stays on a row that has turned out of sight.
          list.current
            ?.querySelector<HTMLElement>(`${REAL} [data-row="${to}"]`)
            ?.focus({ preventScroll: true });
        }}
      >
        {COPIES.flatMap(copy =>
          PROJECTS.map((p, i) => (
            <li
              key={`${copy}-${p.title}`}
              data-copy={copy === 0 ? undefined : ""}
              aria-hidden={copy === 0 ? undefined : true}
            >
              <button
                type="button"
                tabIndex={copy === 0 ? undefined : -1}
                // A copy is clicked, never focused: focus inside an aria-hidden row is hidden from a screen reader.
                onMouseDown={copy === 0 ? undefined : e => e.preventDefault()}
                data-row={i}
                className="prog-row"
                aria-current={i === active ? "true" : undefined}
                onClick={() => onPick(i)}
              >
                <span className="no">{pad(i + 1)}</span>
                <span className="ti">{p.title}</span>
                <span className="yr">{p.discipline}</span>
              </button>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
