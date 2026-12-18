"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useCart } from "@/components/cart/cart-provider";
import { registerCartElement } from "@/components/cart/product-to-cart";
import { Icon } from "@/components/icon";

export function CartLink() {
  const { count, hydrated } = useCart();
  const ref = useRef<HTMLAnchorElement>(null);

  // Elemen ini jadi target animasi produk "terbang" ke keranjang.
  useEffect(() => {
    registerCartElement(ref.current);
    return () => registerCartElement(null);
  }, []);

  const active = hydrated && count > 0;

  return (
    <Link
      ref={ref}
      className="cart-link"
      href="/store/cart"
      aria-label={active ? `Keranjang belanja, ${count} produk` : "Keranjang belanja"}
    >
      <Icon name="cart" />
      <span className="cart-link-label">Keranjang</span>
      {active && <span className="cart-link-count">{count > 99 ? "99+" : count}</span>}
    </Link>
  );
}
