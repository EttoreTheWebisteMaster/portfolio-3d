"use client";

import {
  useLayoutEffect,
  useState,
  useSyncExternalStore,
  type Ref,
} from "react";

import Button from "@/components/ui/Button";
import { chooseSound, hasSoundChoice, subscribeMuted } from "@/lib/sound";
import { ui } from "@/content/copy";

type Props = Readonly<{
  ref: Ref<HTMLDivElement>;
  /** A pointer or the keyboard focus is on (true) or has left (false) one of the keys. */
  onPause: (source: "pointer" | "focus", on: boolean) => void;
}>;

/** The loading page's first-visit question: two keys, sound or silence. The server never renders it (it cannot know), so a returning visitor never sees it flash. */
export default function LoaderChoice({ ref, onPause }: Props) {
  const asking = useSyncExternalStore(
    subscribeMuted,
    () => !hasSoundChoice(),
    () => false
  );
  const [asked, setAsked] = useState(false);
  if (asking && !asked) setAsked(true);
  // Once pressed, the keys fade in place and the block above them slides down by their room (CSS --fold, phone only).
  useLayoutEffect(() => {
    if (!asked || asking) return;
    const el = document.querySelector<HTMLElement>(".loader-choice");
    const foot = el?.parentElement;
    if (!el || !foot) return;
    const box = getComputedStyle(el);
    const fold =
      el.offsetHeight +
      parseFloat(box.marginTop) +
      parseFloat(box.marginBottom) +
      parseFloat(getComputedStyle(foot).rowGap || "0");
    foot.style.setProperty("--fold", `${fold}px`);
  }, [asked, asking]);
  if (!asked) return null;
  // Only the keys hold the countdown: the note above them does not.
  const hover = {
    onPointerEnter: () => onPause("pointer", true),
    onPointerLeave: () => onPause("pointer", false),
  };
  return (
    <div
      ref={ref}
      className="loader-choice"
      data-auto=""
      data-chosen={asking ? undefined : ""}
      onFocus={() => onPause("focus", true)}
      onBlur={() => onPause("focus", false)}
      onKeyDown={e => {
        // The page behind is inert: Tab goes round the two keys.
        if (e.key !== "Tab") return;
        const keys = [...e.currentTarget.querySelectorAll("button")];
        const at = keys.indexOf(document.activeElement as HTMLButtonElement);
        const next =
          keys[(at + (e.shiftKey ? -1 : 1) + keys.length) % keys.length];
        e.preventDefault();
        next?.focus();
      }}
    >
      <p className="loader-note load-label">{ui.loader.note}</p>
      <Button onClick={() => chooseSound(true)} {...hover}>
        {ui.loader.withSound}
      </Button>
      <Button variant="secondary" onClick={() => chooseSound(false)} {...hover}>
        {ui.loader.inSilence}
      </Button>
    </div>
  );
}
