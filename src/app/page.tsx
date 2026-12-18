import Image from "next/image";
import Link from "next/link";
import wordmark from "@assets/08-tipografi-1.png";
import flame from "@assets/03-api-kuning.png";
import mascot from "@assets/01-maskot-utama.png";
import { TicketAction } from "@/components/external-action";
import { Icon } from "@/components/icon";
import { Portal } from "@/components/portal";
import { SiteHeader } from "@/components/site-chrome";
import { attention, confirmationPending } from "@/content/attention";
import { getFeaturedProducts } from "@/lib/db/catalog";
import { productImageUrl } from "@/lib/product-images";
import { formatRupiah } from "@/lib/utils";
import type { ProductWithCategory } from "@/types";

export default async function HomePage() {
  const { event, ticket } = attention;
  const date = [event.date, event.time].filter(Boolean).join(" · ");
  const eventDetails = [date, event.location].filter(Boolean).join(" · ");

  let preview: ProductWithCategory[] = [];
  try {
    preview = (await getFeaturedProducts(4)).slice(0, 4);
  } catch {
    // Supabase belum dikonfigurasi / DB tidak siap: tampilkan empty state.
  }

  return (
    <>
      <SiteHeader home />
      <main id="konten" className="home-page" tabIndex={-1}>
        <section className="hero" aria-labelledby="tagline">
          <div className="shell hero-grid">
            <Image className="hero-wordmark" src={wordmark} alt={attention.name} sizes="(max-width: 599px) 290px, (max-width: 959px) 44vw, 490px" loading="eager" />
            <Portal />
            <div className="hero-copy">
              <p className="theme-label">{attention.theme} <span aria-hidden="true">·</span> {attention.organizer}</p>
              <h1 id="tagline">{attention.tagline}</h1>
              <ul className="event-facts" aria-label="Informasi acara">
                <li><Icon name="calendar" /><span>{date || "Tanggal menyusul"}</span></li>
                <li><Icon name="place" /><span>{event.location ?? "Lokasi menyusul"}</span></li>
              </ul>
              <div className="hero-actions">
                <TicketAction />
                <Link href="/store" className="action action--outline">Jelajahi Merchandise <Icon name="arrow" /></Link>
                <p className="participant">
                  <span>Sudah terdaftar lomba?</span>{" "}
                  <Link href="/kumpulkan-karya" className="text-link">
                    Kumpulkan karya <Icon name="arrow" />
                  </Link>
                </p>
              </div>
            </div>
          </div>
          <p className="hero-endnote" aria-hidden="true">Tempat gagasan tumbuh menjadi karya.</p>
        </section>

        <section className="about-section section" id="tentang" tabIndex={-1}>
          <div className="shell story-paper">
            <div className="story-art" aria-hidden="true">
              <span className="story-art-frame"><Image src={mascot} alt="" sizes="(max-width: 599px) 180px, 290px" /></span>
              <span className="story-art-caption">Dari ide, jadi cerita.</span>
            </div>
            <div className="story-copy">
              <span className="story-rule" aria-hidden="true" />
              <h2>Tentang Attention 9.0</h2>
              <p>{attention.about}</p>
              <p className="story-signature">Sebuah perjalanan bersama {attention.organizer}.</p>
            </div>
          </div>
        </section>

        <section className="journey-section section" id="rangkaian" tabIndex={-1}>
          <div className="shell">
            <div className="journey-heading"><h2>Rangkaian Acara</h2><p>Tiga babak untuk tumbuh, berkarya, dan merayakan.</p></div>
            <div className="journey-track">
              <svg className="journey-line journey-line--desktop" viewBox="0 0 1240 790" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                <path d="M115 115 C180 225 510 125 635 262 S750 345 710 370 C610 460 420 480 275 540 S180 625 205 655" />
                <circle cx="115" cy="115" r="6" fill="#ec369a" />
                <circle cx="635" cy="262" r="6" fill="#07c0e6" />
                <circle cx="205" cy="655" r="8" fill="#feb916" />
                <path className="journey-line-draw" pathLength="1" d="M115 115 C180 225 510 125 635 262 S750 345 710 370 C610 460 420 480 275 540 S180 625 205 655" />
              </svg>
              <svg className="journey-line journey-line--mobile" viewBox="0 0 390 920" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                <path d="M35 75 C65 180 9 285 35 370 S69 545 35 650 S38 780 35 850" />
                <circle cx="35" cy="75" r="5" fill="#ec369a" />
                <circle cx="35" cy="370" r="5" fill="#07c0e6" />
                <circle cx="35" cy="850" r="6" fill="#feb916" />
                <path className="journey-line-draw" pathLength="1" d="M35 75 C65 180 9 285 35 370 S69 545 35 650 S38 780 35 850" />
              </svg>
              <ol className="journey-list">
                {event.stages.map((stage, index) => (
                  <li className={`journey-stage${index === 2 ? " journey-stage--finale" : ""}`} key={stage.name}>
                    <span className="journey-number" aria-hidden="true">0{index + 1}</span>
                    <div className="journey-content">
                      <h3><Icon name={index === 0 ? "megaphone" : index === 1 ? "document" : "music"} /> {stage.name}</h3>
                      <p>{stage.description}</p>
                      {stage.status && <p className="stage-status">{stage.status}</p>}
                      {stage.schedule && <p className="stage-schedule"><Icon name="calendar" /> {index === 1 ? "Tenggat " : ""}{stage.schedule}</p>}
                    </div>
                    {index === 2 && <span className="journey-finale-art" aria-hidden="true"><Image src={mascot} alt="" sizes="(max-width: 599px) 120px, 200px" /></span>}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="competition-section section" id="lomba" tabIndex={-1}>
          <div className="shell competition-inner">
            <div className="competition-heading">
              <h2>Kompetisi Attention 9.0</h2>
              <p>Peserta terdaftar dapat melihat panduan dan formulir sesuai kategori.</p>
              <span className="closed-label">Pendaftaran ditutup</span>
            </div>
            <ul className="competition-showcase" aria-label="Kategori lomba">
              {attention.competitions.map(({ name, color }, index) => (
                <li className="competition-tile" data-color={color} key={name}>
                  <span className="competition-index" aria-hidden="true">0{index + 1} / 05</span>
                  <span className="competition-glyph" aria-hidden="true">{name.slice(0, 1)}</span>
                  <strong>{name}</strong>
                </li>
              ))}
            </ul>
            <Link className="action action--secondary" href="/kumpulkan-karya">Lihat panduan pengumpulan <Icon name="arrow" /></Link>
          </div>
        </section>

        <section className="ticket-section section" id="tiket" tabIndex={-1}>
          <div className="shell ticket-panel">
            <div className="ticket-body">
              <p className="ticket-label"><Icon name="ticket" /> Tiket acara</p>
              <h2>Sampai jumpa di panggung Attention 9.0!</h2>
              <p>Pembelian tiket berlangsung langsung di Floevent.</p>
              <dl className="ticket-facts">
                <div><dt>Batas penjualan</dt><dd>{ticket.salesEnd}</dd></div>
                {ticket.price && <div><dt>Harga</dt><dd>{ticket.price}</dd></div>}
                {ticket.quota && <div><dt>Kuota</dt><dd>{ticket.quota}</dd></div>}
                {ticket.benefits && <div><dt>Benefit</dt><dd>{ticket.benefits}</dd></div>}
              </dl>
              <TicketAction />
            </div>
            <div className="ticket-stub" aria-hidden="true"><Image src={flame} alt="" sizes="(max-width: 599px) 130px, 190px" /><span>ATTENTION 9.0</span><small>SEMAI KARSA · IKAMASI IPB</small></div>
          </div>
        </section>

        <section className="store-preview section" aria-labelledby="store-preview-title">
          <div className="shell store-preview-layout">
            <div className="store-preview-head">
              <h2 id="store-preview-title">Bawa pulang semangat Attention.</h2>
              <p>Merchandise resmi untuk menemanimu berkarya.</p>
              <Link className="action action--secondary" href="/store">Jelajahi Toko <Icon name="arrow" /></Link>
            </div>
            {preview.length ? (
              <div className="store-preview-grid">
                {preview.map((product) => (
                  <Link className="store-preview-card" key={product.id} href={`/store/product/${product.slug}`}>
                    <Image className="store-preview-thumb" src={productImageUrl(product.imageUrl)} alt={product.name} width={320} height={320} sizes="(max-width: 599px) 45vw, 220px" />
                    <span className="store-preview-meta"><small>{product.category.name}</small><strong>{product.name}</strong><em>{formatRupiah(product.price)}</em></span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="store-preview-empty"><Image src={flame} alt="" sizes="100px" /><p>Belum ada produk yang ditampilkan. Temukan kabar terbaru di toko merchandise.</p></div>
            )}
          </div>
        </section>

        <section className="faq-section section" id="faq" tabIndex={-1}>
          <div className="shell faq-layout">
            <h2>Pertanyaan Umum <span>(FAQ)</span></h2>
            <div className="faq-list">
              <details>
                <summary>Di mana saya bisa membeli tiket?<Icon name="chevron" /></summary>
                <p>
                  <a href="#tiket">Lihat bagian Tiket</a> untuk pembelian melalui Floevent hingga {ticket.salesEnd}.
                </p>
              </details>
              <details>
                <summary>Apakah pendaftaran lomba masih dibuka?<Icon name="chevron" /></summary>
                <p>Pendaftaran lomba sudah ditutup. Pengumpulan karya hanya untuk peserta yang telah terdaftar.</p>
              </details>
              <details>
                <summary>Bagaimana cara mengumpulkan karya?<Icon name="chevron" /></summary>
                <p>Buka <Link href="/kumpulkan-karya">halaman Kumpulkan Karya</Link>, pilih kategori, lalu cek juknis, tenggat, dan formulirnya.</p>
              </details>
              <details>
                <summary>Kapan dan di mana acara puncaknya?<Icon name="chevron" /></summary>
                <p>
                  {eventDetails ? `${eventDetails}.` : `${confirmationPending}.`}
                  {(!event.date || !event.time || !event.location) &&
                    " Rincian lengkap akan diperbarui di bagian atas beranda."}
                </p>
              </details>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
