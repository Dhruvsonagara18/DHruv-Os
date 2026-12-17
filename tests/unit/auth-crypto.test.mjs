import assert from "node:assert/strict";
import test from "node:test";
import bcrypt from "bcryptjs";
import { jwtVerify, SignJWT } from "jose";

test("bcryptjs hashes and verifies passwords correctly", async () => {
  const hash = await bcrypt.hash("dhruv-os-secret-pass", 10);
  assert.equal(await bcrypt.compare("dhruv-os-secret-pass", hash), true);
  assert.equal(await bcrypt.compare("wrong-pass", hash), false);
});

test("HS256 JWT signs and rejects tampered tokens", async () => {
  const secret = new TextEncoder().encode("test-secret-key-minimum-16-chars");
  const token = await new SignJWT({
    email: "owner@example.com",
    name: "Dhruv Sonagara",
    role: "ADMIN",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject("admin-1")
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(secret);

  const verified = await jwtVerify(token, secret, { algorithms: ["HS256"] });
  assert.equal(verified.payload.sub, "admin-1");
  assert.equal(verified.payload.role, "ADMIN");

  const wrongSecret = new TextEncoder().encode("different-secret-key-16-chars");
  await assert.rejects(() =>
    jwtVerify(token, wrongSecret, { algorithms: ["HS256"] })
  );
});
