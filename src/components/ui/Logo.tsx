import Link from "next/link";

import { ui } from "@/content/copy";

/** The name, linking home: each word folds to its initial off Home (globals.css `logo`). */
export default function Logo() {
  return (
    <Link href="/" className="logo" aria-label={ui.nav.home}>
      <span>
        <b>E</b>
        <i aria-hidden="true">
          <em>
            <span>t</span>
            <span>t</span>
            <span>o</span>
            <span>r</span>
            <span>e</span>
          </em>
        </i>
      </span>
      <span>
        <b>S</b>
        <i aria-hidden="true">
          <em>
            <span>e</span>
            <span>r</span>
            <span>r</span>
            <span>a</span>
          </em>
        </i>
      </span>
    </Link>
  );
}
