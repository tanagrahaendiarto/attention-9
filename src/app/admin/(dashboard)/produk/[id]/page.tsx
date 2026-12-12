import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { getAdminProduct } from "@/lib/db/admin";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Ubah produk" };
export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const client = await createClient();
  const [product, categoryResult] = await Promise.all([getAdminProduct(id), client.from("categories").select("id,name,slug,is_active").order("name")]);
  if (!product) notFound();
  if (categoryResult.error) return <p role="alert">Kategori tidak dapat dimuat. Muat ulang halaman.</p>;
  const categories = (categoryResult.data ?? []).filter((category) => category.is_active || category.id === product.categoryId);
  return <div><h1>Ubah produk</h1><div className="merch-panel"><ProductForm product={product} categories={categories} /></div></div>;
}
