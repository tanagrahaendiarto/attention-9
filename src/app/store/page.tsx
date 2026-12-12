import Image from "next/image";
import Link from "next/link";
import flame from "@assets/03-api-kuning.png";
import mascot from "@assets/02-maskot-pose-hi.png";
import { TicketAction } from "@/components/external-action";
import { StoreProduct } from "@/components/product/store-product";
import { listCategories, listProducts, type ProductSort } from "@/lib/db/catalog";
import { siteConfig } from "@/lib/site";

export const metadata = { title: "Toko merchandise" };

export default async function StorePage({ searchParams }: { searchParams: Promise<{ q?: string; kategori?: string; urut?: string }> }) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const kategori = typeof params.kategori === "string" ? params.kategori : "";
  const sorts: ProductSort[] = ["featured", "newest", "price-asc", "price-desc"];
  const sort = sorts.includes(params.urut as ProductSort) ? params.urut as ProductSort : "featured";
  let products: Awaited<ReturnType<typeof listProducts>> = [];
  let categories: Awaited<ReturnType<typeof listCategories>> = [];
  let unavailable = false;
  try {
    [products, categories] = await Promise.all([listProducts({ search: q, categorySlug: kategori || undefined, sort }), listCategories()]);
  } catch {
    unavailable = true;
  }
  return (
    <>
      <section className="merch-hero">
        <div className="shell merch-hero-inner">
          <div>
            <h1>Merch Attention untuk teman berkarya.</h1>
            <p>Temukan merchandise resmi dan bawa semangat Attention ke mana pun kamu pergi.</p>
            <a href="#katalog" className="merch-button">Jelajahi merchandise</a>
          </div>
          <div className="merch-stage" aria-hidden="true"><div className="merch-stage-arch" /><Image src={mascot} alt="" className="merch-mascot" priority /><Image src={flame} alt="" className="merch-stage-flame" /></div>
        </div>
      </section>
      <section className="shell merch-section" id="katalog">
        <div className="merch-heading"><div><h2>Temukan pilihanmu</h2><p>Merchandise resmi Attention 9.0</p></div><Link href="/store/cart">Lihat keranjang</Link></div>
        <form className="merch-filters" action="/store" method="get">
          <label>Cari produk<input type="search" name="q" defaultValue={q} placeholder="Nama produk" /></label>
          <label>Kategori<select name="kategori" defaultValue={kategori}><option value="">Semua kategori</option>{categories.map((category) => <option value={category.slug} key={category.id}>{category.name}</option>)}</select></label>
          <label>Urutkan<select name="urut" defaultValue={sort}><option value="featured">Pilihan utama</option><option value="newest">Terbaru</option><option value="price-asc">Harga terendah</option><option value="price-desc">Harga tertinggi</option></select></label>
          <button className="merch-button" type="submit">Cari</button>
        </form>
        {unavailable ? <div className="merch-empty"><h3>Katalog belum tersedia</h3><p>Layanan toko belum dikonfigurasi atau sedang tidak dapat diakses. Silakan kembali nanti.</p></div> : products.length ? <div className="merch-grid">{products.map((product) => <StoreProduct key={product.id} product={product} />)}</div> : <div className="merch-empty"><h3>Produk belum ditemukan</h3><p>{q || kategori ? "Coba kata kunci atau kategori lain." : "Merchandise akan hadir di sini setelah diumumkan panitia."}</p>{(q || kategori) && <Link href="/store">Hapus filter</Link>}</div>}
      </section>
      <section className="shell merch-section">
        <div className="merch-ticket">
          <div><h2>Jumpa di panggung Attention!</h2><p>Tiket acara tersedia melalui Floevent, terpisah dari keranjang merchandise.</p><TicketAction /></div>
          <Image src={flame} alt="" className="merch-flame" />
        </div>
      </section>
      <section className="shell merch-section merch-help"><h2>Cara memesan</h2><ol><li>Pilih produk dan tambahkan ke keranjang.</li><li>Isi data pemesan dan buat pesanan.</li><li>Ikuti petunjuk pembayaran dan unggah bukti.</li></ol><h2>Pertanyaan umum</h2>{siteConfig.faq.map((item) => <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}<Link href="/store/orders">Lacak pesanan</Link></section>
    </>
  );
}
