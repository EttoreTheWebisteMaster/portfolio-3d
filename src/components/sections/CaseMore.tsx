import Image from "next/image";
import Link from "next/link";

import { PROJECTS, slugOf } from "@/lib/projects";
import { ui } from "@/content/copy";

/** More projects: the four that follow this one in screening order, wrapping round, as cards into their own case studies. */
export default function CaseMore({ current }: Readonly<{ current: number }>) {
  const others = Array.from({ length: PROJECTS.length - 1 }, (_, n) => {
    const i = (current + 1 + n) % PROJECTS.length;
    return { project: PROJECTS[i], i };
  }).slice(0, 4);
  if (others.length === 0) return null;
  return (
    <section className="case-scene case-more" aria-label={ui.caseStudy.more}>
      <h2 data-reveal="title" className="case-heading">
        {ui.caseStudy.more}
      </h2>
      <ul data-reveal="stagger" className="more-cards">
        {others.map(({ project }) => (
          <li key={project.title}>
            <Link
              href={`/projects/${slugOf(project.title)}`}
              scroll={false}
              replace
              className="more-card"
            >
              <span className="more-card-still">
                <Image
                  src={project.image}
                  alt=""
                  fill
                  sizes="(max-width: 1023px) 50vw, 25vw"
                />
              </span>
              <span className="more-card-title">{project.title}</span>
              <span className="more-card-meta">{project.discipline}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
