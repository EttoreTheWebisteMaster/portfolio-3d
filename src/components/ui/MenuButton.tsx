"use client";

import { ui } from "@/content/copy";

type Props = Readonly<{ open: boolean; onToggle: () => void }>;

/** The mobile menu key: three hairlines that cross into an X while the menu is open. */
export default function MenuButton({ open, onToggle }: Props) {
  return (
    <button
      type="button"
      className="menu-button"
      aria-label={ui.nav.menu}
      aria-expanded={open}
      aria-controls="menu"
      data-open={open ? "" : undefined}
      onClick={onToggle}
    >
      <i />
      <i />
      <i />
    </button>
  );
}
