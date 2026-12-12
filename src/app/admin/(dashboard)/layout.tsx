import Link from "next/link";
import { LogoutButton } from "@/components/admin/actions";
import { requireAdmin } from "@/lib/auth";

export const metadata = { title: { default: "Dashboard", template: "%s — Attention 9.0 Admin" }, robots: { index: false, follow: false } };
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return <><header className="admin-header shell"><Link href="/admin">Attention 9.0 · Panitia</Link><nav aria-label="Navigasi admin"><Link href="/admin/orders">Pesanan</Link><Link href="/admin/produk">Produk</Link><Link href="/admin/kategori">Kategori</Link><Link href="/store">Lihat toko</Link></nav><span>{admin.name}</span><LogoutButton /></header><main id="konten" className="shell merch-section">{children}</main></>;
}
