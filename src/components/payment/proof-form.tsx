"use client";
import { startTransition, useActionState, useState, type FormEvent } from "react";
import { uploadPaymentProof, type ProofState } from "@/actions/payment";
import { createClient } from "@/lib/supabase/browser";

export function ProofForm({ orderNumber, token, enabled }: { orderNumber: string; token: string; enabled: boolean }) {
  const [state, action, pending] = useActionState(uploadPaymentProof, { status: "idle" } as ProofState);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!enabled) return;
    setError("");
    const field = event.currentTarget.elements.namedItem("proof");
    const file = field instanceof HTMLInputElement ? field.files?.[0] : undefined;
    if (file && !["image/jpeg", "image/png", "image/webp"].includes(file.type)) { setError("Format harus JPG, PNG, atau WebP."); return; }
    if (file && (!file.size || file.size > 5 * 1024 * 1024)) { setError("Pilih file yang tidak kosong dan maksimal 5 MB."); return; }
    setUploading(true);
    try {
      const client = createClient();
      const { data: storagePath, error: pathError } = await client.rpc("get_payment_upload_path", { p_order_number: orderNumber, p_access_token: token });
      if (pathError || !storagePath) { setError("Pengunggah bukti sedang bermasalah. Coba lagi."); return; }
      const bucket = client.storage.from("payment-proofs");
      const { data: exists } = await bucket.exists(storagePath);
      if (!exists && !file) { setError("Pilih file bukti pembayaran terlebih dahulu."); return; }
      if (!exists && file) await bucket.upload(storagePath, file, { contentType: file.type, upsert: false });
      startTransition(() => action({ orderNumber, token, storagePath }));
    } catch { setError("Pengunggah bukti sedang bermasalah. Coba lagi."); }
    finally { setUploading(false); }
  }
  if (state.status === "success") return <p role="status">Bukti pembayaran diterima. Panitia akan memeriksanya.</p>;
  return <form onSubmit={submit} className="form-stack">{(error || state.message) && <p role="alert" className="notice">{error || state.message}</p>}{!enabled && <p role="status">Unggah bukti belum tersedia.</p>}<label>Bukti pembayaran<input name="proof" type="file" accept="image/jpeg,image/png,image/webp" disabled={!enabled} /><small>JPG, PNG, atau WebP. Maksimal 5 MB. Jika file sudah tersimpan, kirim ulang untuk mencatatnya.</small></label><button className="merch-button" disabled={!enabled || pending || uploading}>{pending || uploading ? "Mengunggah…" : "Kirim bukti"}</button></form>;
}
