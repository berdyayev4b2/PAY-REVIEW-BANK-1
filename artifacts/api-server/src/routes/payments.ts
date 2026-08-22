import { Router, type IRouter } from "express";
import Stripe from "stripe";

const router: IRouter = Router();

const stripeSecretKey = process.env["STRIPE_SECRET_KEY"];

if (!stripeSecretKey) {
  throw new Error("STRIPE_SECRET_KEY environment variable is required");
}

const stripe = new Stripe(stripeSecretKey, {
  apiVersion: "2026-04-22.dahlia",
});

function originForRequest(req: { headers: Record<string, unknown> }): string {
  const replitDomains = process.env["REPLIT_DOMAINS"]?.split(",")[0];
  const host =
    (req.headers["x-forwarded-host"] as string | undefined) ??
    (req.headers["host"] as string | undefined);
  const proto =
    (req.headers["x-forwarded-proto"] as string | undefined) ?? "https";
  if (replitDomains) return `https://${replitDomains}`;
  if (host) return `${proto}://${host}`;
  return "https://example.com";
}

router.post("/payments/checkout", async (req, res) => {
  try {
    const amount = Number(req.body?.amount);
    const returnUrl =
      typeof req.body?.returnUrl === "string" ? req.body.returnUrl : "";

    if (!Number.isFinite(amount) || amount < 50) {
      return res
        .status(400)
        .json({ error: "amount must be an integer >= 50 (cents)" });
    }

    const origin = originForRequest(req);
    const encodedReturn = encodeURIComponent(returnUrl);
    const successUrl = `${origin}/api/payments/return?status=success&session_id={CHECKOUT_SESSION_ID}&return_url=${encodedReturn}`;
    const cancelUrl = `${origin}/api/payments/return?status=cancel&return_url=${encodedReturn}`;

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: Math.round(amount),
            product_data: {
              name: "PayReview — Add funds",
              description: "Top up your PayReview wallet balance",
            },
          },
        },
      ],
      success_url: successUrl,
      cancel_url: cancelUrl,
    });

    if (!session.url) {
      throw new Error("Stripe did not return a checkout URL");
    }

    return res.json({ url: session.url, sessionId: session.id });
  } catch (err) {
    req.log.error({ err }, "Failed to create checkout session");
    return res.status(500).json({ error: "Failed to create checkout session" });
  }
});

router.get("/payments/session/:id", async (req, res) => {
  try {
    const session = await stripe.checkout.sessions.retrieve(req.params.id);
    res.json({
      paid: session.payment_status === "paid",
      amount: session.amount_total ?? 0,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to retrieve checkout session");
    res.status(500).json({ error: "Failed to retrieve checkout session" });
  }
});

router.get("/payments/return", (req, res) => {
  const status = String(req.query["status"] ?? "");
  const sessionId = String(req.query["session_id"] ?? "");
  const rawReturn = String(req.query["return_url"] ?? "");
  let deepLink = "";
  if (rawReturn) {
    const sep = rawReturn.includes("?") ? "&" : "?";
    deepLink = `${rawReturn}${sep}status=${encodeURIComponent(status)}${
      sessionId ? `&session_id=${encodeURIComponent(sessionId)}` : ""
    }`;
  }
  const redirectScript = deepLink
    ? `<script>setTimeout(function(){window.location.replace(${JSON.stringify(deepLink)});},250);</script>`
    : "";
  res
    .type("html")
    .send(`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>PayReview</title>
<style>
  :root { color-scheme: dark; }
  html, body { margin: 0; padding: 0; height: 100%; background: #0a0f0d; color: #e6f4ef; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
  .wrap { min-height: 100%; display: flex; align-items: center; justify-content: center; padding: 24px; }
  .card { max-width: 360px; width: 100%; background: #11201b; border: 1px solid #1f3a32; border-radius: 24px; padding: 32px; text-align: center; }
  .icon { width: 64px; height: 64px; margin: 0 auto 16px; border-radius: 32px; background: ${status === "success" ? "#10b981" : "#374151"}; display: flex; align-items: center; justify-content: center; font-size: 28px; color: #06150f; font-weight: 700; }
  h1 { font-size: 22px; margin: 0 0 8px; font-weight: 600; }
  p { color: #94a3a0; margin: 0 0 24px; line-height: 1.4; font-size: 15px; }
  code { background: #0a1714; color: #6ee7b7; padding: 4px 8px; border-radius: 6px; font-size: 12px; }
</style>
</head>
<body>
  <div class="wrap">
    <div class="card">
      <div class="icon">${status === "success" ? "✓" : "×"}</div>
      <h1>${status === "success" ? "Payment received" : "Payment cancelled"}</h1>
      <p>${status === "success" ? "Your funds will appear in PayReview shortly. You can close this window and return to the app." : "No charge was made. Return to PayReview to try again."}</p>
      ${sessionId ? `<code>${sessionId.slice(0, 24)}…</code>` : ""}
    </div>
  </div>
  ${redirectScript}
</body>
</html>`);
});

export default router;
