import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const PORT = 3101;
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
      // Wait for server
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

    // 1. Verify /api/health reports Phase 3 structured diagnostics
    const healthRes = await fetch(`${BASE_URL}/api/health`);
    const healthJson = await healthRes.json();
    assert(healthJson.status === "ok" && healthJson.phase === 3, "Unexpected /api/health payload");

    // 2. Verify /api/auth/session reports unauthenticated
    const sessionRes = await fetch(`${BASE_URL}/api/auth/session`);
    const sessionJson = await sessionRes.json();
    assert(sessionJson.authenticated === false, "Expected unauthenticated session");

    // 3. Verify /api/contact Zod validation & fallback persistence
    const badContact = await fetch(`${BASE_URL}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "A", email: "invalid", subject: "Hi", message: "short" }),
    });
    assert(badContact.status === 400, "Expected /api/contact 400 for invalid input");

    const okContact = await fetch(`${BASE_URL}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Dhruv Tester",
        email: "tester@example.com",
        subject: "Phase 3 Check",
        message: "Testing Phase 3 contact route validation and persistence mode.",
      }),
    });
    assert(okContact.status === 201, "Expected /api/contact 201 for valid input");

    // 4. Browser check: /admin redirects to /admin/login via proxy.ts
    browser = await chromium.launch({ headless: true, executablePath: CHROME_PATH });
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto(`${BASE_URL}/admin`, { waitUntil: "networkidle" });
    assert(
      page.url().includes("/admin/login"),
      `Expected /admin to redirect to /admin/login, got ${page.url()}`
    );
    assert(
      await page.getByRole("heading", { name: "Administrator Sign In" }).isVisible(),
      "Admin login heading not visible"
    );
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "phase3-admin-login.png"),
    });

    // 5. Verify DB-backed public routes render cleanly
    for (const route of ["/projects", "/projects/moviebook", "/journal", "/about"]) {
      await page.goto(`${BASE_URL}${route}`, { waitUntil: "networkidle" });
      const h1Count = await page.locator("h1").count();
      assert(h1Count >= 1, `Missing h1 on ${route}`);
    }

    assert(consoleErrors.length === 0, `Console errors: ${consoleErrors.join(" | ")}`);
    assert(pageErrors.length === 0, `Page errors: ${pageErrors.join(" | ")}`);

    console.log("PHASE3_BROWSER_QA_PASSED");
  } catch (err) {
    console.error("PHASE3 QA ERROR:", err);
    console.error("SERVER LOGS:\n", serverLogs);
    process.exitCode = 1;
  } finally {
    if (browser) await browser.close();
    server.kill();
  }
}

run();
