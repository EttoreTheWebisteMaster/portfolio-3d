import { gsap, SplitText } from "@/lib/gsap";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** Mask-split copy rise used by every page entrance. */
export const RISE = 110;

/**
 * Adds one marked element's entrance to `enter` at `at`: items lift and fade; titles and text rise out of a mask,
 * and titles also decode. Returns the split (null for items) so the caller can revert it and build a matching exit.
 * `kind` defaults to the element's `data-fx`; a scene that is not an entrance can ask for one by name.
 */
export function addEntrance(
  enter: gsap.core.Timeline,
  el: HTMLElement,
  at: number,
  kind = el.dataset.fx,
  from: "below" | "left" = "below"
) {
  // From the left, the way he walks in: copy slides in from behind its mask, left to right.
  const left = from === "left";
  if (kind === "item") {
    enter.fromTo(
      el,
      { opacity: 0, ...(left ? { x: -64 } : { y: 28 }), scale: 0.97 },
      {
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        duration: 0.7,
        ease: "power3.out",
      },
      at
    );
    return null;
  }
  // A stack: every child of the element enters on its own, one after the other (a field and its key, a row of picks, a name and its line).
  if (kind === "stack") {
    enter.fromTo(
      Array.from(el.children),
      { opacity: 0, ...(left ? { x: -56 } : { y: 24 }) },
      {
        opacity: 1,
        x: 0,
        y: 0,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.09,
      },
      at
    );
    return null;
  }
  // Display type: every letter slides in on its own along the line, behind a mask, one after another.
  if (kind === "display") {
    const display = SplitText.create(el, {
      type: "lines,chars",
      mask: "lines",
      aria: "none",
    });
    enter.fromTo(
      display.chars,
      {
        ...(left ? { xPercent: -130 } : { yPercent: 120 }),
        skewX: left ? -10 : 0,
        opacity: 0,
      },
      {
        xPercent: 0,
        yPercent: 0,
        skewX: 0,
        opacity: 1,
        duration: 0.8,
        ease: "power4.out",
        stagger: 0.03,
      },
      at
    );
    // The highlight is a pen stroke: it wipes across once the letters have landed.
    const mark = el.querySelector("mark");
    if (mark)
      enter.fromTo(
        mark,
        { backgroundSize: "0% 82%" },
        { backgroundSize: "100% 82%", duration: 0.7, ease: "power3.inOut" },
        at + 0.75
      );
    return display;
  }
  const split = SplitText.create(el, {
    type: "lines",
    mask: "lines",
    // No aria-label on the block: a label on a plain paragraph is invalid, and the lines already read as the text.
    aria: "none",
  });
  enter.fromTo(
    split.lines,
    {
      ...(left ? { xPercent: -RISE } : { yPercent: RISE }),
      skewY: kind === "title" ? 8 : 0,
      opacity: 0,
    },
    {
      xPercent: 0,
      yPercent: 0,
      skewY: 0,
      opacity: 1,
      duration: 0.9,
      ease: "power4.out",
      stagger: 0.1,
    },
    at
  );
  if (kind === "title")
    split.lines.forEach((line, n) => {
      const text = line.textContent ?? "";
      // The decode starts from no text: the line keeps its row, so nothing below it moves.
      gsap.set(line, { minHeight: "1lh", whiteSpace: "nowrap" });
      enter.fromTo(
        line,
        { scrambleText: { text: "", chars: CHARS } },
        {
          scrambleText: { text, chars: CHARS, speed: 0.7, revealDelay: 0.25 },
          duration: 0.9,
          ease: "none",
          // Held on one line only while decoding, so a later resize or rotation can still wrap it.
          onUpdate() {
            gsap.set(line, { whiteSpace: this.progress() < 1 ? "nowrap" : "" });
          },
        },
        at + n * 0.1
      );
    });
  return split;
}
