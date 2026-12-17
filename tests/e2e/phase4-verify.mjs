import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { SignJWT } from "jose";
import { chromium } from "playwright";

const PORT = 3102;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const TEST_AUTH_SECRET = "phase4-e2e-test-auth-secret-32-chars-min";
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
    env: {
      ...process.env,
      AUTH_SECRET: TEST_AUTH_SECRET,
      NODE_ENV: "production",
    },
  });

  let serverLogs = "";
  server.stdout.on("data", (d) => (serverLogs += d.toString()));
  server.stderr.on("data", (d) => (serverLogs += d.toString()));

  const consoleErrors = [];
  const pageErrors = [];

  let browser;
  try {
    await waitForServer(BASE_URL);

    // 1. Verify all admin API routes return 401 when unauthenticated
    const protectedEndpoints = [
      "/api/admin/profile",
      "/api/admin/education",
      "/api/admin/projects",
      "/api/admin/technologies",
      "/api/admin/experience",
      "/api/admin/achievements",
      "/api/admin/journal",
      "/api/admin/messages",
      "/api/admin/settings",
    ];

    for (const endpoint of protectedEndpoints) {
      const res = await fetch(`${BASE_URL}${endpoint}`);
      assert(
        res.status === 401,
        `Expected 401 on unauthenticated GET ${endpoint}, got ${res.status}`
      );
    }

    // 2. Mint signed HS256 test session cookie and verify authenticated Control Room routes
    const secretKey = new TextEncoder().encode(TEST_AUTH_SECRET);
    const token = await new SignJWT({
      email: "owner@example.com",
      name: "Dhruv Sonagara",
      role: "ADMIN",
    })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject("test-admin-id")
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(secretKey);

    browser = await chromium.launch({ headless: true, executablePath: CHROME_PATH });
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });

    await context.addCookies([
      {
        name: "dhruv_os_session",
        value: token,
        domain: "127.0.0.1",
        path: "/",
        httpOnly: true,
        sameSite: "Lax",
      },
    ]);

    const page = await context.newPage();
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));

    const adminRoutes = [
      ["/admin", "Control Room Overview"],
      ["/admin/profile", "Profile & Public Identity"],
      ["/admin/education", "Add Education Entry"],
      ["/admin/projects", "Create Project"],
      ["/admin/skills", "Skills & Technology Catalog"],
      ["/admin/experience", "Add Verified Experience"],
      ["/admin/journal", "Write Journal Article"],
      ["/admin/messages", "Contact Message Inbox"],
      ["/admin/settings", "Site Settings & Integrations"],
    ];

    for (const [route, expectedText] of adminRoutes) {
      await page.goto(`${BASE_URL}${route}`, { waitUntil: "networkidle" });
      await page.waitForTimeout(200);
      assert(
        !page.url().includes("/admin/login"),
        `Authenticated request to ${route} unexpectedly redirected to login`
      );
      assert(
        await page.getByText(expectedText).first().isVisible(),
        `Expected "${expectedText}" to be visible on ${route}`
      );
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      assert(!overflow, `Desktop overflow on ${route}`);
    }

    await page.goto(`${BASE_URL}/admin`, { waitUntil: "networkidle" });
    await page.waitForTimeout(200);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "phase4-admin-overview.png"),
    });

    await page.goto(`${BASE_URL}/admin/projects`, { waitUntil: "networkidle" });
    await page.waitForTimeout(200);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "phase4-admin-projects.png"),
    });

    assert(consoleErrors.length === 0, `Console errors: ${consoleErrors.join(" | ")}`);
    assert(pageErrors.length === 0, `Page errors: ${pageErrors.join(" | ")}`);

    console.log("PHASE4_BROWSER_QA_PASSED");
  } catch (err) {
    console.error("PHASE4 QA ERROR:", err);
    console.error("SERVER LOGS:\n", serverLogs);
    process.exitCode = 1;
  } finally {
    if (browser) await browser.close();
    server.kill();
  }
}

run();
