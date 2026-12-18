"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/cart/cart-provider";
import { formatRupiah } from "@/lib/utils";
import type { ProductWithCategory } from "@/types";

export function BuyBox({ product }: { product: ProductWithCategory }) {
  const { add, items } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(0);
  const remaining = Math.max(0, Math.min(99, product.stock) - (items.find((item) => item.productId === product.id)?.quantity ?? 0));
  const selected = Math.min(quantity, Math.max(remaining, 1));
  return <div className="buy-box">
    <label>Jumlah <input type="number" min="1" max={Math.max(remaining, 1)} value={selected} disabled={!remaining} onChange={(event) => setQuantity(Math.max(1, Math.min(remaining, Number(event.target.value) || 1)))} /></label>
    <p>Subtotal: {formatRupiah(selected * product.price)}</p>
    <button type="button" className="merch-button" disabled={!remaining} onClick={() => setAdded(add(product, selected))}>{product.stock <= 0 ? "Habis" : !remaining ? "Batas keranjang tercapai" : "Tambah ke keranjang"}</button>
    <Link href="/store/cart">Lihat keranjang</Link>
    <p aria-live="polite">{added > 0 ? `${added} produk ditambahkan ke keranjang.` : ""}</p>
  </div>;
}
