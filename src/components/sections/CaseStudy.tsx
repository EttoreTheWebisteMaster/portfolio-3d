import Image from "next/image";

import CaseStudyMotion from "@/components/sections/CaseStudyMotion";
import NextProject from "@/components/sections/NextProject";
import TrailerVideo from "@/components/sections/TrailerVideo";
import CaseEpisodes from "@/components/sections/CaseEpisodes";
import CaseMore from "@/components/sections/CaseMore";
import CaseResult from "@/components/sections/CaseResult";
import CaseStory from "@/components/sections/CaseStory";
import CaseSystem from "@/components/sections/CaseSystem";
import { caseStudyOf } from "@/lib/caseStudies";
import { pad } from "@/lib/pages";
import { PROJECTS, slugOf } from "@/lib/projects";
import { ui } from "@/content/copy";

const t = ui.caseStudy;

type Project = (typeof PROJECTS)[number];

/** A project's case study. The trailer plays as the hero's backdrop, with the title, facts and a longer description laid over it. */
export default function CaseStudy({
  project,
  index,
  next,
}: Readonly<{ project: Project; index: number; next: Project }>) {
  // "platform · stack · year": the last part is the year, the rest the details.
  const content = caseStudyOf(project);
  const parts = project.facts.split(" · ");
  const facts = [
    [t.facts.discipline, project.discipline],
    [t.facts.details, parts.slice(0, -1).join(" · ") || project.facts],
    [t.facts.year, parts.length > 1 ? parts[parts.length - 1] : t.noYear],
  ] as const;
  return (
    <article className="case" data-project={slugOf(project.title)}>
      <header className="case-hero">
        <div className="case-backdrop" data-trailer>
          <TrailerVideo
            src={project.trailer}
            label={t.preview(project.title)}
          />
          {project.image && (
            <Image
              src={project.image}
              alt=""
              fill
              sizes="100vw"
              className="case-still"
              data-poster
            />
          )}
        </div>
        <div className="case-copy">
          <p data-fx="item" className="fx eyebrow">
            {t.eyebrow} · {pad(index + 1)} / {pad(PROJECTS.length)}
          </p>
          <h1 data-fx="title" className="fx case-title">
            {project.title}
          </h1>
          <dl data-fx="item" className="fx case-facts">
            {facts.map(([label, value]) => (
              <div key={label} className="fact">
                <dt className="fact-label">{label}</dt>
                <dd className="fact-value">{value}</dd>
              </div>
            ))}
            {project.url && (
              <div className="fact">
                <dt className="fact-label">{t.facts.website}</dt>
                <dd className="fact-value">
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="fact-link"
                  >
                    {project.url.replace(/^https?:\/\//, "")}
                  </a>
                </dd>
              </div>
            )}
          </dl>
          <p data-fx="text" className="fx case-lead">
            {project.summary ?? project.lead}
          </p>
        </div>
        <CaseEpisodes content={content} />
      </header>

      <CaseStory content={content} />
      <CaseSystem content={content} />
      <CaseResult content={content} />
      <CaseMore current={index} />
      {next !== project && (
        <NextProject
          href={`/projects/${slugOf(next.title)}`}
          title={next.title}
          image={next.image}
        />
      )}
      <CaseStudyMotion index={index} />
    </article>
  );
}
