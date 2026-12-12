import type { Order, OrderStatus, PaymentStatus } from "@/types";

/** Nada warna untuk badge status — dipetakan ke kelas CSS di UI Attention. */
export type BadgeTone = "warning" | "accent" | "success" | "danger" | "primary";

export function isPaymentOpen(order: Pick<Order, "orderStatus" | "paymentStatus" | "paymentDueAt">) {
  return order.orderStatus === "PENDING" &&
    (order.paymentStatus === "UNPAID" || order.paymentStatus === "REJECTED") &&
    Date.parse(order.paymentDueAt) > Date.now();
}

/*
  Label + warna status. Satu sumber kebenaran: badge, timeline, dan
  dashboard admin memakai peta yang sama, jadi tidak ada teks
  status yang berbeda antar halaman.
 */

export const paymentStatusMeta: Record<
  PaymentStatus,
  { label: string; tone: BadgeTone; hint: string }
> = {
  UNPAID: {
    label: "Belum dibayar",
    tone: "warning",
    hint: "Selesaikan pembayaran lewat rekening/QRIS panitia, lalu unggah buktinya.",
  },
  WAITING_VERIFICATION: {
    label: "Menunggu verifikasi",
    tone: "accent",
    hint: "Bukti sudah diterima. Panitia memeriksa maksimal 1×24 jam.",
  },
  PAID: {
    label: "Lunas",
    tone: "success",
    hint: "Pembayaran sudah diverifikasi panitia.",
  },
  REJECTED: {
    label: "Ditolak",
    tone: "danger",
    hint: "Bukti pembayaran tidak sesuai. Unggah ulang bukti yang benar.",
  },
};

export const orderStatusMeta: Record<
  OrderStatus,
  { label: string; tone: BadgeTone }
> = {
  PENDING: { label: "Menunggu pembayaran", tone: "warning" },
  CONFIRMED: { label: "Dikonfirmasi", tone: "primary" },
  PROCESSING: { label: "Diproses", tone: "primary" },
  COMPLETED: { label: "Selesai", tone: "success" },
  CANCELLED: { label: "Dibatalkan", tone: "danger" },
  EXPIRED: { label: "Kedaluwarsa", tone: "danger" },
};

/** Urutan progres pesanan untuk timeline (CANCELLED tidak termasuk). */
export const orderProgress: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "COMPLETED",
];
