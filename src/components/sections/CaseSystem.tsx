import Image from "next/image";

import { type CaseStudyContent, episodeTitle } from "@/lib/caseStudies";
import { ui } from "@/content/copy";

const t = ui.caseStudy.system;

/** Scene three: the design system in one spread. Colour deals out like cards, the typeface is set at every weight and size. */
export default function CaseSystem({
  content,
}: Readonly<{ content: CaseStudyContent }>) {
  const heading = (
    <h2 data-reveal="title" className="case-heading">
      {episodeTitle(content, "system")}
    </h2>
  );
  if (content.plates)
    return (
      <section
        id="system"
        className="case-scene case-system"
        aria-label={t.label}
      >
        {heading}
        <ul className="case-plates">
          {content.plates.map(({ src, alt }) => (
            <li key={src} data-reveal="panel" className="case-plate">
              <a href={src} target="_blank" rel="noopener noreferrer">
                <Image
                  src={src}
                  alt={alt}
                  width={2400}
                  height={1600}
                  sizes="min(100vw, 120svh)"
                />
                <span className="sr-only">{t.fullSize}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    );
  const { typeface, weights, glyphs } = content;
  return (
    <section
      id="system"
      className="case-scene case-system"
      aria-label={t.label}
    >
      {heading}

      <div className="system-pair">
        <div className="system-block">
          <p data-reveal="up" className="system-label">
            <span>01</span> {t.color}
          </p>
          <ul
            data-reveal="swatches"
            className="case-swatches"
            data-count={content.swatches.length}
          >
            {content.swatches.map(({ name, tone, hex }) => (
              <li key={tone} className="swatch" data-tone={tone}>
                <span className="swatch-label">
                  <span className="swatch-name">{name}</span>
                  <span className="swatch-hex">{hex}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="system-block">
          <p data-reveal="up" className="system-label">
            <span>02</span> {t.typeface}
          </p>
          <div className="case-type">
            <p
              data-reveal="specimen"
              className="case-specimen"
              aria-label={t.specimen(typeface)}
            >
              <span aria-hidden="true">A</span>
              <span aria-hidden="true">a</span>
            </p>
            <div data-reveal="block" className="case-type-note">
              <strong>{typeface}</strong>
              <span>{content.typeNote}</span>
            </div>
            <ul data-reveal="rows" className="case-weights">
              {weights.map(({ name, value }) => (
                <li key={value} className="weight" data-weight={value}>
                  <span className="weight-name">
                    {name} <b>{value}</b>
                  </span>
                  <span className="weight-sample">{content.weightSample}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <p data-drift="36" className="system-glyphs" aria-hidden="true">
        {glyphs}
      </p>
    </section>
  );
}
