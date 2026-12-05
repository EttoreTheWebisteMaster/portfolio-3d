"use client";

import ErrorPage from "@/components/sections/ErrorPage";
import { ui } from "@/content/copy";

const t = ui.errors;

/** Anything that throws under the root layout lands here, with a way to try again. */
export default function RouteError({
  reset,
}: Readonly<{ error: Error; reset: () => void }>) {
  return (
    <ErrorPage scene="crash">
      <h1>{t.broke}</h1>
      <div>
        <button type="button" className="btn-primary" onClick={reset}>
          {t.retry}
        </button>
      </div>
    </ErrorPage>
  );
}
