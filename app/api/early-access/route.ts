import { NextResponse } from "next/server"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(req: Request) {
  let body: { email?: unknown; website?: unknown }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 })
  }

  // Honeypot filled in => bot. Pretend success so it learns nothing.
  if (typeof body.website === "string" && body.website.length > 0) {
    return NextResponse.json({ ok: true })
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : ""
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 })
  }

  // Forward signups to any service that accepts a JSON webhook
  // (Zapier, Make, Google Sheets script, Formspree, your own API...).
  const webhook = process.env.EARLY_ACCESS_WEBHOOK_URL
  if (webhook) {
    try {
      const res = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "codiv-coming-soon", createdAt: new Date().toISOString() }),
      })
      if (!res.ok) throw new Error(`Webhook responded ${res.status}`)
    } catch (err) {
      console.error("[early-access] webhook failed", err)
      return NextResponse.json({ error: "Couldn't save your email. Please try again." }, { status: 502 })
    }
  } else {
    // No storage configured yet: at least keep it in the server logs.
    console.log("[early-access] signup:", email)
  }

  return NextResponse.json({ ok: true })
}
