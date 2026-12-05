import HeroScene from "@/components/three/HeroScene";
import { identity } from "@/content/copy";

/** Fixed 3D set behind every page: ground, name and the one canvas. */
export default function Stage() {
  return (
    <div aria-hidden className="scene stage">
      <div className="stage-bg" />
      <p className="hero-name" data-depth="1">
        <span className="hero-name-text" data-name data-text={identity.name}>
          {identity.name}
        </span>
      </p>
      <HeroScene />
    </div>
  );
}
