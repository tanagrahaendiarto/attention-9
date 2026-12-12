"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { submitCheckout, type CheckoutState } from "@/actions/checkout";
import { useCart } from "@/components/cart/cart-provider";
import { siteConfig } from "@/lib/site";
import { formatRupiah } from "@/lib/utils";

const attemptKey = "attention-checkout-attempt-v1";
const signature = (items: { productId: string; quantity: number }[]) => items.map(({ productId, quantity }) => `${productId}:${quantity}`).sort().join(",");

export function CompleteCheckout({ orderItems }: { orderItems: { productId: string; quantity: number }[] }) {
  const { items, hydrated, clear } = useCart();
  useEffect(() => {
    if (!hydrated) return;
    try {
      const attempt = JSON.parse(sessionStorage.getItem(attemptKey) ?? "null");
      if (attempt?.cart === signature(orderItems) && attempt.cart === signature(items)) {
        clear();
        sessionStorage.removeItem(attemptKey);
      }
      const url = new URL(window.location.href);
      url.searchParams.delete("checkout");
      window.history.replaceState(null, "", url);
    } catch { /* Simpan kunci percobaan agar dapat dicoba kembali. */ }
  }, [items, hydrated, clear, orderItems]);
  return null;
}

export function CheckoutForm({ enabled }: { enabled: boolean }) {
  const { items, hydrated, subtotal } = useCart();
  const [state, action, pending] = useActionState(submitCheckout, { status: "idle" } as CheckoutState);
  const [delivery, setDelivery] = useState<"pickup" | "delivery">("pickup");
  const [sessionError, setSessionError] = useState(false);
  function submit(form: FormData) {
    try {
      const cart = signature(items);
      const previous = JSON.parse(sessionStorage.getItem(attemptKey) ?? "null");
      const key = previous?.cart === cart && typeof previous.key === "string" ? previous.key : crypto.randomUUID();
      sessionStorage.setItem(attemptKey, JSON.stringify({ cart, key }));
      form.set("idempotencyKey", key);
      setSessionError(false);
      action(form);
    } catch { setSessionError(true); }
  }
  if (!hydrated) return <p role="status">Memuat keranjang…</p>;
  if (!items.length) return <div className="merch-empty"><h2>Keranjang masih kosong</h2><p>Pilih produk dari katalog untuk mulai memesan.</p><Link href="/store">Lihat produk</Link></div>;
  const values = state.values;
  return <form action={submit} className="checkout-grid">
    <input type="hidden" name="items" value={JSON.stringify(items.map(({ productId, quantity }) => ({ productId, quantity })))} />
    <section className="merch-panel form-stack"><h2>Data pemesan</h2><p>Panitia akan menghubungi kamu lewat WhatsApp jika diperlukan.</p>
      {!enabled && <p role="status" className="notice">Pemesanan belum tersedia. Keranjang tetap tersimpan di perangkat ini.</p>}
      {(state.message || sessionError) && <p role="alert" className="notice">{sessionError ? "Penyimpanan sesi tidak tersedia. Aktifkan penyimpanan browser." : state.message}</p>}
      {state.issues?.map((issue) => <p key={issue.productId}>{issue.name}: tersisa {issue.available}, diminta {issue.requested}</p>)}
      <label>Nama lengkap<input name="customerName" autoComplete="name" required defaultValue={values?.customerName} aria-invalid={Boolean(state.fieldErrors?.customerName)} />{state.fieldErrors?.customerName && <span role="alert">{state.fieldErrors.customerName}</span>}</label>
      <label>Nomor WhatsApp<input name="customerPhone" type="tel" autoComplete="tel" required defaultValue={values?.customerPhone} aria-invalid={Boolean(state.fieldErrors?.customerPhone)} />{state.fieldErrors?.customerPhone && <span role="alert">{state.fieldErrors.customerPhone}</span>}</label>
      <fieldset><legend>Cara menerima pesanan</legend>{(["pickup", "delivery"] as const).map((option) => <label className="choice" key={option}><input type="radio" name="deliveryMethod" value={option} checked={delivery === option} onChange={() => setDelivery(option)} /> <span>{siteConfig.delivery[option].label}<small>{siteConfig.delivery[option].description}</small></span></label>)}</fieldset>
      {delivery === "delivery" && <label>Alamat pengiriman<textarea name="customerAddress" required defaultValue={values?.customerAddress} />{state.fieldErrors?.customerAddress && <span role="alert">{state.fieldErrors.customerAddress}</span>}</label>}
      <label>Catatan (opsional)<textarea name="customerNote" maxLength={500} defaultValue={values?.customerNote} />{state.fieldErrors?.customerNote && <span role="alert">{state.fieldErrors.customerNote}</span>}</label>
    </section>
    <aside className="merch-panel"><h2>Ringkasan pesanan</h2><ul>{items.map((item) => <li key={item.productId}>{item.name} × {item.quantity} — {formatRupiah(item.price * item.quantity)}</li>)}</ul><p>Total sementara: <strong>{formatRupiah(subtotal)}</strong></p><p>Harga dan stok diperiksa lagi saat pesanan dibuat.</p><button className="merch-button" type="submit" disabled={!enabled || pending}>{pending ? "Membuat pesanan…" : "Lanjut ke pembayaran"}</button></aside>
  </form>;
}
