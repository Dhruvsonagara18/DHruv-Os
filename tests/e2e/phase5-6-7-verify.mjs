import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const PORT = 3103;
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
      // Wait for Next.js server
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Server at ${url} failed health check`);
}

function assert(condition, message) {
  if (!condition) throw new Error(`ASSERTION FAILED: ${message}`);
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

  let browser;
  try {
    await waitForServer(BASE_URL);

    // 1. Security Headers Verification
    const headerRes = await fetch(BASE_URL);
    assert(
      headerRes.headers.get("x-frame-options") === "DENY",
      "Missing X-Frame-Options: DENY"
    );
    assert(
      headerRes.headers.get("x-content-type-options") === "nosniff",
      "Missing X-Content-Type-Options: nosniff"
    );
    assert(
      Boolean(headerRes.headers.get("content-security-policy")),
      "Missing Content-Security-Policy header"
    );

    // 2. Health & Assistant Graceful Degradation Check
    const health = await (await fetch(`${BASE_URL}/api/health`)).json();
    assert(health.phase === 7 && health.status === "ok", "Unexpected health phase");

    const assistantGet = await (await fetch(`${BASE_URL}/api/assistant`)).json();
    assert(assistantGet.available === false, "Assistant should report unavailable without key");

    const assistantPost = await fetch(`${BASE_URL}/api/assistant`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "user", content: "Hello" }] }),
    });
    assert(assistantPost.status === 503, "Expected 503 when AI key unconfigured");

    // 3. Browser QA across Playground, Intelligence, and Assistant Drawer
    browser = await chromium.launch({ headless: true, executablePath: CHROME_PATH });
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));

    // Playground: Algorithm Visualizer
    await page.goto(`${BASE_URL}/playground`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Dijkstra/i }).click();
    await page.getByRole("button", { name: "Step", exact: true }).click();
    await page.waitForTimeout(150);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "phase5-algo-dijkstra.png"),
    });

    // Playground: Data Structure Lab
    await page.getByRole("tab", { name: "Data Structure Lab" }).click();
    await page.getByRole("button", { name: /Binary Search Tree/i }).click();
    await page.waitForTimeout(150);
    assert(
      await page.getByText("In-order traversal").isVisible(),
      "BST in-order output missing"
    );

    // Playground: Isolated SQL Laboratory
    await page.getByRole("tab", { name: "SQL Laboratory" }).click();
    await page.waitForTimeout(800);
    assert(
      await page.getByText("CS201").first().isVisible(),
      "SQLite WASM sandbox initial query did not render CS201"
    );
    await page.getByRole("button", { name: "INSERT" }).click();
    await page.waitForTimeout(250);
    assert(
      await page.getByRole("cell", { name: "Kabir Joshi" }).isVisible(),
      "SQLite WASM INSERT test failed"
    );
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "phase5-sql-sandbox.png"),
    });

    // Developer Intelligence
    await page.goto(`${BASE_URL}/intelligence`, { waitUntil: "networkidle" });
    await page.waitForTimeout(400);
    assert(
      await page.getByRole("heading", { name: "Engineering Telemetry" }).isVisible(),
      "Intelligence heading missing"
    );
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "phase6-intelligence.png"),
    });

    // AI Assistant Drawer
    await page.getByRole("button", { name: "Open AI Portfolio Assistant" }).click();
    await page.waitForTimeout(300);
    assert(
      await page.getByText("AI Provider Not Configured").isVisible(),
      "AI Assistant unconfigured state missing"
    );
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "phase6-assistant-drawer.png"),
    });
    await page.getByRole("button", { name: "Close AI Assistant" }).click();

    // Mobile 390px overflow verification
    await page.setViewportSize({ width: 390, height: 844 });
    for (const r of ["/", "/playground", "/intelligence"]) {
      await page.goto(`${BASE_URL}${r}`, { waitUntil: "networkidle" });
      await page.waitForTimeout(250);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      assert(!overflow, `Mobile 390px overflow on ${r}`);
    }

    assert(consoleErrors.length === 0, `Console errors: ${consoleErrors.join(" | ")}`);
    assert(pageErrors.length === 0, `Page errors: ${pageErrors.join(" | ")}`);

    console.log("PHASE5_6_7_BROWSER_QA_PASSED");
  } catch (err) {
    console.error("PHASE5_6_7 QA ERROR:", err);
    console.error("SERVER LOGS:\n", serverLogs);
    process.exitCode = 1;
  } finally {
    if (browser) await browser.close();
    server.kill();
  }
}

run();
