"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import MenuOverlay from "@/components/sections/MenuOverlay";
import Logo from "@/components/ui/Logo";
import MenuButton from "@/components/ui/MenuButton";
import { journey, whenDrawn } from "@/lib/journey";
import { PAGES, pad } from "@/lib/pages";
import { PROJECTS } from "@/lib/projects";
import SoundToggle from "@/components/ui/SoundToggle";
import Timecode from "@/components/ui/Timecode";
import { ui } from "@/content/copy";

const links = [
  {
    href: "/projects",
    label: ui.nav.labels.projects,
    count: pad(PROJECTS.length),
  },
  { href: "/about", label: ui.nav.labels.about },
  { href: "/contact", label: ui.nav.labels.contact },
];

/** Seconds the menu takes to dissolve once the new page is on the screen (or its move has started). */
const DISSOLVE_SECONDS = 0.4;

/** The menu leaves only once the page it leads to is really on the screen: it is held up until the 3D canvas has drawn it (a skipped page: landed; a neighbour: under way), then dissolves. A phone that stalls on the new scene never shows the old page. */
function setLeaving(link: HTMLAnchorElement) {
  const menu = document.getElementById("menu");
  const to = PAGES.findIndex(page => page.path === new URL(link.href).pathname);
  if (!menu || to < 0) return;
  const from = Math.round(journey.current);
  if (to === from) return;
  const skipped = Math.abs(to - from) > 1;
  if (skipped) {
    // The row ends just above the line at the foot of the menu.
    // Whatever link was pressed (the logo, the bottom bar...), the row of the page it leads to is the one that stays.
    const row = menu
      .querySelector(`a[data-nav="${PAGES[to].label.toLowerCase()}"]`)
      ?.closest("li")
      ?.getBoundingClientRect();
    const foot = menu.querySelector(".menu-meta")?.getBoundingClientRect();
    if (row && foot)
      menu.style.setProperty(
        "--menu-drop",
        `${Math.max(0, foot.top - row.bottom - 16)}px`
      );
  }
  menu.style.setProperty("--menu-out", `${DISSOLVE_SECONDS}s`);
  menu.dataset.hold = "";
  const release = () => menu.removeAttribute("data-hold");
  // A skipped page is cut to under the veil, so it is ready when the canvas shows it; a neighbour travels, so it is ready once the canvas shows the move begun.
  whenDrawn(
    pos => (skipped ? Math.round(pos) === to : Math.abs(pos - from) > 0.06),
    release
  );
}

const menuLinks = [{ href: "/", label: ui.nav.labels.home }, ...links];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [tone, setTone] = useState<"screen" | "paper">("screen");
  const key = useRef<HTMLDivElement>(null);

  // The menu is for the phone layout: Esc closes it and hands the focus back to its key, and it closes if the window grows past it.
  useEffect(() => {
    if (!open) return;
    // The logo shows the whole name while the menu is open.
    document.documentElement.dataset.menu = "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      key.current?.querySelector("button")?.focus();
    };
    const wide = window.matchMedia("(min-width: 768px)");
    const onWide = () => wide.matches && setOpen(false);
    document
      .querySelector<HTMLElement>("#menu a")
      ?.focus({ preventScroll: true });
    // Any link takes the visitor to a page (the logo, the bottom bar, the menu's own): the menu steps out of the way.
    const onLink = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest("a") : null;
      // New tab, new window, download or another site: the page here stays as it is.
      if (
        !link ||
        link.target ||
        link.hasAttribute("download") ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        new URL(link.href).origin !== window.location.origin
      )
        return;
      setLeaving(link);
      setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("click", onLink);
    wide.addEventListener("change", onWide);
    return () => {
      // Closed any way at all, the focus goes back to the key, not to a row that has just become unreachable.
      const menu = document.getElementById("menu");
      if (menu?.contains(document.activeElement))
        document
          .querySelector<HTMLElement>(
            `header button[aria-label="${ui.nav.menu}"]`
          )
          ?.focus({ preventScroll: true });
      delete document.documentElement.dataset.menu;
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onLink);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  return (
    <>
      <MenuOverlay open={open} tone={tone} items={menuLinks} />
      <header className="bar-veil fixed inset-x-0 top-0 z-10 bar">
        <Logo />
        <nav aria-label={ui.nav.primary} className="hidden md:block">
          <div className="nav-links">
            {links.map(link => (
              <Link
                key={link.href}
                href={link.href}
                data-nav={link.label.toLowerCase()}
              >
                {link.label}
                {link.count && <sup aria-hidden="true">{link.count}</sup>}
              </Link>
            ))}
          </div>
        </nav>
        <div className="col-start-3 bar-meta">
          <div className="hidden lg:contents">
            <Timecode />
            <span className="bar-divider" />
          </div>
          <SoundToggle />
          <div className="contents md:hidden">
            <span className="bar-divider" />
            <div ref={key} className="contents">
              <MenuButton
                open={open}
                onToggle={() => {
                  // A fresh open or close runs at the menu's own pace.
                  const menu = document.getElementById("menu");
                  menu?.style.removeProperty("--menu-out");
                  menu?.style.removeProperty("--menu-drop");
                  // The menu keeps the theme it opened in until it is gone, whatever the page behind turns into.
                  setTone(
                    document.documentElement.hasAttribute("data-paper")
                      ? "paper"
                      : "screen"
                  );
                  setOpen(o => !o);
                }}
              />
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
