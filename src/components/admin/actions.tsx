"use client";

import { useActionState, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { adminAddStockAction, adminCancelOrderAction, adminExpireOrdersAction, adminSetOrderStatusAction, adminSetProductActiveAction, adminVerifyPaymentAction, type AdminActionState } from "@/actions/admin";
import { createClient } from "@/lib/supabase/browser";
import type { AdminOrderDetail } from "@/lib/db/admin";

const initial: AdminActionState = { status: "idle" };
function Result({ state }: { state: AdminActionState }) { return state.message ? <p role={state.status === "error" ? "alert" : "status"} className="notice">{state.message}</p> : null; }

export function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  return <button className="merch-button" disabled={pending} onClick={async () => { setPending(true); try { await createClient().auth.signOut(); router.replace("/admin/login"); router.refresh(); } finally { setPending(false); } }}>{pending ? "Keluar…" : "Keluar"}</button>;
}
export function ExpireButton() {
  const [state, action, pending] = useActionState(adminExpireOrdersAction, initial);
  return <form action={action}><button className="merch-button" disabled={pending}>{pending ? "Memproses…" : "Proses order kedaluwarsa"}</button><Result state={state} /></form>;
}
export function ProductActions({ id, active }: { id: string; active: boolean }) {
  const [toggleState, toggle, toggling] = useActionState(adminSetProductActiveAction, initial);
  const [stockState, stock, adding] = useActionState(adminAddStockAction, initial);
  const requestIdRef = useRef(crypto.randomUUID());
  if (stockState.status === "success") {
    requestIdRef.current = crypto.randomUUID();
  }
  return <div className="admin-actions"><form action={toggle}><input type="hidden" name="id" value={id} /><input type="hidden" name="active" value={active ? "0" : "1"} /><button className="merch-button" disabled={toggling}>{toggling ? "Menyimpan…" : active ? "Nonaktifkan" : "Aktifkan"}</button><Result state={toggleState} /></form><form action={stock}><input type="hidden" name="id" value={id} /><input type="hidden" name="request_id" value={requestIdRef.current} /><label>Tambah stok <input type="number" name="units" min="1" max="100000" required /></label><button className="merch-button" disabled={adding}>{adding ? "Menambah…" : "Tambah stok"}</button><Result state={stockState} /></form></div>;
}
export function OrderActions({ order, proofId, proofAvailable }: { order: AdminOrderDetail; proofId?: string; proofAvailable: boolean }) {
  const [verifyState, verify, verifying] = useActionState(adminVerifyPaymentAction, initial);
  const [statusState, advance, advancing] = useActionState(adminSetOrderStatusAction, initial);
  const [cancelState, cancel, cancelling] = useActionState(adminCancelOrderAction, initial);
  const canVerify = order.paymentStatus === "WAITING_VERIFICATION" && proofId;
  const canAdvance = order.paymentStatus === "PAID" && (order.orderStatus === "CONFIRMED" || order.orderStatus === "PROCESSING");
  const canCancel = (order.orderStatus === "PENDING" || order.orderStatus === "CONFIRMED") && order.stockRestoredAt === null;
  return <div>
    {canVerify && <section className="merch-panel"><h2>Verifikasi pembayaran</h2><p>Cocokkan bukti dengan mutasi merchant sebelum menerima pembayaran.</p><div className="admin-two">
      <form action={verify} className="form-stack"><input type="hidden" name="orderId" value={order.id} /><input type="hidden" name="proofId" value={proofId} /><input type="hidden" name="decision" value="approve" /><label>Referensi mutasi<input name="merchantReference" required minLength={3} maxLength={100} /></label><label>Nominal masuk (rupiah)<input name="merchantAmount" inputMode="numeric" required maxLength={10} /></label><label>Catatan (opsional)<textarea name="note" maxLength={500} /></label>{!proofAvailable && <p>File bukti belum tersedia untuk diperiksa.</p>}<button className="merch-button" disabled={verifying || !proofAvailable}>Terima pembayaran</button></form>
      <form action={verify} className="form-stack"><input type="hidden" name="orderId" value={order.id} /><input type="hidden" name="proofId" value={proofId} /><input type="hidden" name="decision" value="reject" /><label>Alasan penolakan<textarea name="note" required minLength={3} maxLength={500} /></label><button className="merch-button" disabled={verifying}>Tolak bukti</button></form></div><Result state={verifyState} /></section>}
    {canAdvance && <section className="merch-panel"><h2>Proses pesanan</h2><form action={advance}><input type="hidden" name="orderId" value={order.id} /><input type="hidden" name="status" value={order.orderStatus === "CONFIRMED" ? "PROCESSING" : "COMPLETED"} /><button className="merch-button" disabled={advancing}>{advancing ? "Memproses…" : order.orderStatus === "CONFIRMED" ? "Tandai sedang diproses" : "Tandai selesai"}</button><Result state={statusState} /></form></section>}
    {canCancel && <section className="merch-panel"><h2>Batalkan pesanan</h2><p>Stok dikembalikan satu kali. Refund diproses manual.</p><form action={cancel} className="form-stack"><input type="hidden" name="orderId" value={order.id} /><label>Alasan pembatalan<textarea name="reason" required minLength={3} maxLength={500} /></label>{order.paymentStatus === "PAID" && <label className="choice"><input type="checkbox" name="confirm_unshipped" required /> Barang belum diserahkan dan refund diproses terpisah.</label>}<button className="merch-button" disabled={cancelling}>Batalkan pesanan</button><Result state={cancelState} /></form></section>}
  </div>;
}
