"use client";
import { useActionState } from "react";
import { trackOrder, type TrackState } from "@/actions/track";

export function TrackForm() {
  const [state, action, pending] = useActionState(trackOrder, { status: "idle" } as TrackState);
  return <form action={action} className="form-stack">
    {state.message && <p role="alert" className="notice">{state.message}</p>}
    <label>Nomor pesanan<input name="orderNumber" placeholder="ORD-20261120-0001" autoCapitalize="characters" autoComplete="off" required defaultValue={state.values?.orderNumber} />{state.fieldErrors?.orderNumber && <span role="alert">{state.fieldErrors.orderNumber}</span>}</label>
    <label>Token pesanan<input name="token" autoComplete="off" required defaultValue={state.values?.token} />{state.fieldErrors?.token && <span role="alert">{state.fieldErrors.token}</span>}<small>Salin bagian setelah token= pada tautan pesanan.</small></label>
    <button className="merch-button" disabled={pending}>{pending ? "Mencari…" : "Cek status pesanan"}</button>
  </form>;
}
