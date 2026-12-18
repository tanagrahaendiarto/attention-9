import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/types/database";
import type { DeliveryMethod, OrderStatus, PaymentStatus } from "@/types";

/*
  Query admin. Semua SELECT memakai sesi pengguna (cookie), jadi RLS
  `*_admin_read` yang menyaring: bukan admin → nol baris, bukan error.
  Tidak ada service role — sama seperti katalog & pesanan pelanggan.
*/

export type AdminOrderSummary = {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  total: number;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  paymentDueAt: string;
  createdAt: string;
  stockRestoredAt: string | null;
  /** PENDING + lewat deadline: kandidat tombol "Proses order kedaluwarsa". */
  isOverdue: boolean;
};

export type AdminProof = {
  id: string;
  storagePath: string;
  status: string;
  rejectionReason: string | null;
  createdAt: string;
  reviewedAt: string | null;
};

export type AdminOrderDetail = AdminOrderSummary & {
  customerAddress: string | null;
  customerNote: string | null;
  deliveryMethod: DeliveryMethod;
  subtotal: number;
  adminNote: string | null;
  verifiedAt: string | null;
  updatedAt: string;
  items: {
    id: string;
    productName: string;
    productPrice: number;
    quantity: number;
    subtotal: number;
  }[];
  proofs: AdminProof[];
};

export type AdminStats = {
  waitingVerification: number;
  waitingOver48h: number;
  unpaidPending: number;
  overdue: number;
};

type SummaryRow = Pick<
  Tables<"orders">,
  | "id"
  | "order_number"
  | "customer_name"
  | "customer_phone"
  | "total"
  | "payment_status"
  | "order_status"
  | "payment_due_at"
  | "created_at"
  | "stock_restored_at"
>;

function toSummary(row: SummaryRow): AdminOrderSummary {
  return {
    id: row.id,
    orderNumber: row.order_number,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    total: row.total,
    paymentStatus: row.payment_status as PaymentStatus,
    orderStatus: row.order_status as OrderStatus,
    paymentDueAt: row.payment_due_at,
    createdAt: row.created_at,
    stockRestoredAt: row.stock_restored_at,
    isOverdue:
      row.order_status === "PENDING" &&
      (row.payment_status === "UNPAID" || row.payment_status === "REJECTED") &&
      new Date(row.payment_due_at).getTime() < Date.now(),
  };
}

/** Daftar pesanan admin: halaman tetap, urutan stabil (created_at + id), sort di DB. */
export async function listAdminOrders({ orderNumber, waiting, sort, page }: {
  orderNumber: string;
  waiting: boolean;
  sort: "terbaru" | "terlama";
  page: number;
}) {
  const pageSize = 25;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_admin_orders_page", {
    p_order_number: orderNumber || null,
    p_waiting: waiting,
    p_sort: sort,
    p_offset: (page - 1) * pageSize,
    p_limit: pageSize + 1,
  });

  if (error) {
    console.error("[admin] list orders:", error.code);
    return { orders: [], hasNext: false, failed: true };
  }
  const rows = data ?? [];
  return {
    orders: rows.slice(0, pageSize).map(toSummary),
    hasNext: rows.length > pageSize,
    failed: false,
  };
}

export async function getAdminStats(): Promise<AdminStats | null> {
  const supabase = await createClient();
  const over48h = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();
  const now = new Date().toISOString();

  const [waiting, slow, unpaid, overdue] = await Promise.all([
    supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("payment_status", "WAITING_VERIFICATION"),
    supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("payment_status", "WAITING_VERIFICATION")
      .lt("created_at", over48h),
    supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("order_status", "PENDING")
      .in("payment_status", ["UNPAID", "REJECTED"]),
    supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("order_status", "PENDING")
      .in("payment_status", ["UNPAID", "REJECTED"])
      .lt("payment_due_at", now),
  ]);

  for (const result of [waiting, slow, unpaid, overdue]) {
    if (result.error) console.error("[admin] stats:", result.error.message);
  }
  if ([waiting, slow, unpaid, overdue].some((result) => result.error)) return null;

  return {
    waitingVerification: waiting.count ?? 0,
    waitingOver48h: slow.count ?? 0,
    unpaidPending: unpaid.count ?? 0,
    overdue: overdue.count ?? 0,
  };
}

/**
 * Signed URL 60 detik (docs §8.3) untuk satu bukti, dibuat dengan sesi admin.
 * Bucket privat → tidak ada URL publik; signed URL hanya hidup sesaat.
 * Dipanggil per-bukti dari halaman detail supaya setiap admin membuka panel
 * bukti selalu dapat URL yang masih valid.
 *
 * storage-api down (lokal dev) → galat ditelan, return null; pemanggil
 * menampilkan path mentah sebagai fallback (cukup untuk audit).
 */
export async function getAdminProofUrl(
  storagePath: string,
): Promise<string | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.storage
    .from("payment-proofs")
    .createSignedUrl(storagePath, 60);

  if (error || !data?.signedUrl) {
    // Jangan gagal seluruh halaman detail hanya karena storage-api lokal
    // sedang down. Path-nya tetap tampil di panel; gambar-nya tidak.
    if (error) console.error("[admin] signed url:", error.message);
    return null;
  }
  return data.signedUrl;
}

