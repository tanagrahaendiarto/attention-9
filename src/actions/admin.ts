"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { optimizeProductImage } from "@/lib/product-images.server";
import { productImageUrl } from "@/lib/product-images";
import { createClient } from "@/lib/supabase/server";

export type AdminActionState = {
  status: "idle" | "error" | "success";
  message?: string;
};

export async function adminSaveCategoryAction(_state: AdminActionState, formData: FormData): Promise<AdminActionState> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim().toLowerCase();
  const active = formData.get("active") === "1";
  if (name.length < 2 || name.length > 40 || slug.length > 80 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    return { status: "error", message: "Nama 2–40 karakter dan slug huruf kecil, angka, atau tanda hubung wajib diisi." };
  }
  const client = await createClient();
  const { error } = await client.rpc("admin_save_category", { p_id: id || null, p_name: name, p_slug: slug, p_active: active });
  if (error) return { status: "error", message: error.message.includes("CATEGORY_HAS_ACTIVE_PRODUCTS") ? "Nonaktifkan produk dalam kategori terlebih dahulu." : error.code === "23505" ? "Slug kategori sudah digunakan." : "Kategori gagal disimpan." };
  revalidatePath("/admin/kategori");
  revalidatePath("/admin/produk");
  revalidatePath("/store");
  return { status: "success", message: "Kategori tersimpan." };
}

export async function adminDeleteCategoryAction(_state: AdminActionState, formData: FormData): Promise<AdminActionState> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return { status: "error", message: "Kategori tidak valid." };
  const client = await createClient();
  const { data, error } = await client.rpc("admin_delete_category", { p_id: id });
  if (error) return { status: "error", message: error.message.includes("CATEGORY_IN_USE") ? "Kategori masih digunakan produk dan tidak dapat dihapus." : "Kategori gagal dihapus." };
  if (!data) return { status: "error", message: "Kategori tidak ditemukan." };
  revalidatePath("/admin/kategori");
  revalidatePath("/store");
  return { status: "success", message: "Kategori dihapus." };
}

const INITIAL_ERROR = "Aksi ditolak server. Muat ulang halaman lalu coba lagi.";

const CODE_MESSAGE: Record<string, string> = {
  NOT_FOUND: "Pesanan tidak ditemukan.",
  INVALID_STATE:
    "Status pesanan sudah berubah atau transisi ini tidak diizinkan. Muat ulang halaman.",
  NO_CHANGE: "Pesanan sudah dibatalkan atau kedaluwarsa.",
  REASON_REQUIRED: "Alasan wajib diisi minimal 3 karakter.",
  NOTE_TOO_LONG: "Catatan atau alasan maksimal 500 karakter.",
  STALE_PROOF: "Bukti ini sudah berubah atau ditinjau. Muat ulang dan periksa bukti terbaru.",
  PROOF_MISSING: "File bukti tidak tersedia. Pembayaran tidak dapat disetujui.",
  INVALID_MERCHANT_PAYMENT: "Masukkan referensi mutasi merchant dan nominal yang sama dengan total pesanan.",
  DUPLICATE_MERCHANT_PAYMENT: "Referensi mutasi ini sudah dipakai pada pembayaran lain.",
  CONFIRM_UNSHIPPED_REQUIRED: "Centang pernyataan bahwa barang belum diserahkan sebelum membatalkan.",
};

function failure(data: unknown): AdminActionState {
  const code = (data as { code?: string } | null)?.code;
  return { status: "error", message: (code && CODE_MESSAGE[code]) || INITIAL_ERROR };
}

function rpcError(message: string): AdminActionState {
  if (message.includes("FORBIDDEN")) {
    return { status: "error", message: "Sesi admin tidak valid. Masuk ulang." };
  }
  console.error("[admin action]", message);
  return { status: "error", message: "Terjadi gangguan server. Coba lagi." };
}

function fresh(id: string) {
  revalidatePath("/admin");
  revalidatePath(`/admin/orders/${id}`);
}

/**
 * Terima / tolak bukti pembayaran. Ditolak wajib beralasan; server memutar
 * ulang deadline 24 jam dari waktu penolakan (0006).
 */
export async function adminVerifyPaymentAction(
  state: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  void state;
  await requireAdmin();

  const id = String(formData.get("orderId") ?? "");
  const proofId = String(formData.get("proofId") ?? "");
  const decision = String(formData.get("decision") ?? "");
  const note = String(formData.get("note") ?? "").trim();
  const reference = String(formData.get("merchantReference") ?? "").trim().toUpperCase();
  const amountInput = String(formData.get("merchantAmount") ?? "").trim();
  const amount = /^[0-9]{1,10}$/.test(amountInput) ? Number(amountInput) : null;

  if (!id || !proofId || (decision !== "approve" && decision !== "reject")) {
    return { status: "error", message: INITIAL_ERROR };
  }
  if (decision === "reject" && note.length < 3) {
    return { status: "error", message: CODE_MESSAGE.REASON_REQUIRED };
  }
  if (decision === "approve" &&
      (!/^[A-Z0-9][A-Z0-9._/-]{2,99}$/.test(reference) || amount === null || amount > 2147483647)) {
    return { status: "error", message: CODE_MESSAGE.INVALID_MERCHANT_PAYMENT };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_verify_payment", {
    p_order_id: id,
    p_proof_id: proofId,
    p_approve: decision === "approve",
    p_note: note,
    p_merchant_reference: decision === "approve" ? reference : null,
    p_merchant_amount: decision === "approve" ? amount : null,
  });

  if (error) return rpcError(error.message);
  if (!(data as { ok?: boolean } | null)?.ok) return failure(data);

  fresh(id);
  return {
    status: "success",
    message:
      decision === "approve"
        ? "Pembayaran diterima. Pesanan dikonfirmasi."
        : "Bukti ditolak. Pelanggan punya 24 jam untuk mengunggah ulang.",
  };
}

