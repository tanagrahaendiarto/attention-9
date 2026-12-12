import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderActions } from "@/components/admin/actions";
import { getAdminOrder, getAdminProofUrl } from "@/lib/db/admin";
import { orderStatusMeta, paymentStatusMeta } from "@/lib/status";
import { formatDateTime, formatRupiah } from "@/lib/utils";

export const metadata = { title: "Detail pesanan" };
export default async function AdminOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getAdminOrder(id);
  if (!order) notFound();
  const urls = await Promise.all(order.proofs.map((proof) => getAdminProofUrl(proof.storagePath)));
  const pending = order.proofs.findIndex((proof) => proof.status === "PENDING");
  const digits = order.customerPhone.replace(/\D/g, "");
  const phone = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  return <div><Link href="/admin/orders">Semua pesanan</Link><h1>{order.orderNumber}</h1><p>{paymentStatusMeta[order.paymentStatus].label} · {orderStatusMeta[order.orderStatus].label}</p><div className="admin-two"><section className="merch-panel"><h2>Pelanggan</h2><p>{order.customerName}</p><p><a href={`https://wa.me/${phone}`} target="_blank" rel="noreferrer">{order.customerPhone}</a></p><p>{order.deliveryMethod === "pickup" ? "Ambil di lokasi" : "Dikirim"} {order.customerAddress}</p>{order.customerNote && <p>Catatan: {order.customerNote}</p>}</section><section className="merch-panel"><h2>Pembayaran</h2><p>Total: {formatRupiah(order.total)}</p><p>Batas: {formatDateTime(order.paymentDueAt)}</p>{order.adminNote && <p>Catatan admin: {order.adminNote}</p>}</section></div>
    <section className="merch-panel"><h2>Rincian produk</h2><ul>{order.items.map((item) => <li key={item.id}>{item.productName} × {item.quantity} — {formatRupiah(item.subtotal)}</li>)}</ul></section>
    <section className="merch-panel"><h2>Riwayat bukti pembayaran</h2>{order.proofs.length ? <ul className="admin-list">{order.proofs.map((proof, index) => <li key={proof.id}><p>{proof.status} · {formatDateTime(proof.createdAt)}</p>{proof.rejectionReason && <p>Alasan: {proof.rejectionReason}</p>}{urls[index] ? <a href={urls[index]!} target="_blank" rel="noreferrer">{/* eslint-disable-next-line @next/next/no-img-element */}<img className="admin-preview" src={urls[index]!} alt={`Bukti pembayaran ${index + 1}`} referrerPolicy="no-referrer" /></a> : <p>Bukti belum tersedia. Muat ulang untuk mencoba lagi.</p>}</li>)}</ul> : <p>Pelanggan belum mengunggah bukti.</p>}</section>
    <OrderActions order={order} proofId={order.proofs[pending]?.id} proofAvailable={Boolean(urls[pending])} />
  </div>;
}
