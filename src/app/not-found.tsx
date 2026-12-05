import Link from "next/link";

import { ui } from "@/content/copy";

const t = ui.errors;

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center gap-6 p-6 text-center">
      <div className="grid gap-6">
        <h1>{t.notFound}</h1>
        <p className="type-body">{t.notFoundBody}</p>
        <Link href="/" className="btn-primary">
          {t.home}
        </Link>
      </div>
    </main>
  );
}
