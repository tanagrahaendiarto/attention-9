import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { mkdir, readFile } from "node:fs/promises";
import { chromium } from "playwright";
import { createClient } from "@supabase/supabase-js";

// These tests write real Auth, Storage and order data only to a disposable local stack.
assert.equal(process.env.ATTENTION_TEST_LOCAL, "1");
assert.equal(new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname, "127.0.0.1");
const base = "http://127.0.0.1:3208";
const enabledBase = "http://127.0.0.1:3209";
const client = (key) => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
const service = client(process.env.SUPABASE_SERVICE_ROLE_KEY);
const admin = client(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
const anon = client(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
async function ok(request) {
  const { data, error } = await request;
  assert.equal(error, null, error?.message);
  return data;
}
for (const table of ["orders", "products", "admin_users"]) {
  assert.deepEqual(await ok(service.from(table).select("*").limit(1)), [], "Use an empty, disposable testing database");
}
const password = randomBytes(24).toString("hex");
const email = "integration-admin@attention.test";
const { user } = await ok(service.auth.admin.createUser({ email, password, email_confirm: true }));
await ok(service.from("admin_users").insert({ user_id: user.id, name: "Panitia Uji" }));
await ok(admin.auth.signInWithPassword({ email, password }));
const outsiderEmail = "integration-visitor@attention.test";
await ok(service.auth.admin.createUser({ email: outsiderEmail, password, email_confirm: true }));
const outsider = client(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
await ok(outsider.auth.signInWithPassword({ email: outsiderEmail, password }));
assert.deepEqual(await ok(outsider.from("admin_users").select("*")), []);
assert.ok((await anon.from("orders").select("*")).error, "Anonymous visitors must not read order tables");
assert.ok((await outsider.rpc("admin_save_category", { p_id: null, p_name: "Forbidden", p_slug: "forbidden", p_active: true })).error);

const browser = await chromium.launch();
const errors = [];
async function newPage() {
  const context = await browser.newContext();
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") console.error("BROWSER CONSOLE:", message.text()); });
  page.on("response", async (response) => { if (response.status() >= 400) console.error("HTTP ERROR", response.status(), response.request().method(), response.url(), (await response.text().catch(() => "")).slice(0, 500)); });
  return page;
}
async function login(page, address) {
  await page.goto(`${base}/admin/login`);
  await page.getByLabel("Email", { exact: true }).fill(address);
  await page.getByLabel("Kata sandi").fill(password);
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
}
const productName = "Merchandise Uji Integrasi";
try {
  const visitor = await newPage();
  await visitor.goto(`${base}/admin/produk`);
  assert.equal(new URL(visitor.url()).pathname, "/admin/login");
  await login(visitor, outsiderEmail);
  await visitor.waitForFunction(() => document.cookie.includes("-auth-token"));
  await visitor.goto(`${base}/admin/produk`);
  assert.equal(new URL(visitor.url()).pathname, "/admin/login");
  const staff = await newPage();
  await login(staff, email);
  await staff.waitForURL(`${base}/admin`);
  await staff.goto(`${base}/admin/kategori`);
  const categoryForm = staff.locator("form").filter({ has: staff.getByRole("button", { name: "Tambah kategori", exact: true }) });
  await categoryForm.getByLabel("Nama kategori").fill("Integrasi");
  await categoryForm.getByLabel("Slug").fill("integrasi");
  await categoryForm.getByRole("button", { name: "Tambah kategori", exact: true }).click();
  await staff.getByText("Kategori tersimpan.", { exact: true }).waitFor();
  await staff.goto(`${base}/admin/produk/baru`);
  await staff.getByLabel("Nama produk").fill(productName);
  await staff.getByLabel("Kategori").selectOption({ label: "Integrasi" });
  await staff.getByLabel("Harga (Rp)").fill("50000");
  await staff.getByLabel("Stok", { exact: true }).fill("30");
  await staff.getByLabel("Deskripsi").fill("Fixture lokal; bukan produk atau harga resmi.");
  await staff.getByLabel("Foto produk").setInputFiles("public/attention-motif.png");
  const productId = await staff.locator('input[name="id"]').inputValue();
  await staff.getByRole("button", { name: "Tambah produk", exact: true }).click();
  await staff.getByText("Produk ditambahkan dan tampil di katalog.", { exact: true }).waitFor();
  const product = () => ok(service.from("products").select("*").eq("id", productId).single());
  const initial = await product();
  assert.equal(initial.stock, 30);
  assert.equal((await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${initial.image_url}`)).status, 200);
  await staff.goto(`${base}/admin/produk/${productId}`);
  await staff.getByLabel("Stok", { exact: true }).fill("999");
  await staff.getByRole("button", { name: "Simpan perubahan" }).click();
  await staff.getByText("Perubahan tersimpan.", { exact: true }).waitFor();
  assert.equal((await product()).stock, 30, "Editing product information must preserve stock");
  console.log("PASS admin Auth, non-admin denial, category creation, product creation/image upload and stock-preserving edit");

  const orderInput = {
    p_idempotency_key: randomUUID(), p_customer_name: "Pembeli Uji", p_customer_phone: "081234567890",
    p_delivery_method: "pickup", p_customer_address: "", p_customer_note: "",
    p_items: [{ product_id: productId, quantity: 2 }], p_client_key: randomBytes(32).toString("hex"),
  };
  assert.ok((await anon.rpc("place_order", orderInput)).error, "Checkout RPC is service-role only");
  const stockInput = { p_id: productId, p_units: 3, p_request_id: randomUUID() };
  const saveInput = { p_id: productId, p_create: false, p_name: initial.name, p_category_id: initial.category_id,
    p_description: initial.description, p_price: initial.price, p_stock: 999, p_image_path: null };
  const parallel = await Promise.all([
    ok(service.rpc("place_order", orderInput)), ok(service.rpc("place_order", orderInput)),
    ok(admin.rpc("admin_add_product_stock", stockInput)), ok(admin.rpc("admin_save_product", saveInput)),
  ]);
  assert.ok(parallel[0].ok && parallel[1].ok);
  assert.equal(parallel[0].order_number, parallel[1].order_number);
  assert.equal((await product()).stock, 31, "Concurrent checkout/replay/edit/add must produce 30 - 2 + 3");
  await ok(admin.rpc("admin_add_product_stock", stockInput));
  assert.equal((await product()).stock, 31, "Retry must not add stock twice");
  assert.match((await admin.rpc("admin_add_product_stock", { ...stockInput, p_units: 4 })).error?.message ?? "", /STOCK_REQUEST_MISMATCH/);
  assert.equal((await ok(service.rpc("place_order", { ...orderInput, p_items: [{ product_id: productId, quantity: 3 }] }))).code, "IDEMPOTENCY_PAYLOAD_MISMATCH");
  assert.ok((await admin.rpc("admin_adjust_stock", { p_id: productId, p_delta: -999, p_reason: "Negative test" })).error);
  assert.equal((await product()).stock, 31);
  console.log("PASS concurrent stock integrity, order/stock idempotency, mismatched replay and negative-stock denial");

  const customer = await newPage();
  await mkdir("qa-artifacts", { recursive: true });
  for (const width of [390, 768, 1440]) {
    await customer.setViewportSize({ width, height: 900 });
    await customer.goto(base);
    await customer.getByRole("link", { name: "Jelajahi Merchandise", exact: true }).click();
    await customer.waitForURL(`${base}/store`);
    assert.equal(customer.context().pages().length, 1);
    await customer.locator(".merch-product h2 a").filter({ hasText: productName }).click();
    await customer.waitForURL(`${base}/store/product/${initial.slug}`);
    await customer.getByRole("heading", { name: productName, exact: true }).waitFor();
    assert.equal(await customer.locator(".merch-detail-image img").evaluate((img) => img.complete && img.naturalWidth > 0), true);
    assert.ok(await customer.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await customer.screenshot({ path: `qa-artifacts/product-${width}.png`, fullPage: true });
    await customer.locator(".brand").click();
    await customer.waitForURL(`${base}/`);
    const tickets = await customer.locator('a[href*="floevent.id"]').evaluateAll((links) => links.map((a) => ({ href: a.href, target: a.target, rel: a.rel })));
    assert.ok(tickets.length >= 3);
    assert.ok(tickets.every((a) => a.href === "https://floevent.id/tanangodinkk/attention-90/tickets" && a.target === "_blank" && a.rel.includes("noopener")));
    assert.equal(customer.context().pages().length, 1);
  }
  await customer.goto(`${base}/store/product/${initial.slug}`);
  await customer.getByRole("button", { name: "Tambah ke keranjang" }).click();
  await customer.getByText("1 produk ditambahkan ke keranjang.", { exact: true }).waitFor();
  await customer.locator(".cart-link").click();
  await customer.waitForURL(`${base}/store/cart`);
  await customer.getByLabel("Jumlah", { exact: true }).fill("2");
  await customer.reload();
  assert.equal(await customer.getByLabel("Jumlah", { exact: true }).inputValue(), "2");
  await customer.getByRole("link", { name: "Lanjut ke checkout" }).click();
  await customer.waitForURL(`${base}/store/checkout`);
  assert.equal(await customer.getByRole("button", { name: "Lanjut ke pembayaran" }).isDisabled(), true);
  for (const width of [390, 768, 1440]) {
    await customer.setViewportSize({ width, height: 900 });
    assert.ok(await customer.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await customer.screenshot({ path: `qa-artifacts/checkout-disabled-${width}.png`, fullPage: true });
  }
  console.log("PASS same-tab home/store/product/cart navigation, official new-tab tickets, persistent cart and disabled checkout");

  const buyer = await newPage();
  await buyer.goto(`${enabledBase}/store/product/${initial.slug}`);
  await buyer.getByLabel("Jumlah", { exact: true }).fill("2");
  await buyer.getByRole("button", { name: "Tambah ke keranjang" }).click();
  await buyer.getByText("2 produk ditambahkan ke keranjang.", { exact: true }).waitFor();
  await buyer.goto(`${enabledBase}/store/checkout`);
  await buyer.getByLabel("Nama lengkap").fill("Pembeli Browser");
  await buyer.getByLabel("Nomor WhatsApp").fill("081234567891");
  await buyer.getByRole("button", { name: "Lanjut ke pembayaran" }).click();
  await buyer.waitForURL(/\/store\/orders\/ORD-/);
  const orderUrl = new URL(buyer.url());
  const number = orderUrl.pathname.split("/").at(-1);
  const token = orderUrl.searchParams.get("token");
  assert.match(token ?? "", /^[a-f0-9]{32}$/);
  const order = () => ok(service.from("orders").select("*").eq("order_number", number).single());
  const created = await order();
  assert.equal(created.total, 100000);
  assert.equal((await product()).stock, 29);
  await customer.goto(`${base}${orderUrl.pathname}?token=${token}`);
  assert.equal(await customer.getByRole("button", { name: "Kirim bukti" }).isDisabled(), true);
  assert.equal(await customer.getByLabel("Bukti pembayaran", { exact: false }).isDisabled(), true);
  await buyer.getByLabel("Bukti pembayaran", { exact: false }).setInputFiles("public/attention-motif.png");
  await buyer.getByRole("button", { name: "Kirim bukti" }).click();
  try {
    await buyer.getByText("Bukti pembayaran diterima. Panitia akan memeriksanya.", { exact: true }).waitFor({ timeout: 8000 });
  } catch (error) {
    console.error("PROOF ALERTS:", await buyer.locator('[role="alert"]').allInnerTexts());
    throw error;
  }
  assert.equal((await order()).payment_status, "WAITING_VERIFICATION");
  const proof = await ok(service.from("payment_proofs").select("*").eq("order_id", created.id).eq("status", "PENDING").single());
  assert.notEqual((await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/payment-proofs/${proof.storage_path}`)).status, 200);
  const invalidPath = `${number}/${"0".repeat(32)}/${randomUUID()}`;
  assert.ok((await anon.storage.from("payment-proofs").upload(invalidPath, await readFile("public/attention-motif.png"), { contentType: "image/png" })).error);

  await staff.goto(`${base}/admin/orders/${created.id}`);
  await staff.getByLabel("Alasan penolakan").fill("Bukti uji perlu diperbarui");
  await staff.getByRole("button", { name: "Tolak bukti" }).click();
  await staff.getByLabel("Alasan penolakan").waitFor({ state: "hidden" });
  assert.equal((await order()).payment_status, "REJECTED");
  await buyer.reload();
  await buyer.getByLabel("Bukti pembayaran", { exact: false }).setInputFiles("public/attention-motif.png");
  await buyer.getByRole("button", { name: "Kirim bukti" }).click();
  await buyer.getByText("Bukti pembayaran diterima. Panitia akan memeriksanya.", { exact: true }).waitFor();
  await staff.reload();
  await staff.getByLabel("Referensi mutasi").fill(`TEST-${randomUUID()}`);
  await staff.getByLabel("Nominal masuk (rupiah)").fill("100000");
  await staff.getByRole("button", { name: "Terima pembayaran" }).click();
  await staff.getByRole("button", { name: "Tandai sedang diproses" }).waitFor();
  assert.equal((await order()).payment_status, "PAID");
  await staff.getByRole("button", { name: "Tandai sedang diproses" }).click();
  await staff.getByRole("button", { name: "Tandai selesai" }).click();
  await staff.getByRole("button", { name: "Tandai selesai" }).waitFor({ state: "hidden" });
  assert.equal((await order()).order_status, "COMPLETED");
  await buyer.goto(`${enabledBase}/store/orders`);
  await buyer.getByLabel("Nomor pesanan", { exact: true }).fill(number);
  await buyer.getByLabel("Token pesanan", { exact: false }).fill(token);
  await buyer.getByRole("button", { name: "Cek status pesanan" }).click();
  await buyer.waitForURL(/\/store\/orders\/ORD-/);
  await buyer.getByText("Lunas", { exact: true }).waitFor();
  assert.equal(await buyer.getByRole("button", { name: "Kirim bukti" }).count(), 0);
  assert.deepEqual(errors, []);
  console.log("PASS isolated checkout, private proof upload, wrong-token denial, reject/re-upload/approve, order completion and tracking");
} finally {
  await browser.close();
}
