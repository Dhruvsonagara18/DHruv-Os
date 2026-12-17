import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const PORT = 3100;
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
      // Wait for Next.js server startup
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
  const failedRequests = [];

  let browser;
  try {
    await waitForServer(BASE_URL);
    browser = await chromium.launch({ headless: true, executablePath: CHROME_PATH });
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const page = await context.newPage();

    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("response", (res) => {
      if (res.status() >= 400 && !res.url().includes("favicon")) {
        // Intentional 400 test on /api/contact is expected once
        if (!(res.url().includes("/api/contact") && res.status() === 400)) {
          failedRequests.push(`${res.status()} ${res.url()}`);
        }
      }
    });

    // 1. Project Index & Filter
    await page.goto(`${BASE_URL}/projects`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Live Deployment" }).click();
    await page.waitForTimeout(150);
    assert(
      await page.getByRole("heading", { name: "GRANTLY" }).isVisible(),
      "GRANTLY filter failed"
    );
    await page.getByRole("button", { name: "All Projects" }).click();

    // 2. MovieBook Case Study + React Flow Canvas
    await page.goto(`${BASE_URL}/projects/moviebook`, { waitUntil: "networkidle" });
    await page.waitForTimeout(600);
    const rfVisible = await page.locator(".react-flow").isVisible();
    assert(rfVisible, "React Flow diagram not visible on /projects/moviebook");
    await page.getByRole("button", { name: "DATABASE" }).click();
    await page.waitForTimeout(150);
    await page.getByRole("button", { name: "Reset Diagram" }).click();
    await page.waitForTimeout(150);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "phase2-moviebook.png"),
    });

    // 3. Developer Intelligence
    await page.goto(`${BASE_URL}/intelligence`, { waitUntil: "networkidle" });
    assert(
      await page.getByText("Live GitHub API Sync Not Yet Connected").isVisible(),
      "Intelligence fallback state missing"
    );

    // 4. Journal Index & Article Reader
    await page.goto(`${BASE_URL}/journal`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Systems" }).click();
    await page.waitForTimeout(150);
    assert(
      await page.getByText("Sandboxing an Interactive SQL Playground").isVisible(),
      "Journal category filter failed"
    );
    await page.goto(`${BASE_URL}/journal/why-dhruv-os-is-database-driven`, {
      waitUntil: "networkidle",
    });
    assert(await page.locator("pre code").first().isVisible(), "Journal code block missing");
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "phase2-journal-article.png"),
    });

    // 5. Contact Form Validation (client + server API) & Submission
    await page.goto(`${BASE_URL}/contact`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Validate & Submit/i }).click();
    await page.waitForTimeout(200);
    assert(
      await page.getByText("Please enter your name").isVisible(),
      "Contact validation error did not render"
    );
    const invalidApiRes = await fetch(`${BASE_URL}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "", email: "bad", subject: "", message: "" }),
    });
    assert(invalidApiRes.status === 400, "Server /api/contact did not reject invalid input with 400");
    await page.getByLabel("Your Name").fill("Test Reviewer");
    await page.getByLabel("Email Address").fill("reviewer@example.com");
    await page.getByLabel("Subject").fill("Phase 2 Verification");
    await page
      .getByLabel("Message")
      .fill("Testing validated server intake for DHruv OS Phase 2.");
    await page.getByRole("button", { name: /Validate & Submit/i }).click();
    await page.waitForTimeout(300);
    assert(
      await page.getByText("Intake Validated").isVisible(),
      "Contact submission success state did not render"
    );
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "phase2-contact-success.png"),
    });

    // 6. Mobile overflow check on new pages
    await page.setViewportSize({ width: 390, height: 844 });
    for (const r of ["/projects/moviebook", "/intelligence", "/journal", "/contact"]) {
      await page.goto(`${BASE_URL}${r}`, { waitUntil: "networkidle" });
      await page.waitForTimeout(250);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      assert(!overflow, `Mobile 390px horizontal overflow on ${r}`);
    }

    assert(consoleErrors.length === 0, `Console errors: ${consoleErrors.join(" | ")}`);
    assert(pageErrors.length === 0, `Page errors: ${pageErrors.join(" | ")}`);
    assert(failedRequests.length === 0, `Failed HTTP: ${failedRequests.join(" | ")}`);

    console.log("PHASE2_BROWSER_QA_PASSED");
  } catch (err) {
    console.error("PHASE2 QA ERROR:", err);
    console.error("SERVER LOGS:\n", serverLogs);
    process.exitCode = 1;
  } finally {
    if (browser) await browser.close();
    server.kill();
  }
}

run();
