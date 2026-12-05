import ProjectsPanel from "@/components/sections/ProjectsPanel";
import ProjectsStage from "@/components/sections/ProjectsStage";
import { ui } from "@/content/copy";

/** Projects: the 3D cinema behind does the picture; this layer is the programme beside the screen. */
export default function Projects() {
  return (
    <section id="projects" data-page className="page">
      <h2 className="sr-only">{ui.projects.heading}</h2>
      <ProjectsPanel />
      <ProjectsStage />
    </section>
  );
}
