import { CartView } from "@/components/cart/cart-view";
export const metadata = { title: "Keranjang" };
export default function CartPage() {
  return <div className="shell merch-section"><h1>Keranjang</h1><p>Tersimpan di perangkat ini. Harga akhir dikonfirmasi saat kamu memesan.</p><CartView /></div>;
}
