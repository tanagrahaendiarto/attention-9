import { ProductForm } from "@/components/admin/product-form";
import { listCategories } from "@/lib/db/catalog";

export const metadata = { title: "Tambah produk" };
export default async function NewProductPage() {
  const categories = await listCategories();
  return <div><h1>Tambah produk</h1><p>Produk baru tampil di katalog setelah disimpan.</p><div className="merch-panel"><ProductForm categories={categories} /></div></div>;
}
