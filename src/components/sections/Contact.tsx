import ContactActions from "@/components/sections/ContactActions";
import ContactStage from "@/components/sections/ContactStage";
import { ui } from "@/content/copy";

const t = ui.contact;

/** Contact: the dark floor, the lamp and the falling robots are in the 3D set behind; this layer is the headline, the three actions and the end credits. */
export default function Contact() {
  return (
    <section
      id="contact"
      data-page
      data-theme="screen"
      className="page contact"
    >
      <h2 className="sr-only">{t.heading}</h2>

      <div className="contact-layout">
        <p
          data-fx="text"
          data-depth="0.5"
          className="fx contact-headline"
          aria-hidden
        >
          {t.headline[0]} <mark>{t.headline[1]}</mark>
        </p>
        <p data-fx="text" data-depth="0.3" className="fx contact-pitch">
          {t.pitch}
        </p>
        <div data-fx="item" data-depth="0.18" className="fx">
          <ContactActions />
        </div>
      </div>

      <ContactStage />

      <dl data-fx="item" data-depth="0.1" className="fx contact-credits">
        {t.credits.map(([term, value]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
        <div>
          <dt>{t.llmsLabel}</dt>
          <dd>
            <a href="/llms.txt">{t.llmsLink}</a>
          </dd>
        </div>
      </dl>
      <p className="sr-only">{t.modelCredit}</p>
    </section>
  );
}
