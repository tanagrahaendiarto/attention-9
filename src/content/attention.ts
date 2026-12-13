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
  guidePage: number | null;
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
    salesEnd: PendingText;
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

const submissionDeadline = "18 Desember 2026";
const submissionFormUrl = "https://forms.gle/Hb7XKNmTve9KYnbr9";

export const attention: AttentionContent = {
  name: "Attention 9.0",
  organizer: "IKAMASI IPB",
  theme: "Semai Karsa",
  tagline: "Mekarkeun Jiwa Ngasah Karya",
  about:
    "ATTENTION 9.0 (Agriculture Tell n' Action) merupakan program kerja Kabinet IKAMASI di bawah naungan Departemen Pengembangan Sumber Daya Manusia berupa kegiatan Canvassing/Explore IPB. Kegiatan ini dirancang untuk memperkenalkan IPB University dan memberikan wawasan mengenai dunia perguruan tinggi kepada siswa/i SMA/SMK/MA di wilayah Kota dan Kabupaten Sukabumi.",
  event: {
    date: "16 Januari 2027",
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
        schedule: submissionDeadline,
        status: null,
      },
      {
        name: "Malam Puncak Attention 9.0",
        description: "Panggung perayaan karya dan penutup rangkaian Attention.",
        schedule: "16 Januari 2027",
        status: null,
      },
    ],
  },
  ticket: {
    url: "https://floevent.id/tanangodinkk/attention-90/tickets",
    salesEnd: "16 Januari 2027",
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
    {
      name: "Esai",
      color: "pink",
      deadline: submissionDeadline,
      contact: "Siti Humairoh (0858-6351-8482)",
      guidePage: 11,
      formUrl: submissionFormUrl,
    },
    {
      name: "Poster",
      color: "cyan",
      deadline: submissionDeadline,
      contact: "Ade Risma (0878-8371-7708)",
      guidePage: 37,
      formUrl: submissionFormUrl,
    },
    {
      name: "Video Kreatif",
      color: "green",
      deadline: submissionDeadline,
      contact: "Tiara Ramadani (0815-2351-051)",
      guidePage: 42,
      formUrl: submissionFormUrl,
    },
    {
      name: "Solo Vokal",
      color: "yellow",
      deadline: submissionDeadline,
      contact: "Virgi Hyundari (0838-9723-8809)",
      guidePage: 21,
      formUrl: submissionFormUrl,
    },
    {
      name: "Band",
      color: "purple",
      deadline: submissionDeadline,
      contact: "Fazri Havid Iskandar (0858-7101-0270)",
      guidePage: 28,
      formUrl: submissionFormUrl,
    },
  ],
};
