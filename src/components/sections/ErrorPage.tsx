import ErrorStage from "@/components/sections/ErrorStage";
import Logo from "@/components/ui/Logo";

/** The 404 and crash pages: the name home, the route's headline, line and one way out, and the robot acting it out behind. */
export default function ErrorPage({
  scene,
  children,
}: Readonly<{ scene: "lost" | "crash"; children: React.ReactNode }>) {
  return (
    <>
      <div aria-hidden className="canvas-frame">
        <div className="stage-bg" />
        <ErrorStage scene={scene} />
        <div className="stage-dark" />
      </div>
      <header className="fixed inset-x-0 top-0 z-10 error-bar">
        <Logo />
      </header>
      <main className="error-page">
        <div className="error-copy">{children}</div>
      </main>
    </>
  );
}
