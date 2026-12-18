import { attention } from "@/content/attention";

/*
  Konfigurasi konten toko Attention 9.0. Semua teks yang mungkin diganti
  panitia hidup di sini supaya tidak tersebar di komponen.
  Pengaturan pembayaran resmi (QRIS/merchant) ditambahkan panitia.
 */
export const siteConfig = {
  name: "Attention 9.0",
  shortName: "Attention",
  tagline: "Merch resmi Attention 9.0",

  event: {
    title: "Attention 9.0 — Semai Karsa",
    period: "Tahunan IKAMASI IPB",
    location: attention.event.location,
    description:
      "Seluruh hasil penjualan merchandise digunakan untuk operasional dan program kreatif Attention 9.0.",
    fundraisingTarget: null,
  },

  payment: {
    qrisImageUrl: null,
    instructions: [
      "Lakukan pembayaran sesuai total pesanan melalui rekening/QRIS panitia.",
      "Simpan struk atau tangkapan layar bukti pembayaran.",
      "Unggah bukti pembayaran di halaman pesanan agar panitia dapat memverifikasi.",
      "Verifikasi manual maksimal 1×24 jam pada hari kerja.",
    ],
  },

  delivery: {
    pickup: {
      label: "Ambil di loket acara",
      description: "Loket panitia Attention 9.0. Jadwal dan lokasi diumumkan panitia.",
      fee: 0,
    },
    delivery: {
      label: "Diantar",
      description: "Diantar panitia sesuai koordinasi saat checkout.",
      fee: 0,
    },
  },

  faq: [
    {
      question: "Apakah harus punya akun untuk memesan?",
      answer:
        "Tidak. Cukup isi nama dan nomor WhatsApp saat checkout. Nomor pesanan dan tautan status akan muncul setelah pesanan dibuat.",
    },
    {
      question: "Bagaimana cara membayar?",
      answer:
        "Pembayaran dilakukan ke rekening/QRIS panitia, lalu unggah bukti pembayaran di halaman pesanan. Verifikasi manual oleh panitia.",
    },
    {
      question: "Berapa lama verifikasi pembayaran?",
      answer:
        "Panitia memeriksa bukti pembayaran maksimal 1×24 jam pada hari kerja. Status akan berubah menjadi Lunas setelah diverifikasi.",
    },
    {
      question: "Bisakah pesanan dibatalkan?",
      answer:
        "Bisa, selama pesanan belum diproses. Hubungi panitia lewat WhatsApp dengan menyertakan nomor pesanan.",
    },
  ],
} as const;

/** Nomor WhatsApp admin dari environment (bukan di-hardcode di UI). */
export function getAdminWhatsApp() {
  const fromEnv = process.env.ADMIN_WHATSAPP_NUMBER?.replace(/\D/g, "");
  return fromEnv && fromEnv.length >= 9 ? fromEnv : null;
}

/** URL tiket resmi dipakai bersama beranda, toko, dan footer. */
export function getTicketUrl() {
  return attention.ticket.url;
}
