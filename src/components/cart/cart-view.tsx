"use client";
import Link from "next/link";
import { useCart } from "@/components/cart/cart-provider";
import { productImageUrl } from "@/lib/product-images";
import { formatRupiah } from "@/lib/utils";

export function CartView() {
  const { items, hydrated, subtotal, setQuantity, remove, clear } = useCart();
  if (!hydrated) return <p role="status">Memuat keranjang…</p>;
  if (!items.length) return <div className="merch-empty"><h2>Keranjang masih kosong</h2><p>Pilih produk dari katalog untuk mulai memesan.</p><Link href="/store">Lihat produk</Link></div>;
  return <div className="cart-page-grid"><ul className="cart-items">{items.map((item) => <li key={item.productId}>
    <Link href={`/store/product/${item.slug}`}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={productImageUrl(item.imageUrl)} alt="" /></Link>
    <div><h2><Link href={`/store/product/${item.slug}`}>{item.name}</Link></h2><p>{formatRupiah(item.price)} / item</p><label>Jumlah <input type="number" min="1" max={Math.min(item.stock, 99)} value={item.quantity} onChange={(event) => { const value = Number(event.target.value); if (Number.isInteger(value) && value > 0) setQuantity(item.productId, value); }} /></label><button type="button" onClick={() => remove(item.productId)}>Hapus {item.name}</button></div>
    <strong>{formatRupiah(item.price * item.quantity)}</strong></li>)}</ul><aside className="merch-panel"><h2>Ringkasan pesanan</h2><p>Total {formatRupiah(subtotal)}</p><p>Harga dan stok diperiksa lagi saat pesanan dibuat.</p><Link className="merch-button" href="/store/checkout">Lanjut ke checkout</Link><button type="button" onClick={clear}>Kosongkan keranjang</button></aside></div>;
}