/** Maju satu langkah: CONFIRMED → PROCESSING → COMPLETED (hanya bila PAID). */
export async function adminSetOrderStatusAction(
  state: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  void state;
  await requireAdmin();

  const id = String(formData.get("orderId") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || (status !== "PROCESSING" && status !== "COMPLETED")) {
    return { status: "error", message: INITIAL_ERROR };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_set_order_status", {
    p_order_id: id,
    p_status: status,
  });

  if (error) return rpcError(error.message);
  if (!(data as { ok?: boolean } | null)?.ok) return failure(data);

  fresh(id);
  return {
    status: "success",
    message: status === "PROCESSING" ? "Pesanan mulai diproses." : "Pesanan ditandai selesai.",
  };
}

/**
 * Batalkan + restock. Untuk pesanan PAID, admin wajib mencentang pernyataan
 * bahwa barang belum diserahkan — refund uang adalah proses manual.
 */
export async function adminCancelOrderAction(
  state: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  void state;
  await requireAdmin();

  const id = String(formData.get("orderId") ?? "");
  const reason = String(formData.get("reason") ?? "").trim();
  const confirmed = formData.get("confirm_unshipped") === "on";

  if (!id) return { status: "error", message: INITIAL_ERROR };
  if (reason.length < 3) {
    return { status: "error", message: CODE_MESSAGE.REASON_REQUIRED };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_cancel_order", {
    p_order_id: id,
    p_reason: reason,
    p_confirm_unshipped: confirmed,
  });

  if (error) return rpcError(error.message);
  if (!(data as { ok?: boolean } | null)?.ok) return failure(data);

  fresh(id);
  return {
    status: "success",
    message: "Pesanan dibatalkan dan stok dikembalikan. Refund (bila ada) diproses manual.",
  };
}

/** Tombol "Proses order kedaluwarsa" — idempoten, aman ditekan berulang. */
export async function adminExpireOrdersAction(
  state: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  void state;
  void formData;
  await requireAdmin();

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("expire_unpaid_orders");

  if (error) return rpcError(error.message);

  const result = data as { ok?: boolean; expired?: number } | null;
  if (!result?.ok) return failure(data);

  revalidatePath("/admin");
  const expired = result.expired ?? 0;
  return {
    status: "success",
    message:
      expired === 0
        ? "Tidak ada pesanan yang melewati batas pembayaran."
        : `${expired} pesanan kedaluwarsa dan stoknya dikembalikan.`,
  };
}

// ── Kelola produk ─────────────────────────────────────────────────────────

export type ProductFormState = {
  status: "idle" | "error" | "success";
  message?: string;
  imageUrl?: string;
  beforeBytes?: number;
  afterBytes?: number;
};

const PRODUCT_CODE_MESSAGE: Record<string, string> = {
  UNSUPPORTED_TYPE: "Foto harus JPEG, PNG, atau WebP.",
  INVALID_IMAGE: "Foto tidak terbaca. Pilih gambar lain.",
  MIME_MISMATCH: "Tipe file tidak cocok dengan isinya. Pilih file lain.",
  TOO_LARGE: "Foto terlalu besar setelah diproses. Coba foto lebih kecil.",
  TOO_LARGE_INPUT: "Ukuran file maksimal 5 MB.",
  INVALID_NAME: "Nama produk wajib 2–120 karakter.",
  INVALID_CATEGORY: "Pilih kategori.",
  INVALID_DESCRIPTION: "Deskripsi maksimal 2000 karakter.",
  INVALID_PRICE: "Harga tidak valid.",
  INVALID_STOCK: "Stok tidak valid (0–100000).",
  PHOTO_REQUIRED: "Foto wajib diisi untuk produk baru.",
};

function productFailure(message: string): ProductFormState {
  return {
    status: "error",
    message: PRODUCT_CODE_MESSAGE[message] ?? "Terjadi gangguan server. Coba lagi.",
  };
}

/**
 * Tambah / ubah produk. Foto diproses dulu (resize + WebP) lalu disimpan satu
 * file; bila upload gagal, form + foto lama tetap aman dan produk tidak berubah.
 * `crypto.randomUUID()` dipakai sebagai id produk baru sekaligus idempotensi
 * create — retry tidak menggandakan produk maupun file.
 */
