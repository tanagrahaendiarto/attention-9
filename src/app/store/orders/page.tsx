import Link from "next/link";
import { TrackForm } from "@/components/order/track-form";
import { supabasePublishableKey, supabaseUrl } from "@/lib/supabase/env";
export const metadata = { title: "Lacak pesanan", robots: { index: false, follow: false } };
export default function OrdersPage() {
  return <div className="shell merch-section"><h1>Lacak pesanan</h1><p>Masukkan nomor pesanan dan token dari tautan setelah checkout.</p>{(!supabaseUrl || !supabasePublishableKey) && <p role="status">Layanan pelacakan belum dikonfigurasi.</p>}<div className="merch-panel narrow-panel"><TrackForm /></div><p><Link href="/store">Kembali ke toko</Link></p></div>;
}
