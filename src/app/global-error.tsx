"use client";

import { ui } from "@/content/copy";

import "./globals.css";

const t = ui.errors;

/** The last resort: the root layout itself failed, so this brings its own document. */
export default function GlobalError({
  reset,
}: Readonly<{ error: Error; reset: () => void }>) {
  return (
    <html lang="en">
      <body>
        <main className="grid min-h-screen place-items-center gap-6 p-6 text-center">
          <div className="grid gap-6">
            <h1>{t.broke}</h1>
            <button type="button" className="btn-primary" onClick={reset}>
              {t.retry}
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
