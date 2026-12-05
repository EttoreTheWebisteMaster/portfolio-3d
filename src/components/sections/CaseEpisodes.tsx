"use client";

import type { MouseEvent } from "react";

import type { CaseStudyContent } from "@/lib/caseStudies";
import { ButtonArrow, ButtonLabel } from "@/components/ui/Button";
import { pad } from "@/lib/pages";
import { ui } from "@/content/copy";

/** Scrolls to a scene without a history entry, so the X still steps back to Projects. */
function jump(e: MouseEvent<HTMLAnchorElement>, id: string) {
  // Found inside this case study: closed ones stay mounted, with the same ids.
  const scene = e.currentTarget.closest(".case")?.querySelector(`#${id}`);
  if (!(scene instanceof HTMLElement)) return;
  e.preventDefault();
  scene.scrollIntoView();
  // The keyboard carries on from the scene, as a native jump would.
  scene.tabIndex = -1;
  scene.focus({ preventScroll: true });
}

/** The chapters as three quiet columns under the hero copy: a hairline, the number, the title and one line. Each jumps to its scene. */
export default function CaseEpisodes({
  content,
}: Readonly<{ content: CaseStudyContent }>) {
  return (
    <nav className="case-chapters" aria-label={ui.caseStudy.process}>
      <p data-fx="item" className="case-chapters-label fx eyebrow">
        {ui.caseStudy.process}
      </p>
      {content.episodes.map(({ id, title, line }, i) => (
        <a
          key={id}
          href={`#${id}`}
          onClick={e => jump(e, id)}
          data-fx="item"
          className="fx episode"
        >
          <span className="episode-title">
            <span className="episode-no">{pad(i + 1)}</span>
            <ButtonLabel>{title}</ButtonLabel>
          </span>
          <ButtonArrow />
          <span className="episode-text">{line}</span>
        </a>
      ))}
    </nav>
  );
}
