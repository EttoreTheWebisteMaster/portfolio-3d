import Loader from "@/components/sections/Loader";
import Navbar from "@/components/sections/Navbar";
import BottomBar from "@/components/sections/BottomBar";
import About from "@/components/sections/About";
import Contact from "@/components/sections/Contact";
import Hero from "@/components/sections/Hero";
import PageMotion from "@/components/sections/PageMotion";
import PageSnap from "@/components/sections/PageSnap";
import Projects from "@/components/sections/Projects";
import Stage from "@/components/sections/Stage";
import CursorTip from "@/components/ui/CursorTip";
import { ui } from "@/content/copy";

export default function JourneyLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <Loader />
      <main className="relative">
        <Stage />
        <Navbar />
        <Hero />
        <Projects />
        <About />
        <Contact />
        <BottomBar />
        <PageSnap />
        <PageMotion />
        {/* Above every canvas, so a held robot never covers its own label. */}
        <CursorTip label={ui.cursor.grab} variant="grab" />
        <CursorTip label={ui.cursor.drop} variant="drop" />
        {/* Each journey route renders the page's one h1; a case study renders its own title instead. */}
        {children}
      </main>
    </>
  );
}
