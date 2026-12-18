import Link from "next/link";
import { ProductActions } from "@/components/admin/actions";
import { listAdminProducts, type AdminStockFilter } from "@/lib/db/admin";
import { productImageUrl } from "@/lib/product-images";
import { formatRupiah } from "@/lib/utils";

export const metadata = { title: "Produk" };
export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ stok?: string; cari?: string }> }) {
  const params = await searchParams;
  const stock: AdminStockFilter = params.stok === "menipis" || params.stok === "habis" ? params.stok : "semua";
  const search = typeof params.cari === "string" ? params.cari.trim() : "";
  const products = await listAdminProducts({ stock, search });
  return <div><h1>Produk</h1><p>Kelola produk, kategori, harga, dan stok merchandise.</p><Link className="merch-button" href="/admin/produk/baru">Tambah produk</Link><form className="merch-filters"><label>Stok<select name="stok" defaultValue={stock}><option value="semua">Semua</option><option value="menipis">Stok menipis</option><option value="habis">Habis</option></select></label><label>Cari<input name="cari" defaultValue={search} /></label><button className="merch-button">Terapkan</button></form>{products.length ? <ul className="admin-list">{products.map((product) => <li key={product.id}><div className="admin-product">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={productImageUrl(product.imageUrl)} alt="" /><div><Link href={`/admin/produk/${product.id}`}>{product.name}</Link><p>{product.categoryName} · {formatRupiah(product.price)} · Stok {product.stock}{!product.isActive && " · Nonaktif"}</p><ProductActions id={product.id} active={product.isActive} /></div></div></li>)}</ul> : <div className="merch-empty">Tidak ada produk. Tambahkan produk atau ubah filter.</div>}</div>;
}
