import Link from "next/link";
import { notFound } from "next/navigation";
import { StoreProduct } from "@/components/product/store-product";
import { BuyBox } from "@/components/product/buy-box";
import { getProductBySlug, getRelatedProducts } from "@/lib/db/catalog";
import { productImageUrl } from "@/lib/product-images";
import { formatRupiah } from "@/lib/utils";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let product: Awaited<ReturnType<typeof getProductBySlug>> = null;
  try { product = await getProductBySlug(slug); } catch { return <div className="shell merch-section"><h1>Produk belum tersedia</h1><p>Layanan katalog sedang tidak dapat diakses.</p><Link href="/store">Kembali ke toko</Link></div>; }
  if (!product) notFound();
  let related: Awaited<ReturnType<typeof getRelatedProducts>> = [];
  try { related = await getRelatedProducts(product, 4); } catch { /* Produk utama tetap bisa ditampilkan. */ }
  return <div className="shell merch-section"><nav aria-label="Breadcrumb"><Link href="/">Beranda</Link> / <Link href="/store">Toko</Link> / {product.name}</nav><div className="merch-detail"><div className="merch-detail-image">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={productImageUrl(product.imageUrl)} alt={product.name} /></div><div><p>{product.category.name}</p><h1>{product.name}</h1><p className="merch-price">{formatRupiah(product.price)}</p><p>{product.description}</p><p>{product.stock ? `Stok ${product.stock}` : "Habis"}</p><BuyBox product={product} /></div></div>{related.length > 0 && <section className="merch-section"><h2>Produk lain</h2><div className="merch-grid">{related.map((item) => <StoreProduct key={item.id} product={item} />)}</div></section>}</div>;
}
