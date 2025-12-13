// src/lib/apiClient.js
export async function sendEmail({ email, subject, senderEmail, html }) {
  const res = await fetch("/api/send-email-bravo", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, subject, senderEmail, html }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `Status ${res.status}`);
  }
  return res.json();
}

export async function fetchBlocks(fetchUrl = "/api/blocks") {
  const res = await fetch(fetchUrl);
  if (!res.ok) throw new Error("Failed to fetch blocks");
  const data = await res.json();
  return Array.isArray(data) ? data : (data.blocks || []);
}
