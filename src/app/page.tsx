import Image from "next/image";
import Link from "next/link";
import wordmark from "@assets/08-tipografi-1.png";
import flame from "@assets/03-api-kuning.png";
import { externalUrl, TicketAction } from "@/components/external-action";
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
      <main id="konten" tabIndex={-1}>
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
                <p className="participant">
                  <span>Sudah terdaftar lomba?</span>{" "}
                  <Link href="/kumpulkan-karya" className="text-link">
                    Kumpulkan karya <Icon name="arrow" />
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="shell section about-section" id="tentang" tabIndex={-1}>
          <div className="story-paper">
            <div>
              <p className="paper-label">{attention.theme}</p>
              <h2>Tentang Attention 9.0</h2>
              <p>{attention.about}</p>
            </div>
            <div className="paper-art" aria-hidden="true">
              <Image src={flame} alt="" sizes="(max-width: 599px) 64px, 128px" />
            </div>
          </div>
        </section>

        <section className="shell section" id="rangkaian" tabIndex={-1}>
          <h2>Rangkaian Acara</h2>
          <ol className="timeline">
            {event.stages.map((stage) => (
              <li key={stage.name}>
                <h3>{stage.name}</h3>
                <p>{stage.description}</p>
                {stage.status && <p className="stage-status">{stage.status}</p>}
                {stage.schedule && <p className="stage-schedule">{stage.schedule}</p>}
              </li>
            ))}
          </ol>
          {event.stages.some((stage) => !stage.schedule) &&
            <p className="section-note"><Icon name="calendar" /> Jadwal lengkap menyusul.</p>}
        </section>

        <section className="competition-section section" id="lomba" tabIndex={-1}>
          <div className="shell competition-inner">
            <div>
              <h2>Kompetisi Attention 9.0</h2>
              <p>Pendaftaran lomba sudah ditutup. Peserta terdaftar dapat melihat panduan dan formulir sesuai kategori.</p>
              <ul className="category-tags" aria-label="Kategori lomba">
                {attention.competitions.map(({ name, color }) => (
                  <li className="category-tag" data-color={color} key={name}>{name}</li>
                ))}
              </ul>
            </div>
            <Link className="action action--secondary" href="/kumpulkan-karya">
              Lihat panduan pengumpulan <Icon name="arrow" />
            </Link>
          </div>
        </section>

        <section className="shell section" id="tiket" tabIndex={-1}>
          <div className="ticket-panel">
            <div>
              <p className="ticket-label"><Icon name="ticket" /> Tiket acara</p>
              <h2>Rayakan Panggung Karya Attention 9.0</h2>
              <p>Pembelian tiket dilakukan melalui Floevent.</p>
              <dl className="ticket-facts">
                <div><dt>Harga</dt><dd>{ticket.price ?? "Informasi menyusul"}</dd></div>
                {ticket.quota && <div><dt>Kuota</dt><dd>{ticket.quota}</dd></div>}
                {ticket.benefits && <div><dt>Benefit</dt><dd>{ticket.benefits}</dd></div>}
              </dl>
            </div>
            <TicketAction />
          </div>
        </section>

        <section className="shell section store-preview" aria-labelledby="store-preview-title">
          <div className="store-preview-head">
            <h2 id="store-preview-title">Merch Attention 9.0</h2>
            <Link className="text-link" href="/store">Lihat toko <Icon name="arrow" /></Link>
          </div>
          {preview.length ? (
            <div className="store-preview-grid">
              {preview.map((product) => (
                <Link className="store-preview-card" key={product.id} href={`/store/product/${product.slug}`}>
                  <Image
                    className="store-preview-thumb"
                    src={productImageUrl(product.imageUrl)}
                    alt=""
                    width={200}
                    height={200}
                    sizes="(max-width: 599px) 45vw, 190px"
                  />
                  <span className="store-preview-meta">
                    <small>{product.category.name}</small>
                    <strong>{product.name}</strong>
                    <em>{formatRupiah(product.price)}</em>
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="store-preview-empty">
              <Icon name="cart" /> Toko merch segera hadir. Pantau bagian ini untuk produk resmi Attention 9.0.
            </p>
          )}
        </section>

        <section className="shell section faq-section" id="faq" tabIndex={-1}>
          <div className="faq-layout">
            <h2>Pertanyaan Umum <span>(FAQ)</span></h2>
            <div className="faq-list">
              <details>
                <summary>Di mana saya bisa membeli tiket?<Icon name="chevron" /></summary>
                <p>
                  <a href="#tiket">Lihat bagian Tiket</a> untuk pembelian melalui Floevent.
                  {!externalUrl(ticket.url, true) && " Tautan tiket belum tersedia."}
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
