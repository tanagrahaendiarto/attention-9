"use client";

import Link from "next/link";
import { useCart } from "@/components/cart/cart-provider";
import { productImageUrl } from "@/lib/product-images";
import { formatRupiah } from "@/lib/utils";
import type { ProductWithCategory } from "@/types";

export function StoreProduct({ product }: { product: ProductWithCategory }) {
  const { add, items } = useCart();
  const quantity = items.find((item) => item.productId === product.id)?.quantity ?? 0;
  const disabled = product.stock <= 0 || quantity >= Math.min(product.stock, 99);
  return (
    <article className="merch-product">
      <Link href={`/store/product/${product.slug}`} className="merch-product-image">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={productImageUrl(product.imageUrl)} alt={product.name} />
      </Link>
      <div className="merch-product-copy">
        <p>{product.category.name}</p>
        <h2><Link href={`/store/product/${product.slug}`}>{product.name}</Link></h2>
        <p>{product.stock > 0 ? `Stok ${product.stock}` : "Habis"}</p>
        <strong>{formatRupiah(product.price)}</strong>
        <button className="merch-button" type="button" disabled={disabled} onClick={() => add(product)}>
          {product.stock <= 0 ? "Habis" : disabled ? "Batas keranjang tercapai" : "Tambah ke keranjang"}
        </button>
      </div>
    </article>
  );
}
