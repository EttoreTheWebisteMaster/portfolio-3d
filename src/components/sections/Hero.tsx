import Button from "@/components/ui/Button";
import { ui } from "@/content/copy";

const t = ui.hero;

/** Home page: the copy layer over the fixed 3D set (name, ROB-092, light, dust live in `Stage`). */
export default function Hero() {
  return (
    <section id="home" data-page className="hero page">
      <div className="hero-copy" data-depth="0.45">
        <h2 data-fx="title" className="fx hero-tagline">
          {t.tagline[0]}
          <br />
          {t.tagline[1]}
        </h2>
        <p data-fx="text" className="fx hero-line">
          {t.line}
        </p>
        <div data-fx="item" className="fx hero-actions">
          <Button href="/projects" arrow>
            {t.cta}
          </Button>
        </div>
      </div>

      <div className="hero-aside" data-depth="0.3">
        <p data-fx="item" className="fx hero-billing">
          <span>{t.billing.label}</span> <strong>{t.billing.name}</strong>{" "}
          <span>{t.billing.with}</span> <em>{t.billing.partner}</em>
          {t.billing.stack.map(line => (
            <span key={line} className="hero-billing-line">
              {line}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
