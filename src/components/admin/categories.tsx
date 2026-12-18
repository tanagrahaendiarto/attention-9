"use client";
import { useActionState } from "react";
import { adminDeleteCategoryAction, adminSaveCategoryAction, type AdminActionState } from "@/actions/admin";

type Category = { id: string; name: string; slug: string; is_active: boolean };
const initial: AdminActionState = { status: "idle" };

function CategoryForm({ category }: { category?: Category }) {
  const [state, action, pending] = useActionState(adminSaveCategoryAction, initial);
  return <form action={action} className="form-stack">
    {category && <input type="hidden" name="id" value={category.id} />}
    <label>Nama kategori<input name="name" required minLength={2} maxLength={40} defaultValue={category?.name} /></label>
    <label>Slug<input name="slug" required maxLength={80} pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={category?.slug} /><small>Huruf kecil, angka, dan tanda hubung.</small></label>
    <label>Status<select name="active" defaultValue={category?.is_active === false ? "0" : "1"}><option value="1">Aktif</option><option value="0">Nonaktif</option></select></label>
    <button className="merch-button" disabled={pending}>{pending ? "Menyimpan…" : category ? "Simpan kategori" : "Tambah kategori"}</button>
    {state.message && <p role={state.status === "error" ? "alert" : "status"}>{state.message}</p>}
  </form>;
}
function DeleteCategory({ id }: { id: string }) {
  const [state, action, pending] = useActionState(adminDeleteCategoryAction, initial);
  return <form action={action} onSubmit={(event) => { if (!window.confirm("Hapus kategori ini? Produk yang terkait akan mencegah penghapusan.")) event.preventDefault(); }}><input type="hidden" name="id" value={id} /><button className="merch-button" disabled={pending}>{pending ? "Menghapus…" : "Hapus kategori"}</button>{state.message && <p role={state.status === "error" ? "alert" : "status"}>{state.message}</p>}</form>;
}
export function Categories({ categories }: { categories: Category[] }) {
  return <><section className="merch-panel"><h2>Tambah kategori</h2><CategoryForm /></section><section className="merch-panel"><h2>Kategori tersedia</h2>{categories.length ? <ul className="admin-list">{categories.map((category) => <li key={category.id}><details><summary>{category.name} — {category.is_active ? "Aktif" : "Nonaktif"}</summary><CategoryForm category={category} /><DeleteCategory id={category.id} /></details></li>)}</ul> : <p>Belum ada kategori.</p>}</section></>;
}
