import Link from "next/link";

import ErrorPage from "@/components/sections/ErrorPage";
import { ui } from "@/content/copy";

const t = ui.errors;

export default function NotFound() {
  return (
    <ErrorPage scene="lost">
      <h1>{t.notFound}</h1>
      <div>
        <Link href="/" className="btn-primary">
          {t.home}
        </Link>
      </div>
    </ErrorPage>
  );
}
