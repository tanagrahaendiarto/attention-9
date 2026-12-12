import { Categories } from "@/components/admin/categories";
import { createClient } from "@/lib/supabase/server";
export const metadata = { title: "Kategori" };
export default async function CategoriesPage() {
  const client = await createClient();
  const { data, error } = await client.from("categories").select("id,name,slug,is_active").order("name");
  return <div><h1>Kategori</h1><p>Kategori aktif digunakan untuk produk yang dijual. Nonaktifkan produk sebelum menonaktifkan kategorinya.</p>{error ? <p role="alert">Kategori tidak dapat dimuat. Coba muat ulang halaman.</p> : <Categories categories={data ?? []} />}</div>;
}
