import Link from "next/link";
import { listAdminOrders } from "@/lib/db/admin";
import { orderStatusMeta, paymentStatusMeta } from "@/lib/status";
import { formatDateTime, formatRupiah } from "@/lib/utils";

export const metadata = { title: "Pesanan" };
export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ nomor?: string; antrean?: string; urut?: string; halaman?: string }> }) {
  const query = await searchParams;
  const orderNumber = typeof query.nomor === "string" ? query.nomor.trim().toUpperCase().slice(0, 32) : "";
  const waiting = query.antrean === "verifikasi";
  const sort = query.urut === "terlama" ? "terlama" : "terbaru";
  const page = typeof query.halaman === "string" && /^\d{1,5}$/.test(query.halaman) ? Math.max(1, Number(query.halaman)) : 1;
  const result = await listAdminOrders({ orderNumber, waiting, sort, page });
  function href(next: number) {
    const params = new URLSearchParams({ nomor: orderNumber, antrean: waiting ? "verifikasi" : "", urut: sort, halaman: String(next) });
    return `/admin/orders?${params}`;
  }
  return <div><h1>Antrean pesanan</h1><form method="get" className="merch-filters"><label>Nomor pesanan<input name="nomor" defaultValue={orderNumber} /></label><label>Antrean<select name="antrean" defaultValue={waiting ? "verifikasi" : ""}><option value="">Semua</option><option value="verifikasi">Menunggu verifikasi</option></select></label><label>Urutan<select name="urut" defaultValue={sort}><option value="terbaru">Terbaru</option><option value="terlama">Terlama</option></select></label><button className="merch-button">Cari</button></form>
    {result.failed ? <p role="alert">Daftar pesanan tidak dapat dibuka.</p> : result.orders.length ? <ul className="admin-list">{result.orders.map((order) => <li key={order.id}><Link href={`/admin/orders/${order.id}`}>{order.orderNumber}</Link><span>{order.customerName} · {formatRupiah(order.total)}</span><span>{paymentStatusMeta[order.paymentStatus].label} · {orderStatusMeta[order.orderStatus].label}</span><span>Batas pembayaran: {formatDateTime(order.paymentDueAt)}</span></li>)}</ul> : <div className="merch-empty">Tidak ada pesanan. Periksa filter atau nomor pesanan.</div>}
    <nav aria-label="Halaman pesanan" className="admin-pagination">{page > 1 && <Link href={href(page - 1)}>Halaman sebelumnya</Link>}<span>Halaman {page}</span>{result.hasNext && <Link href={href(page + 1)}>Halaman berikutnya</Link>}</nav>
  </div>;
}
