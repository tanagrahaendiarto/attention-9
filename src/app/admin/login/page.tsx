import Link from "next/link";
import { supabasePublishableKey, supabaseUrl } from "@/lib/supabase/env";
import { AdminLogin } from "@/components/admin/login";

export const metadata = { title: "Masuk admin", robots: { index: false, follow: false } };
export default function LoginPage() {
  const configured = Boolean(supabaseUrl && supabasePublishableKey);
  return <main id="konten" className="shell merch-section"><div className="admin-login merch-panel"><h1>Masuk panitia</h1><p>Khusus panitia. Tidak ada pendaftaran publik.</p>{configured ? <AdminLogin /> : <p role="status">Layanan admin belum dikonfigurasi. Hubungi pengelola situs.</p>}<Link href="/store">Kembali ke toko</Link></div></main>;
}
