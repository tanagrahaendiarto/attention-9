import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import flame from "@assets/03-api-kuning.png";
import mascot from "@assets/02-maskot-pose-hi.png";
import { ExternalAction } from "@/components/external-action";
import { Icon } from "@/components/icon";
import { SiteHeader } from "@/components/site-chrome";
import { attention, confirmationPending } from "@/content/attention";

export const metadata: Metadata = {
  title: "Kumpulkan Karya",
  description: "Cek juknis, tenggat, dan formulir pengumpulan karya Attention 9.0 sesuai kategori lomba.",
};

const steps = ["Pilih kategori lomba", "Baca juknis dan tenggat", "Buka formulir kategori"];

export default function SubmissionPage() {
  return (
    <>
      <SiteHeader />
      <main id="konten" tabIndex={-1}>
        <section className="submission-intro" aria-labelledby="submission-title">
          <div className="shell submission-shell">
            <Link className="text-link return-link" href="/">
              <Icon name="back" /> Kembali ke Beranda
            </Link>
            <div className="submission-heading">
              <div>
                <p className="closed-label">Pendaftaran lomba sudah ditutup</p>
                <h1 id="submission-title">Kumpulkan Karya Attention 9.0</h1>
                <p>Halaman ini khusus peserta yang sudah terdaftar. Ikuti langkah berikut sebelum mengirim karya.</p>
              </div>
              <div className="submission-portrait" aria-hidden="true"><Image className="submission-mascot" src={mascot} alt="" sizes="(max-width: 599px) 100px, 210px" /><Image className="submission-flame" src={flame} alt="" sizes="(max-width: 599px) 46px, 80px" /></div>
            </div>
            <ol className="steps" aria-label="Langkah pengumpulan">
              {steps.map((step, index) => (
                <li key={step}><span aria-hidden="true">{index + 1}</span>{step}</li>
              ))}
            </ol>
          </div>
        </section>

        <section className="shell section categories-section" aria-labelledby="categories-title">
          <h2 id="categories-title">Kategori Lomba</h2>
          <div className="category-grid">
            {attention.competitions.map((competition, index) => {
              const guide = competition.guidePage
                ? `/guidebook-karsa-fest-2026.pdf#page=${competition.guidePage}`
                : null;

              return (
                <article className="category-card" data-color={competition.color} key={competition.name}>
                  <span className="category-number" aria-hidden="true">0{index + 1} / 05</span>
                  <h3>{competition.name}</h3>
                  <dl>
                    <div><dt>Tenggat</dt><dd>{competition.deadline ?? confirmationPending}</dd></div>
                    <div><dt>Kontak PJ</dt><dd>{competition.contact ?? confirmationPending}</dd></div>
                  </dl>
                  {guide ? (
                    <a className="guide-link" href={guide}>
                      <Icon name="book" /> Baca juknis {competition.name} <Icon name="external" />
                    </a>
                  ) : (
                    <p className="guide-link"><Icon name="book" /> Juknis menyusul</p>
                  )}
                  <ExternalAction
                    kind="submission"
                    label="Kumpulkan Karya"
                    unavailable="Form belum tersedia"
                    url={competition.formUrl}
                    context={competition.name}
                  />
                </article>
              );
            })}
          </div>
        </section>
      </main>
    </>
  );
}
