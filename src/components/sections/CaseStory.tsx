import { type CaseStudyContent, episodeTitle } from "@/lib/caseStudies";
import { ui } from "@/content/copy";

const t = ui.caseStudy.story;

/** Scene two: the idea in one sentence, and the facts beside it. */
export default function CaseStory({
  content,
}: Readonly<{ content: CaseStudyContent }>) {
  const facts = [
    [t.role, content.role],
    [t.stack, content.stack],
    [t.platform, content.platform],
    [t.status, content.status],
  ] as const;
  return (
    <section id="idea" className="case-scene case-story" aria-label={t.idea}>
      <h2 data-reveal="title" className="case-heading">
        {episodeTitle(content, "idea")}
      </h2>
      <p data-reveal="words" className="case-statement">
        {content.statement}
      </p>
      <dl data-reveal="stagger" className="case-meta">
        {facts.map(([label, value]) => (
          <div key={label} className="fact">
            <dt className="fact-label">{label}</dt>
            <dd className="fact-value">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
