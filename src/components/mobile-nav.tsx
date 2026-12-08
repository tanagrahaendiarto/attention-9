"use client";

import Link from "next/link";
import { useRef } from "react";
import { Icon } from "./icon";

export type NavItem = { href: string; label: string };

export function MobileNav({ items }: { items: NavItem[] }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const toggle = useRef<HTMLElement>(null);

  function close() {
    if (menu.current) menu.current.open = false;
  }

  return (
    <details
      className="mobile-nav"
      ref={menu}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !event.currentTarget.open) return;
        event.preventDefault();
        close();
        toggle.current?.focus();
      }}
    >
      <summary className="menu-toggle" aria-label="Menu utama" ref={toggle}>
        <span className="menu-open"><Icon name="menu" /></span>
        <span className="menu-close"><Icon name="close" /></span>
      </summary>
      <nav className="mobile-nav-panel" aria-label="Navigasi utama">
        {items.map(({ href, label }) => (
          href.startsWith("#")
            ? <a key={href} href={href} onClick={close}>{label}</a>
            : <Link key={href} href={href} onClick={close}>{label}</Link>
        ))}
      </nav>
    </details>
  );
}
