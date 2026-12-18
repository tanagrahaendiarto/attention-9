import Link from "next/link";
import { LogoutButton } from "@/components/admin/actions";
import { requireAdmin } from "@/lib/auth";

export const metadata = { title: { default: "Dashboard", template: "%s — Attention 9.0 Admin" }, robots: { index: false, follow: false } };
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return <div className="admin-workspace"><header className="admin-header"><Link className="admin-brand" href="/admin">Attention 9.0 <small>Ruang panitia</small></Link><nav aria-label="Navigasi admin"><Link href="/admin">Ringkasan</Link><Link href="/admin/orders">Pesanan</Link><Link href="/admin/produk">Produk</Link><Link href="/admin/kategori">Kategori</Link><Link href="/store">Lihat toko</Link></nav><span className="admin-user">{admin.name}</span><LogoutButton /></header><main id="konten" className="merch-section admin-main">{children}</main></div>;
}