export async function getAdminOrder(id: string): Promise<AdminOrderDetail | null> {
  const supabase = await createClient();
  const { data: order, error } = await supabase
    .from("orders")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("[admin] order:", error.message);
    return null;
  }
  if (!order) return null;

  const [itemsResult, proofsResult] = await Promise.all([
    supabase
      .from("order_items")
      .select("id, product_name, product_price, quantity, subtotal")
      .eq("order_id", id)
      .order("product_name"),
    supabase
      .from("payment_proofs")
      .select("id, storage_path, status, rejection_reason, created_at, reviewed_at")
      .eq("order_id", id)
      .order("created_at", { ascending: false }),
  ]);

  if (itemsResult.error) console.error("[admin] items:", itemsResult.error.message);
  if (proofsResult.error) console.error("[admin] proofs:", proofsResult.error.message);

  return {
    ...toSummary(order),
    customerAddress: order.customer_address,
    customerNote: order.customer_note,
    deliveryMethod: order.delivery_method as DeliveryMethod,
    subtotal: order.subtotal,
    adminNote: order.admin_note,
    verifiedAt: order.verified_at,
    updatedAt: order.updated_at,
    items: (itemsResult.data ?? []).map((item) => ({
      id: item.id,
      productName: item.product_name,
      productPrice: item.product_price,
      quantity: item.quantity,
      subtotal: item.subtotal ?? item.product_price * item.quantity,
    })),
    proofs: (proofsResult.data ?? []).map((proof) => ({
      id: proof.id,
      storagePath: proof.storage_path,
      status: proof.status,
      rejectionReason: proof.rejection_reason,
      createdAt: proof.created_at,
      reviewedAt: proof.reviewed_at,
    })),
  };
}

// ── Produk (kelola dari HP) ────────────────────────────────────────────────

export type AdminProductRow = {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string;
  categoryId: string;
  categoryName: string;
  isActive: boolean;
  isFeatured: boolean;
  createdAt: string;
};

export type AdminStockFilter = "semua" | "menipis" | "habis";

type AdminProductQueryRow = Pick<
  Tables<"products">,
  | "id"
  | "slug"
  | "name"
  | "description"
  | "price"
  | "stock"
  | "image_url"
  | "category_id"
  | "is_active"
  | "is_featured"
  | "created_at"
> & { categories: { name: string } | null };

function toAdminProduct(row: AdminProductQueryRow): AdminProductRow {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    price: row.price,
    stock: row.stock,
    imageUrl: row.image_url,
    categoryId: row.category_id,
    categoryName: row.categories?.name ?? "",
    isActive: row.is_active,
    isFeatured: row.is_featured,
    createdAt: row.created_at,
  };
}

/** Daftar produk untuk admin (termasuk nonaktif), filter stok di DB. */
export async function listAdminProducts({ stock, search }: {
  stock?: AdminStockFilter;
  search?: string;
} = {}): Promise<AdminProductRow[]> {
  const supabase = await createClient();
  let request = supabase
    .from("products")
    .select("id, slug, name, description, price, stock, image_url, category_id, is_active, is_featured, created_at, categories!inner(name)")
    .order("created_at", { ascending: false })
    .order("id", { ascending: false });

  if (stock === "menipis") request = request.gt("stock", 0).lte("stock", 5);
  else if (stock === "habis") request = request.eq("stock", 0);

  const query = search?.trim();
  if (query) {
    const pattern = `%${query.replaceAll("\\", "\\\\").replaceAll("%", "\\%").replaceAll("_", "\\_")}%`;
    request = request.or(`name.ilike."${pattern}",description.ilike."${pattern}"`);
  }

  const { data, error } = await request;
  if (error) {
    console.error("[admin] products:", error.message);
    return [];
  }
  return (data ?? []).map((row) => toAdminProduct(row as AdminProductQueryRow));
}

export async function getAdminProduct(id: string): Promise<AdminProductRow | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("id, slug, name, description, price, stock, image_url, category_id, is_active, is_featured, created_at, categories!inner(name)")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("[admin] product:", error.message);
    return null;
  }
  return data ? toAdminProduct(data as AdminProductQueryRow) : null;
}

// ── Rekap harian (WIB) ─────────────────────────────────────────────────────

export type DailySales = {
  confirmed: number;
  total: number;
  waiting: number;
  asOf: string;
};

export async function getDailySales(day: string): Promise<DailySales | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_daily_sales", { p_day: day });
  if (error) {
    console.error("[admin] daily sales:", error.message);
    return null;
  }
  const d = data as { confirmed?: number; total?: number; waiting?: number; as_of?: string } | null;
  if (!d) return null;
  return {
    confirmed: d.confirmed ?? 0,
    total: d.total ?? 0,
    waiting: d.waiting ?? 0,
    asOf: d.as_of ?? new Date().toISOString(),
  };
}

export type DailySalesRow = {
  id: string;
  orderNumber: string;
  verifiedAt: string;
  total: number;
  merchantReference: string | null;
};

export async function getDailySalesRows(
  day: string,
  until: string,
  afterAt?: string,
  afterId?: string,
): Promise<DailySalesRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_daily_sales_rows", {
    p_day: day,
    p_until: until,
    p_after_at: afterAt ?? null,
    p_after_id: afterId ?? null,
  });
  if (error) {
    console.error("[admin] daily rows:", error.message);
    return [];
  }
  return (data ?? []).map((row) => ({
    id: row.id,
    orderNumber: row.order_number,
    verifiedAt: row.verified_at,
    total: row.total,
    merchantReference: row.merchant_reference,
  }));
}
