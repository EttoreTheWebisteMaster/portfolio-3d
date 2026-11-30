import Image from "next/image";
import Link from "next/link";

import { PROJECTS, slugOf } from "@/lib/projects";

/** "More projects": four other projects, as cards into their own case studies. */
export default function CaseMore({ current }: Readonly<{ current: number }>) {
  const others = PROJECTS.map((project, i) => ({ project, i }))
    .filter(({ i }) => i !== current)
    .slice(0, 4);
  if (others.length === 0) return null;
  return (
    <section className="case-scene case-more" aria-label="More projects">
      <h2 data-reveal="title" className="case-heading">
        More projects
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
