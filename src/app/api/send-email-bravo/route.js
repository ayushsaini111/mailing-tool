// src/app/api/send-email-bravo/route.js
import axios from "axios";

export async function POST(req) {
  try {
    const body = await req.json();
    const { email, subject, senderEmail, html } = body;
    if (!email || !html) {
      return new Response(JSON.stringify({ message: "Missing email or html" }), { status: 400 });
    }

    const BREVO_API_KEY = process.env.BREVO_API_KEY || process.env.SENDINBLUE_API_KEY;
    if (!BREVO_API_KEY) {
      return new Response(JSON.stringify({ message: "Server missing BREVO_API_KEY" }), { status: 500 });
    }

    const payload = {
      sender: { name: "Oryvia", email: senderEmail || "info@oryvia.in" },
      to: [{ email }],
      subject: subject || "Message from Oryvia",
      htmlContent: html
    };

    const resp = await axios.post("https://api.brevo.com/v3/smtp/email", payload, {
      headers: { "api-key": BREVO_API_KEY, "Content-Type": "application/json" }
    });

    return new Response(JSON.stringify({ ok: true, data: resp.data }), { status: 200 });
  } catch (err) {
    if (err?.response) {
      return new Response(JSON.stringify({ message: err.response.data }), { status: err.response.status || 500 });
    }
    console.error("send-email error:", err);
    return new Response(JSON.stringify({ message: String(err) }), { status: 500 });
  }
}
