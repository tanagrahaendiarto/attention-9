import assert from "node:assert/strict";
import { chromium } from "playwright";

const base = process.env.QA_BASE_URL || "http://127.0.0.1:3208";
const ticket = "https://floevent.id/tanangodinkk/attention-90/tickets";
const widths = [320, 360, 390, 600, 768, 1024, 1440];
const browser = await chromium.launch();

try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  for (const route of ["/", "/kumpulkan-karya", "/store", "/store/cart", "/store/checkout", "/store/orders", "/admin/login"]) {
    for (const width of widths) {
      await page.setViewportSize({ width, height: 844 });
      const response = await page.goto(`${base}${route}`);
      assert.equal(response?.status(), 200, `${route} at ${width}px`);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(overflow <= 1, `${route} overflows ${overflow}px at ${width}px`);
      const semantics = await page.evaluate(() => ({
        headings: document.querySelectorAll("main h1").length,
        imagesWithoutAlt: document.querySelectorAll("img:not([alt])").length,
        unsafeExternalLinks: [...document.querySelectorAll('a[target="_blank"]')]
          .filter((link) => !link.rel.includes("noopener")).length,
      }));
      assert.equal(semantics.headings, 1, `${route} needs one main heading`);
      assert.equal(semantics.imagesWithoutAlt, 0, `${route} contains an image without alt`);
      assert.equal(semantics.unsafeExternalLinks, 0, `${route} contains an unsafe external link`);
      console.log(`OK ${route} ${width}px`);
    }
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base);
  assert.match(await page.locator(".story-copy").innerText(), /Agriculture Tell n' Action/);
  assert.match(await page.locator(".hero-copy").innerText(), /16 Januari 2027/);
  assert.match(await page.locator(".ticket-facts").innerText(), /16 Januari 2027/);
  assert.match(await page.locator('meta[name="description"]').getAttribute("content"), /16 Januari 2027/);
  const links = await page.locator('a[href*="floevent.id"]').evaluateAll((items) => items.map((item) => item.href));
  assert.ok(links.length >= 3);
  assert.ok(links.every((href) => href === ticket), "Ticket links must use the official URL");
  await page.locator(".mobile-nav summary").click();
  assert.equal(await page.locator(".mobile-nav").getAttribute("open"), "");
  await page.keyboard.press("Escape");
  assert.equal(await page.locator(".mobile-nav").getAttribute("open"), null);
  await page.locator(".faq-list summary").first().click();
  assert.equal(await page.locator(".faq-list details").first().getAttribute("open"), "");

  const stages = page.locator(".journey-stage");
  assert.equal(await stages.count(), 3);
  assert.match(await stages.nth(1).innerText(), /18 Desember 2026/);
  assert.match(await stages.nth(2).innerText(), /16 Januari 2027/);
  assert.doesNotMatch(await stages.nth(2).innerText(), /Tenggat/);
  assert.equal(await page.locator(".journey-finale-art img").count(), 1);
  const mobile = await stages.evaluateAll((items) => items.map((item) => item.getBoundingClientRect()));
  assert.ok(mobile[0].top < mobile[1].top && mobile[1].top < mobile[2].top, "Mobile journey must read vertically");
  await page.setViewportSize({ width: 1440, height: 900 });
  const desktop = await stages.evaluateAll((items) => items.map((item) => item.getBoundingClientRect()));
  assert.ok(desktop[0].left < desktop[1].left && desktop[2].left < desktop[1].left, "Desktop journey must alternate");
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(await page.locator(".journey-line--desktop .journey-line-draw").evaluate((item) => getComputedStyle(item).animationName), "none");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 390, height: 844 });
  console.log("OK journey layout, deadline, finale mascot, reduced motion");

  for (const width of [320, 360, 375, 390, 412, 430]) {
    await page.setViewportSize({ width, height: 844 });
    const layout = await page.evaluate(() => {
      const caption = document.querySelector(".story-art-caption");
      const pairs = [
        [".story-art-caption", ".story-art-frame img"],
        [".story-art-caption", ".story-rule"],
        [".story-art-caption", ".story-copy h2"],
        [".story-rule", ".story-copy h2"],
        [".journey-heading", ".journey-list"],
        [".competition-heading", ".competition-showcase"],
        [".ticket-body", ".ticket-stub"],
        [".store-preview-head", ".store-preview-empty"],
        [".faq-layout h2", ".faq-list"],
      ];
      return {
        captionPosition: getComputedStyle(caption).position,
        overlaps: pairs.filter(([first, second]) => {
          const a = document.querySelector(first)?.getBoundingClientRect();
          const b = document.querySelector(second)?.getBoundingClientRect();
          return a && b && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1
            && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
        }),
      };
    });
    assert.equal(layout.captionPosition, "static", `Story caption must stay in flow at ${width}px`);
    assert.deepEqual(layout.overlaps, [], `Landing content overlaps at ${width}px`);
  }
  console.log("OK mobile story caption and section spacing at 320–430px");

  await page.goto(`${base}/kumpulkan-karya`);
  assert.equal(await page.locator(".category-card").count(), 5);
  const forms = await page.locator(".category-card .action--submission").evaluateAll((items) => items.map((item) => item.getAttribute("href")));
  assert.ok(forms.every((href) => href === "https://forms.gle/Hb7XKNmTve9KYnbr9"));
  const guides = await page.locator(".category-card .guide-link[href]").evaluateAll((items) => items.map((item) => item.getAttribute("href")));
  assert.deepEqual(guides.map((href) => Number(new URL(href, base).hash.replace("#page=", ""))), [11, 37, 42, 21, 28]);
  assert.equal((await fetch(`${base}/guidebook-karsa-fest-2026.pdf`)).status, 200);

  for (const route of ["/admin", "/admin/orders", "/admin/produk", "/admin/produk/baru", "/admin/kategori"]) {
    await page.goto(`${base}${route}`);
    assert.ok(page.url().includes("/admin/login"), `${route} must redirect unauthenticated visitors`);
  }
  console.log("OK ticket, menu, FAQ, guides, forms, public store routes, admin redirects");
  assert.deepEqual(errors, [], "Console and hydration errors");
} finally {
  await browser.close();
}
