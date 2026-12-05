// A production deploy without its origin would publish localhost in every page's schema and in llms.txt: stop the build instead.
// Local and CI builds keep the fallback.
if (
  process.env.VERCEL_ENV === "production" &&
  !process.env.NEXT_PUBLIC_SITE_URL
)
  throw new Error("Set NEXT_PUBLIC_SITE_URL for the production deploy.");

/** Public origin, without a trailing slash, so `${SITE_URL}/path` never doubles it. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  // Any Vercel build (previews too) knows the production domain: never ship localhost there.
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/+$/, "");

/** Open Graph fields every page shares: a page's own `openGraph` replaces the root's whole object, so each spreads this. */
export const OG_BASE = {
  type: "website",
  locale: "en_US",
  url: "./",
} as const;
