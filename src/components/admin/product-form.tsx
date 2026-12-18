"use client";
import { useActionState, useRef } from "react";
import Link from "next/link";
import { adminSaveProductAction, type ProductFormState } from "@/actions/admin";
import { productImageUrl } from "@/lib/product-images";
import type { AdminProductRow } from "@/lib/db/admin";
import type { Category } from "@/types";

export function ProductForm({ product, categories }: { product?: AdminProductRow; categories: Category[] }) {
  const [state, action, pending] = useActionState(adminSaveProductAction, { status: "idle" } as ProductFormState);
  const createId = useRef(crypto.randomUUID());
  return <form action={action} className="form-stack"><input type="hidden" name="id" value={product?.id ?? createId.current} />
    {!product && <input type="hidden" name="create" value="1" />}
    {state.message && <p role={state.status === "error" ? "alert" : "status"} className="notice">{state.message}</p>}
    <label>Nama produk<input name="name" required minLength={2} maxLength={120} defaultValue={product?.name} /></label>
    <label>Kategori<select name="categoryId" defaultValue={product?.categoryId ?? ""} required><option value="" disabled>Pilih kategori</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
    <label>Harga (Rp)<input name="price" type="number" min="0" max="2147483647" required defaultValue={product?.price} /></label>
    <label>Stok<input name="stock" type="number" min="0" max="100000" required defaultValue={product?.stock} /></label>
    <label>Deskripsi<textarea name="description" maxLength={2000} defaultValue={product?.description} /></label>
    <label>Foto produk<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required={!product} /><small>JPEG, PNG, atau WebP. Maksimal 5 MB.</small></label>
    {(state.imageUrl || product) && <figure>{/* eslint-disable-next-line @next/next/no-img-element */}<img className="admin-preview" src={state.imageUrl ?? productImageUrl(product!.imageUrl)} alt="Foto produk" /></figure>}
    <button className="merch-button" disabled={pending}>{pending ? "Menyimpan…" : product ? "Simpan perubahan" : "Tambah produk"}</button><Link href="/admin/produk">Kembali ke produk</Link>
  </form>;
}
