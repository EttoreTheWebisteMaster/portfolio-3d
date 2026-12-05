import { identity } from "@/content/copy";
import { SITE_URL } from "@/lib/site";

/** As a script body: "<" escaped so no string can close the tag early. */
const serialize = (data: object) =>
  JSON.stringify({ "@context": "https://schema.org", ...data }).replace(
    /</g,
    "\\u003c"
  );

/** The site's structured data (SEO plan §5): who Ettore is, the site and the profile page. On every page. */
export function siteJsonLd() {
  const person = `${SITE_URL}/#person`;
  const graph = [
    {
      "@type": "Person",
      "@id": person,
      name: identity.name,
      url: SITE_URL,
      jobTitle: identity.jobTitle,
      description: identity.canonical,
      disambiguatingDescription: identity.disambiguating,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Turin",
        addressCountry: "IT",
      },
      knowsAbout: identity.knowsAbout,
      knowsLanguage: ["en", "it"],
      sameAs: [identity.linkedin, identity.github],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: identity.name,
      author: { "@id": person },
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/#profile`,
      url: SITE_URL,
      mainEntity: { "@id": person },
    },
  ];
  return serialize({ "@graph": graph });
}
