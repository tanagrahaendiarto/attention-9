type PendingText = string | null;

type EventStage = {
  name: string;
  description: string;
  schedule: PendingText;
  status: PendingText;
};

type Competition = {
  name: string;
  color: "pink" | "cyan" | "green" | "yellow" | "purple";
  deadline: PendingText;
  contact: PendingText;
  guideUrl: string | null;
  formUrl: string | null;
};

type AttentionContent = {
  name: string;
  organizer: string;
  theme: string;
  tagline: string;
  about: string;
  event: {
    date: PendingText;
    time: PendingText;
    location: PendingText;
    stages: EventStage[];
  };
  ticket: {
    url: string | null;
    price: PendingText;
    quota: PendingText;
    benefits: PendingText;
  };
  contact: {
    official: PendingText;
    instagram: { handle: string; url: string };
  };
  competitions: Competition[];
};

export const confirmationPending = "Menunggu konfirmasi panitia";

export const attention: AttentionContent = {
  name: "Attention 9.0",
  organizer: "IKAMASI IPB",
  theme: "Semai Karsa",
  tagline: "Mekarkeun Jiwa, Ngasah Karya",
  about:
    "Attention 9.0 adalah acara tahunan IKAMASI IPB yang mempertemukan budaya dan kreativitas. Lewat Semai Karsa, kami mengajakmu bertumbuh, berkarya, dan merayakan hasilnya bersama.",
  event: {
    date: null,
    time: null,
    location: null,
    stages: [
      {
        name: "Roadshow & Pendaftaran",
        description: "Perkenalan Attention dan kategori lomba.",
        schedule: null,
        status: null,
      },
      {
        name: "Pengumpulan Karya",
        description: "Peserta terdaftar mengikuti juknis dan mengumpulkan karya sesuai kategori.",
        schedule: null,
        status: null,
      },
      {
        name: "Malam Puncak Attention 9.0",
        description: "Panggung perayaan karya dan penutup rangkaian Attention.",
        schedule: null,
        status: null,
      },
    ],
  },
  ticket: {
    // Gunakan URL halaman tiket Attention 9.0 di Floevent.
    url: null,
    price: null,
    quota: null,
    benefits: null,
  },
  contact: {
    official: null,
    instagram: {
      handle: "@attention_ikamasi",
      url: "https://www.instagram.com/attention_ikamasi/",
    },
  },
  competitions: [
    { name: "Esai", color: "pink", deadline: null, contact: null, guideUrl: null, formUrl: null },
    { name: "Poster", color: "cyan", deadline: null, contact: null, guideUrl: null, formUrl: null },
    { name: "Video Kreatif", color: "green", deadline: null, contact: null, guideUrl: null, formUrl: null },
    { name: "Solo Vokal", color: "yellow", deadline: null, contact: null, guideUrl: null, formUrl: null },
    { name: "Band", color: "purple", deadline: null, contact: null, guideUrl: null, formUrl: null },
  ],
};
