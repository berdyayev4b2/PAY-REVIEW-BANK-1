import { createHmac, timingSafeEqual } from "node:crypto";
import { Router } from "express";

const router = Router();

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "";
const SESSION_SECRET = process.env.SESSION_SECRET ?? "dev-secret-fallback";

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

function signToken(email: string): string {
  const payload = `${email}:${Date.now() + TOKEN_TTL_MS}`;
  const sig = createHmac("sha256", SESSION_SECRET).update(payload).digest("hex");
  return Buffer.from(`${payload}:${sig}`).toString("base64url");
}

function verifyToken(token: string): { valid: boolean; email?: string } {
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const parts = decoded.split(":");
    if (parts.length !== 3) return { valid: false };
    const [email, expiresStr, sig] = parts;
    const payload = `${email}:${expiresStr}`;
    const expected = createHmac("sha256", SESSION_SECRET).update(payload).digest("hex");
    const sigBuf = Buffer.from(sig, "hex");
    const expBuf = Buffer.from(expected, "hex");
    if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
      return { valid: false };
    }
    if (Date.now() > Number(expiresStr)) return { valid: false };
    return { valid: true, email };
  } catch {
    return { valid: false };
  }
}

/** POST /api/admin/auth/login */
router.post("/login", (req, res) => {
  const { email, password } = req.body as { email?: string; password?: string };

  if (!email || !password) {
    res.status(400).json({ error: "email and password required" });
    return;
  }

  const emailMatch =
    ADMIN_EMAIL.length > 0 &&
    email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase();

  const passwordMatch =
    ADMIN_PASSWORD.length > 0 &&
    password === ADMIN_PASSWORD;

  if (!emailMatch || !passwordMatch) {
    req.log.warn({ email }, "Admin login attempt failed");
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const token = signToken(email.trim().toLowerCase());
  req.log.info({ email }, "Admin login success");
  res.json({ ok: true, token });
});

/** POST /api/admin/auth/verify */
router.post("/verify", (req, res) => {
  const { token } = req.body as { token?: string };
  if (!token) { res.status(400).json({ error: "token required" }); return; }
  const result = verifyToken(token);
  if (!result.valid) { res.status(401).json({ error: "Invalid or expired token" }); return; }
  res.json({ ok: true, email: result.email });
});

export default router;
export { verifyToken };
