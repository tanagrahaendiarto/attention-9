"use server";

import { revalidatePath } from "next/cache";
import { recordPaymentProof } from "@/lib/db/orders";

export type ProofState = {
  status: "idle" | "error" | "success";
  message?: string;
};

export type ProofMetadata = {
  orderNumber: string;
  token: string;
  storagePath: string;
};

const PROOF_LEAF =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function fail(message: string): ProofState {
  return { status: "error", message };
}

export async function uploadPaymentProof(
  _prev: ProofState,
  metadata: ProofMetadata,
): Promise<ProofState> {
  if (process.env.ATTENTION_ORDERS_ENABLED !== "true") {
    return fail("Unggah bukti pembayaran belum tersedia.");
  }
  // Tipe hanya jaminan compile-time. Request bisa membawa bentuk apa pun.
  if (!metadata || typeof metadata !== "object") {
    return fail("Data bukti pembayaran tidak lengkap.");
  }

  const orderNumber =
    typeof metadata.orderNumber === "string"
      ? metadata.orderNumber.toUpperCase()
      : "";
  const token = typeof metadata.token === "string" ? metadata.token : "";
  const storagePath =
    typeof metadata.storagePath === "string" ? metadata.storagePath : "";
  if (!/^ORD-[0-9]{8}-[0-9]{4}$/.test(orderNumber) || !/^[0-9a-f]{32}$/.test(token)) {
    return fail("Sesi pesanan tidak valid. Buka ulang dari halaman pesanan.");
  }

  const prefix = `${orderNumber}/${token}/`;
  const leaf = storagePath.startsWith(prefix)
    ? storagePath.slice(prefix.length)
    : "";
  if (!PROOF_LEAF.test(leaf)) {
    return fail("Path bukti tidak valid. Coba unggah ulang.");
  }

  const result = await recordPaymentProof({
    orderNumber,
    token,
    storagePath,
  });
  if (!result.ok) {
    return fail(result.error);
  }

  revalidatePath(`/store/orders/${orderNumber}`);

  return {
    status: "success",
    message: "Bukti pembayaran terkirim. Panitia akan memverifikasi maksimal 1×24 jam.",
  };
}
