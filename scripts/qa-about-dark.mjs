import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium, devices } from "playwright";

const base = process.env.QA_BASE_URL || "http://localhost:3001";
const output = "visual-review/about-dark";
await mkdir(output, { recursive: true });
const cases = [
  ["desktop", chromium, { viewport: { width: 1440, height: 900 } }],
  ["tablet", chromium, devices["iPad (gen 7)"]],
  ["android", chromium, devices["Pixel 7"]],
  ["iphone", chromium, devices["iPhone 13"]],
];
const reports = [];
const luminance = (rgb) => rgb.map((v) => {
  v /= 255;
  return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
}).reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
const contrast = (text, surface) => {
  const a = luminance(text.match(/\d+/g).slice(0, 3).map(Number));
  const b = luminance(surface);
  return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
};

for (const [name, engine, options] of cases) {
  const browser = await engine.launch();
  try {
    const context = await browser.newContext({ ...options, colorScheme: "dark" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const response = await page.goto(base);
    assert.equal(response.status(), 200);
    await page.evaluate(() => document.fonts.ready);
    const card = page.locator(".story-paper");
    await card.scrollIntoViewIfNeeded();
    await page.locator(".story-art-frame img").evaluate((img) => img.decode());
    const styles = await page.evaluate(() => {
      const css = (selector) => getComputedStyle(document.querySelector(selector));
      return {
        surface: css(".story-paper").backgroundColor,
        gradient: css(".story-paper").backgroundImage,
        heading: css(".story-copy h2").color,
        body: css(".story-copy p").color,
        signature: css(".story-signature").color,
        portal: css(".story-art-frame").backgroundImage,
        font: css(".story-copy p").fontFamily,
        overflow: document.documentElement.scrollWidth - innerWidth,
      };
    });
    assert.equal(styles.surface, "rgb(17, 26, 56)", `${name}: wrong surface / server`);
    assert.equal(styles.heading, "rgb(248, 244, 234)");
    assert.equal(styles.body, "rgb(200, 210, 232)");
    assert.equal(styles.signature, "rgb(248, 244, 234)");
    assert.ok(styles.portal.includes("255, 210, 138"), "Keep golden mascot portal");
    assert.ok(styles.overflow <= 1, `${name}: horizontal overflow`);
    const ratios = Object.fromEntries(["heading", "body", "signature"].map((key) => [
      key, Number(contrast(styles[key], [22, 34, 71]).toFixed(2)),
    ]));
    for (const ratio of Object.values(ratios)) assert.ok(ratio >= 4.5);
    assert.equal(await page.locator(".competition-tile").count(), 5);
    assert.equal(await page.locator(".journey-stage").count(), 3);
    assert.equal(await page.locator(".ticket-stub").count(), 1);
    assert.equal(await page.locator(".hero-mascot").count(), 1);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    const clip = await card.boundingBox();
    await page.screenshot({ path: `${output}/${name}-card.png`, fullPage: true, clip });
    await page.screenshot({ path: `${output}/${name}-page.png`, fullPage: true });
    await page.locator(".faq-list summary").first().click();
    assert.equal(await page.locator(".faq-list details").first().getAttribute("open"), "");
    if (name !== "desktop") {
      await page.locator(".mobile-nav summary").click();
      assert.equal(await page.locator(".mobile-nav").getAttribute("open"), "");
      await page.keyboard.press("Escape");
      assert.equal(await page.locator(".mobile-nav").getAttribute("open"), null);
    }
    await page.emulateMedia({ reducedMotion: "reduce" });
    const duration = await page.locator(".hero-mascot").evaluate((el) => getComputedStyle(el).animationDuration);
    assert.ok(parseFloat(duration) <= .001, `${name}: reduced motion`);
    const link = page.locator(".hero-actions .text-link");
    await page.keyboard.press("Tab");
    await link.focus();
    const focus = await link.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return {
        visible: el.matches(":focus-visible"),
        outline: getComputedStyle(el).outlineStyle,
        top: rect.top,
        headerBottom: document.querySelector(".site-header").getBoundingClientRect().bottom,
      };
    });
    assert.ok(focus.visible && focus.outline !== "none");
    assert.ok(focus.top >= focus.headerBottom, `${name}: focus obscured`);
    if (name !== "desktop") {
      const { width, height } = options.viewport;
      await page.setViewportSize({ width: height, height: width });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth <= 1));
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await page.screenshot({ path: `${output}/${name}-landscape-card.png`, fullPage: true, clip: await card.boundingBox() });
    }
    assert.deepEqual(errors, []);
    reports.push({ name, engine: engine.name(), viewport: options.viewport, styles, ratios, reducedMotion: duration, focus });
    console.log(`PASS ${name}: midnight surface, contrast, layout, menu/FAQ, focus, reduced motion`);
  } finally {
    await browser.close();
  }
}
await writeFile(`${output}/results.json`, JSON.stringify(reports, null, 2));
