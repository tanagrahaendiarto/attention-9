import Image from "next/image";
import Link from "next/link";
import symbol from "@assets/04-logo-simbol.png";
import strip from "@assets/08-tipografi-1.png";
import { CartLink } from "@/components/cart/cart-link";
import { attention } from "@/content/attention";
import { getTicketUrl } from "@/lib/site";
import { TicketAction } from "./external-action";
import { Icon } from "./icon";
import { MobileNav, type NavItem } from "./mobile-nav";

const sections = [
  { id: "tentang", label: "Tentang" },
  { id: "rangkaian", label: "Rangkaian Acara" },
  { id: "lomba", label: "Lomba" },
  { id: "tiket", label: "Tiket" },
  { id: "faq", label: "FAQ" },
  { id: "kontak", label: "Kontak" },
];

export function SiteHeader({ home = false }: { home?: boolean }) {
  const items: NavItem[] = [
    ...sections.map(({ id, label }) => ({
      href: home || id === "kontak" ? `#${id}` : `/#${id}`,
      label,
    })),
    { href: "/store", label: "Toko" },
  ];

  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Link className="brand" href="/" aria-label="Attention 9.0 — Beranda">
          <Image className="brand-symbol" src={symbol} alt="" sizes="(max-width: 959px) 40px, 56px" />
        </Link>
        <nav className="desktop-nav" aria-label="Navigasi utama">
          {items.map(({ href, label }) => (
            href.startsWith("#")
              ? <a key={href} href={href}>{label}</a>
              : <Link key={href} href={href}>{label}</Link>
          ))}
        </nav>
        <div className="header-actions">
          <CartLink />
          <TicketAction compact />
          <MobileNav items={items} />
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const { official, instagram } = attention.contact;

  return (
    <footer className="site-footer" id="kontak" tabIndex={-1}>
      <div className="shell footer-inner">
        <div className="footer-brand">
          <Link href="/" aria-label="Attention 9.0 — Beranda">
            <Image className="footer-logo" src={strip} alt="Attention 9.0" sizes="180px" />
          </Link>
          <p>{attention.theme} · acara tahunan {attention.organizer}</p>
          <nav className="footer-links" aria-label="Halaman utama">
            <Link href="/">Beranda</Link>
            <Link href="/store">Merchandise</Link>
            <Link href="/kumpulkan-karya">Kumpulkan Karya</Link>
            <a href={getTicketUrl()} target="_blank" rel="noopener noreferrer">Beli Tiket</a>
          </nav>
        </div>
        <div className="footer-contact">
          <h2>Kontak</h2>
          <a className="text-link" href={instagram.url} translate="no">
            {instagram.handle} <Icon name="external" />
          </a>
          <p>Kontak panitia: {official ?? "Informasi menyusul"}</p>
        </div>
      </div>
    </footer>
  );
}
