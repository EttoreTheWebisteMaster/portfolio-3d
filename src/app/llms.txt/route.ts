import { identity } from "@/content/copy";
import { llms } from "@/content/llms";
import { PROJECTS } from "@/lib/projects";
import { SITE_URL } from "@/lib/site";

/** /llms.txt (SEO plan §4), written from the same content as the page. Static: prerendered at build. */
export function GET() {
  // The project list is written by hand for machines: fail the build if a site project is missing from it.
  const listed = new Set<string>(llms.projects.map(([name]) => name));
  const missing = PROJECTS.filter(p => !listed.has(p.title));
  if (missing.length)
    throw new Error(
      `llms.ts is missing: ${missing.map(p => p.title).join(", ")}`
    );
  const text = [
    `# ${identity.name}`,
    "",
    `> ${identity.canonical}`,
    "",
    `## ${llms.headings.facts}`,
    `- ${llms.labels.name}: ${llms.disambiguation}`,
    `- ${llms.labels.role}: ${llms.role}`,
    `- ${llms.labels.based}: ${llms.based}`,
    `- ${llms.labels.since}: ${llms.since}`,
    `- ${llms.labels.infn}: ${llms.infn}`,
    `- ${llms.labels.before}: ${llms.before}`,
    `- ${llms.labels.now}: ${llms.now}`,
    `- ${llms.labels.education}: ${llms.education}`,
    `- ${llms.labels.languages}: ${llms.languages}`,
    `- ${llms.labels.stack}: ${llms.stack}`,
    `- ${llms.labels.heroLine}: ${llms.heroLine}`,
    "",
    `## ${llms.headings.projects}`,
    ...llms.projects.map(([name, about]) => `- ${name}: ${about}`),
    "",
    `## ${llms.headings.links}`,
    `- ${llms.labels.website}: ${SITE_URL}`,
    `- ${llms.labels.linkedin}: ${identity.linkedin}`,
    `- ${llms.labels.github}: ${identity.github} ${llms.githubNote}`,
    `- ${llms.labels.email}: ${identity.email}`,
    "",
  ].join("\n");
  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
