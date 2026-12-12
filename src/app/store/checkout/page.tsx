import { CheckoutForm } from "@/components/checkout/checkout-form";
import { supabaseUrl } from "@/lib/supabase/env";
import { connection } from "next/server";
export const metadata = { title: "Checkout", robots: { index: false, follow: false } };
export default async function CheckoutPage() {
  await connection();
  const enabled = process.env.ATTENTION_ORDERS_ENABLED === "true" && Boolean(supabaseUrl && process.env.SUPABASE_SERVICE_ROLE_KEY);
  return <div className="shell merch-section"><h1>Selesaikan pesanan</h1><p>Isi data pemesan untuk melanjutkan.</p>{!enabled && <p role="status">Pemesanan belum tersedia. Panitia sedang menyiapkan layanan.</p>}<CheckoutForm enabled={enabled} /></div>;
}