export async function adminSaveProductAction(
  state: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  void state;
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const isCreate = formData.get("create") === "1";
  const name = String(formData.get("name") ?? "").trim();
  const categoryId = String(formData.get("categoryId") ?? "");
  const description = String(formData.get("description") ?? "").trim();
  const price = Number(String(formData.get("price") ?? "").trim());
  const stock = Number(String(formData.get("stock") ?? "").trim());
  const photo = formData.get("photo");

  if (name.length < 2 || name.length > 120) return productFailure("INVALID_NAME");
  if (!categoryId) return productFailure("INVALID_CATEGORY");
  if (description.length > 2000) return productFailure("INVALID_DESCRIPTION");
  if (!Number.isInteger(price) || price < 0 || price > 2147483647) {
    return productFailure("INVALID_PRICE");
  }
  if (!Number.isInteger(stock) || stock < 0 || stock > 100000) {
    return productFailure("INVALID_STOCK");
  }

  // File kosong (input file tak diisi) tetap terkirim sebagai File size 0;
  // perlakukan sebagai "tanpa foto" supaya ubah harga tanpa unggah ulang jalan.
  const photoFile = photo instanceof File && photo.size > 0 ? photo : null;
  if (isCreate && !photoFile) return productFailure("PHOTO_REQUIRED");

  const productId = id;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(productId)) {
    return productFailure("INVALID_IMAGE");
  }

  let imagePath: string | null = null;
  let imageUrl: string | undefined;
  let beforeBytes: number | undefined;
  let afterBytes: number | undefined;

  if (photoFile) {
    beforeBytes = photoFile.size;
    if (beforeBytes > 5 * 1024 * 1024) return productFailure("TOO_LARGE_INPUT");

    let optimized;
    try {
      const buffer = Buffer.from(await photoFile.arrayBuffer());
      optimized = await optimizeProductImage(buffer, photoFile.type);
    } catch (error) {
      return productFailure((error as Error).message);
    }
    afterBytes = optimized.data.length;

    const path = `${productId}/${optimized.hash}.${optimized.ext}`;
    const supabase = await createClient();
    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(path, optimized.data, { contentType: optimized.mimeType, upsert: true });

    if (uploadError) {
      console.error("[admin] upload foto:", uploadError.message);
      return { status: "error", message: "Foto gagal disimpan. Foto lama tetap aman — coba lagi." };
    }
    imagePath = path;
    imageUrl = productImageUrl(`product-images/${path}`);
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_save_product", {
    p_id: productId,
    p_create: isCreate,
    p_name: name,
    p_category_id: categoryId,
    p_description: description,
    p_price: price,
    p_stock: stock,
    p_image_path: imagePath,
  });

  if (error) {
    console.error("[admin] save product:", error.message);
    if (error.message.includes("CATEGORY_INACTIVE")) {
      return { status: "error", message: "Kategori tidak aktif. Pilih kategori aktif." };
    }
    if (error.message.includes("FORBIDDEN")) {
      return { status: "error", message: "Sesi admin tidak valid. Masuk ulang." };
    }
    return { status: "error", message: "Produk gagal disimpan. Coba lagi." };
  }

  revalidatePath("/admin/produk");
  revalidatePath("/store");
  revalidatePath("/");
  return {
    status: "success",
    message: isCreate ? "Produk ditambahkan dan tampil di katalog." : "Perubahan tersimpan.",
    imageUrl,
    beforeBytes,
    afterBytes,
  };
}

/** Nonaktifkan / aktifkan produk. */
export async function adminSetProductActiveAction(
  state: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  void state;
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const active = formData.get("active") === "1";
  if (!id) return { status: "error", message: INITIAL_ERROR };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_set_product_active", {
    p_id: id,
    p_active: active,
  });

  if (error) return rpcError(error.message);
  if (data === false) return { status: "error", message: "Produk tidak ditemukan." };

  revalidatePath("/admin/produk");
  revalidatePath("/store");
  revalidatePath("/");
  return {
    status: "success",
    message: active ? "Produk diaktifkan." : "Produk dinonaktifkan.",
  };
}

/** Tambah stok atomik + idempoten (kunci request_id). */
export async function adminAddStockAction(
  state: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  void state;
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const units = Number(String(formData.get("units") ?? "").trim());
  const requestId = String(formData.get("request_id") ?? "");
  if (!id || !Number.isInteger(units) || units < 1 || units > 100000) {
    return { status: "error", message: "Jumlah stok tidak valid (1–100000)." };
  }
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(requestId)) {
    return { status: "error", message: "Permintaan tidak valid. Muat ulang halaman." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_add_product_stock", {
    p_id: id,
    p_units: units,
    p_request_id: requestId,
  });

  if (error) {
    if (error.message.includes("STOCK_REQUEST_MISMATCH")) {
      return { status: "error", message: "Permintaan stok bentrok. Muat ulang lalu coba lagi." };
    }
    return rpcError(error.message);
  }

  revalidatePath("/admin/produk");
  revalidatePath("/store");
  revalidatePath("/");
  return {
    status: "success",
    message: `Stok bertambah ${units}. Total sekarang ${data}.`,
  };
}
