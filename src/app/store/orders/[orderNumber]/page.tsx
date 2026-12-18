import Link from "next/link";
import { notFound } from "next/navigation";
import { CompleteCheckout } from "@/components/checkout/checkout-form";
import { ProofForm } from "@/components/payment/proof-form";
import { getOrderForCustomer } from "@/lib/db/orders";
import { getAdminWhatsApp, siteConfig } from "@/lib/site";
import { isPaymentOpen, orderProgress, orderStatusMeta, paymentStatusMeta } from "@/lib/status";
import { formatDateTime, formatRupiah } from "@/lib/utils";
import { buildWhatsAppLink, buildWhatsAppMessage } from "@/lib/whatsapp";

export const metadata = { title: "Status pesanan", robots: { index: false, follow: false } };
export default async function OrderPage({ params, searchParams }: { params: Promise<{ orderNumber: string }>; searchParams: Promise<{ token?: string; checkout?: string }> }) {
  const { orderNumber } = await params;
  const { token, checkout } = await searchParams;
  let order: Awaited<ReturnType<typeof getOrderForCustomer>> = null;
  try { order = await getOrderForCustomer(orderNumber, typeof token === "string" ? token : ""); } catch { return <div className="shell merch-section"><h1>Layanan pesanan belum tersedia</h1><Link href="/store/orders">Kembali ke pelacakan</Link></div>; }
  if (!order) notFound();
  const canUpload = isPaymentOpen(order);
  const enabled = process.env.ATTENTION_ORDERS_ENABLED === "true";
  const phone = getAdminWhatsApp();
  return <div className="shell merch-section order-page">
    {checkout === "1" && <CompleteCheckout orderItems={order.items.map(({ productId, quantity }) => ({ productId, quantity }))} />}
    <Link href="/store/orders">Lacak pesanan lain</Link>
    <h1>Status pesanan</h1><p>{order.orderNumber} · {formatDateTime(order.createdAt)}</p>
    {checkout === "1" && <p className="notice" role="status">Pesanan berhasil dibuat.</p>}
    <p className="notice">Simpan nomor dan tautan pesanan ini. Jangan bagikan tautannya.</p>
    <section className="merch-panel"><h2>Progres pesanan</h2><p>{orderStatusMeta[order.orderStatus].label}</p>{orderProgress.includes(order.orderStatus) && <ol className="order-progress">{orderProgress.map((status) => <li key={status} aria-current={status === order.orderStatus ? "step" : undefined}>{orderStatusMeta[status].label}</li>)}</ol>}</section>
    <section className="merch-panel"><h2>Pembayaran</h2><p><strong>{paymentStatusMeta[order.paymentStatus].label}</strong> — {paymentStatusMeta[order.paymentStatus].hint}</p><p>Total: <strong>{formatRupiah(order.total)}</strong></p>{canUpload && <><p>Batas pembayaran: {formatDateTime(order.paymentDueAt)}</p><ol>{siteConfig.payment.instructions.map((item) => <li key={item}>{item}</li>)}</ol></>}{order.paymentStatus === "WAITING_VERIFICATION" && <p className="notice" role="status">Bukti pembayaran diterima. Panitia akan memeriksanya.</p>}{order.paymentStatus === "REJECTED" && order.adminNote && <p role="alert">Alasan penolakan: {order.adminNote}</p>}{order.paymentProofUploadedAt && <p>Bukti diunggah {formatDateTime(order.paymentProofUploadedAt)}</p>}{canUpload && <ProofForm orderNumber={order.orderNumber} token={order.accessToken} enabled={enabled} />}</section>
    <section className="merch-panel"><h2>Ringkasan pesanan</h2><ul>{order.items.map((item) => <li key={item.id}>{item.productName} × {item.quantity} — {formatRupiah(item.subtotal)}</li>)}</ul><p>Total: {formatRupiah(order.total)}</p><p>{order.customerName} · {order.customerPhone}</p><p>{siteConfig.delivery[order.deliveryMethod].label}{order.customerAddress && ` — ${order.customerAddress}`}</p>{order.customerNote && <p>Catatan: {order.customerNote}</p>}</section>
    <p>{phone ? <a href={buildWhatsAppLink(phone, buildWhatsAppMessage(order))} target="_blank" rel="noopener noreferrer">Hubungi panitia lewat WhatsApp</a> : "Kontak WhatsApp panitia belum tersedia."}</p>
  </div>;
}
