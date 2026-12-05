import AboutAsk from "@/components/sections/AboutAsk";
import { ui } from "@/content/copy";
import { faq, rob } from "@/content/faq";

const t = ui.about;

/** About: the cream room and ROB-092 are in the 3D set behind; this layer is the interview column and the caption. */
export default function About() {
  return (
    <section id="about" data-page data-theme="paper" className="page about">
      <h2 className="sr-only">{t.heading}</h2>
      {/* Every answer is in the HTML from the first load, for search; hidden from screen readers, who hear them in the chat below, one at a time. */}
      <dl className="sr-only" aria-hidden="true">
        {faq.map(q => (
          <div key={q.id}>
            <dt>{q.question}</dt>
            <dd>{q.answer}</dd>
          </div>
        ))}
      </dl>

      <div className="about-layout">
        <div className="about-copy">
          <p
            data-fx="display"
            data-depth="0.5"
            className="fx about-headline"
            aria-hidden
          >
            <span data-lead>{t.headline[0]}</span> <mark>{t.headline[1]}</mark>{" "}
            <br />
            {t.headline[2]}
          </p>
          <div className="about-ask">
            <AboutAsk />
          </div>
        </div>
      </div>

      <p
        data-fx="stack"
        data-early
        data-depth="0.25"
        className="fx about-caption max-md:hidden"
      >
        <strong>{rob.name}</strong>
        <span>{rob.role}</span>
      </p>
    </section>
  );
}
