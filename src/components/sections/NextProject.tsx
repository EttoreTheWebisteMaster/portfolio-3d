import Image from "next/image";

import Button from "@/components/ui/Button";
import { ui } from "@/content/copy";

/** The end of a case study: the next project is offered, never opened on its own. */
export default function NextProject({
  href,
  title,
  image,
}: Readonly<{ href: string; title: string; image: string }>) {
  return (
    <div className="case-next">
      <Image
        src={image}
        alt=""
        fill
        sizes="100vw"
        className="case-next-still"
      />
      <p className="eyebrow">{ui.caseStudy.nextEyebrow}</p>
      <h2 className="case-next-title">{title}</h2>
      <Button href={href} replace arrow>
        {ui.caseStudy.nextButton}
      </Button>
    </div>
  );
}
