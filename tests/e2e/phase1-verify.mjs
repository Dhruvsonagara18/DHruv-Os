import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const PORT = 3099;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const SCREENSHOT_DIR =
  process.env.SCREENSHOT_DIR ||
  "C:\\Users\\Tirth\\.gemini\\antigravity\\brain\\e7e5e3b1-e5b5-4b90-aa70-89b991eea8e7\\scratch";

fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

async function waitForServer(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${url}/api/health`);
      if (res.ok) return;
    } catch {
      // Server not ready yet.
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Server at ${url} did not become healthy within ${timeoutMs}ms`);
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
}

async function run() {
  const nextBin = path.join(process.cwd(), "node_modules", "next", "dist", "bin", "next");
  const server = spawn(process.execPath, [nextBin, "start", "-p", String(PORT)], {
    stdio: ["ignore", "pipe", "pipe"],
  });

  let serverLogs = "";
  server.stdout.on("data", (d) => (serverLogs += d.toString()));
  server.stderr.on("data", (d) => (serverLogs += d.toString()));

  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];

  let browser;
  try {
    await waitForServer(BASE_URL);
    browser = await chromium.launch({
      headless: true,
      executablePath: CHROME_PATH,
    });

    // 1. Desktop (1440x900)
    const desktop = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const page = await desktop.newPage();
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("response", (res) => {
      if (res.status() >= 400 && !res.url().includes("favicon")) {
        failedRequests.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.goto(BASE_URL, { waitUntil: "networkidle" });
    await page.waitForTimeout(350);

    const overflowDesktop = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    assert(!overflowDesktop, "Desktop 1440px has horizontal overflow");

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "desktop-dark.png"),
      fullPage: true,
    });

    // Test Expandable Search
    const searchInput = page.getByRole("combobox", { name: "Search DHruv OS" });
    await searchInput.click();
    await searchInput.fill("movie");
    await page.waitForTimeout(300);
    const movieResultVisible = await page
      .locator("#dhruv-desktop-search-panel")
      .getByText("MovieBook")
      .isVisible();
    assert(movieResultVisible, "Expandable search did not show MovieBook result");
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "desktop-search-open.png"),
    });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(200);

    // Test Ctrl+K Command Palette & Theme switch to Light
    await page.keyboard.press("Control+k");
    await page.waitForTimeout(250);
    const paletteInput = page.getByRole("textbox", {
      name: "Command palette search",
    });
    await paletteInput.fill("light");
    await page.waitForTimeout(150);
    await page.keyboard.press("Enter");
    await page.waitForTimeout(250);

    const themeAttr = await page.evaluate(
      () => document.documentElement.dataset.theme
    );
    assert(themeAttr === "light", `Expected light theme, got ${themeAttr}`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "desktop-light.png"),
      fullPage: true,
    });

    // Switch back to dark via console command
    const consoleInput = page.getByLabel("OS command input");
    await consoleInput.fill("theme dark");
    await consoleInput.press("Enter");
    await page.waitForTimeout(200);
    const themeBack = await page.evaluate(
      () => document.documentElement.dataset.theme
    );
    assert(themeBack === "dark", "Console 'theme dark' failed to switch theme");

    // Visit every route
    const routes = [
      "/projects",
      "/projects/moviebook",
      "/projects/grantly",
      "/playground",
      "/intelligence",
      "/journal",
      "/about",
      "/contact",
      "/admin",
    ];
    for (const route of routes) {
      await page.goto(`${BASE_URL}${route}`, { waitUntil: "networkidle" });
      const h1Count = await page.locator("h1").count();
      assert(h1Count >= 1, `Route ${route} missing h1`);
    }

    // 2. Laptop (1280x800)
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(BASE_URL, { waitUntil: "networkidle" });
    await page.waitForTimeout(250);
    const overflowLaptop = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    assert(!overflowLaptop, "Laptop 1280px has horizontal overflow");
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "laptop-dark.png"),
    });

    // 3. Tablet (768x1024)
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto(BASE_URL, { waitUntil: "networkidle" });
    await page.waitForTimeout(250);
    const overflowTablet = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    assert(!overflowTablet, "Tablet 768px has horizontal overflow");
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "tablet-dark.png"),
    });

    // 4. Mobile (390x844)
    const mobile = await browser.newContext({
      viewport: { width: 390, height: 844 },
    });
    const mPage = await mobile.newPage();
    mPage.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    mPage.on("pageerror", (err) => pageErrors.push(err.message));

    await mPage.goto(BASE_URL, { waitUntil: "networkidle" });
    await mPage.waitForTimeout(300);
    const overflowInfoMobile = await mPage.evaluate(() => {
      const vw = window.innerWidth;
      const offenders = [];
      for (const el of document.querySelectorAll("*")) {
        const rect = el.getBoundingClientRect();
        if (rect.right > vw + 1) {
          offenders.push(`${el.tagName}.${el.className} (right=${Math.round(rect.right)} > ${vw})`);
        }
      }
      return {
        overflow: document.documentElement.scrollWidth > vw,
        scrollWidth: document.documentElement.scrollWidth,
        vw,
        offenders: offenders.slice(0, 5),
      };
    });
    assert(
      !overflowInfoMobile.overflow,
      `Mobile 390px has horizontal overflow (${overflowInfoMobile.scrollWidth} > ${overflowInfoMobile.vw}): ${overflowInfoMobile.offenders.join("; ")}`
    );
    await mPage.screenshot({
      path: path.join(SCREENSHOT_DIR, "mobile-dark.png"),
      fullPage: true,
    });

    // Mobile search modal check
    await mPage.getByRole("button", { name: "Open search" }).click();
    await mPage.waitForTimeout(200);
    const mobileDialog = await mPage
      .getByRole("dialog", { name: "Search DHruv OS" })
      .isVisible();
    assert(mobileDialog, "Mobile search dialog failed to open");
    await mPage.keyboard.press("Escape");
    await mPage.waitForTimeout(200);

    // Mobile nav drawer check
    await mPage.getByRole("button", { name: "Open navigation menu" }).click();
    await mPage.waitForTimeout(250);
    const mobileDrawer = await mPage
      .getByRole("dialog", { name: "Navigation Menu" })
      .isVisible();
    assert(mobileDrawer, "Mobile navigation drawer failed to open");

    assert(consoleErrors.length === 0, `Console errors: ${consoleErrors.join(" | ")}`);
    assert(pageErrors.length === 0, `Page errors: ${pageErrors.join(" | ")}`);
    assert(
      failedRequests.length === 0,
      `Failed HTTP requests: ${failedRequests.join(" | ")}`
    );

    console.log("PHASE1_BROWSER_QA_PASSED");
    console.log(`Screenshots saved in: ${SCREENSHOT_DIR}`);
  } catch (err) {
    console.error("BROWSER QA ERROR:", err);
    console.error("SERVER LOGS:\n", serverLogs);
    process.exitCode = 1;
  } finally {
    if (browser) await browser.close();
    server.kill();
  }
}

run();
