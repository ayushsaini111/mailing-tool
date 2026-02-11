// src/lib/emailBuilder.js
export function escapeHtml(s = "") {
  return String(s).replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
}

/**
 * buildHtml
 * - blocks: array of blocks like { type: "h1"|"h3"|"p"|"ul"|"cta", content, items, link, text }
 * - logoUrl: url string
 * - footerNote: string
 */
export function buildHtml({ blocks = [], logoUrl = "https://coming-soon-wine-ten.vercel.app/fulllogo.png", footerNote = "" } = {}) {
  // NOTE: email clients often ignore external fonts; keep fallback stack.
  // Responsive rules + CTA behavior for small screens
  const previewCss = `
  @media only screen and (max-width: 480px) {
    .content-table { width: 100% !important; }
    /* Keep CTA centered but do not force full width on mobile */
    .cta-button { box-sizing: border-box; text-align: center !important; }
    img { max-width: 100% !important; height: auto !important; }
    .card-td { padding: 20px !important; }
  }
`;

  // produce inner content from blocks
  const contentHtml = blocks.map((b, idx) => {
    if (b.type === "h1") {
      return `<h1 style="color:#141414;margin:0 0 12px 0;font-size:32px;font-weight:700;line-height:1.1;">${escapeHtml(b.content || "")}</h1>`;
    }

    if (b.type === "h3") {
      return `<h3 style="color:#141414;margin:6px 0 8px 0;font-size:16px;font-weight:600;line-height:1.25;">${escapeHtml(b.content || "")}</h3>`;
    }

    if (b.type === "p") {
      return `<p style="margin:0 0 12px 0;color:#333333;line-height:1.6;">${escapeHtml(b.content || "")}</p>`;
    }

   if (b.type === "ul") {
  const items = (b.items || []).map(i =>
    `<li style="margin-bottom:0;">${escapeHtml(i)}</li>`
  ).join("");

  // check the next block
  const next = blocks[idx + 1];
  const bottomMargin = next && next.type === "ul" ? "0" : "10px";

  return `
    <ul style="
      color:#555555;
      line-height:1.6;
      padding-left:20px;
      margin:0 0 ${bottomMargin} 0;
    ">
      ${items}</ul>`;
}

    if (b.type === "cta") {
      const link = escapeHtml(b.link || "#");
      const text = escapeHtml(b.text || "Click here");
      // Inline styles for email clients + class for responsive preview behavior
      return `<p style="text-align:center;margin:24px 0 24px 0;">
        <a href="${link}" target="_blank" class="cta-button" style="
          background-color: #0360FF;
          color: #ffffff;
          padding: 14px 28px;
          text-decoration: none;
          border-radius: 32px;
          font-weight: 400;
          font-size: 16px;
          display: inline-block;
        ">${text}</a>
      </p>`;
    }

    // fallback: if unknown type but has content, render as paragraph
    if (b.content) {
      return `<p style="margin:0 0 12px 0;color:#333333;line-height:1.6;">${escapeHtml(b.content)}</p>`;
    }
    return "";
  }).join("");

  // full email HTML (table-based, responsive, original spacing)
  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>${previewCss}</style>
</head>
<body style="margin:0;padding:0;background-color:#F5F5F7;font-family: 'Roboto', Arial, sans-serif;">
  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
    <tr>
      <td align="center" style="padding:20px 0;">
        <img src="https://coming-soon-wine-ten.vercel.app/fulllogo.png" alt="Oryvia Logo" width="200" style="display:block;margin:0 auto 0 auto;max-width:100%;height:auto;" />
      </td>
    </tr>

    <tr>
      <td align="center" style="padding:0 15px;">
        <table class="content-table" role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;background-color:#ffffff;border-radius:32px;box-shadow:0 0 10px rgba(0,0,0,0.06);overflow:hidden;">
          <tr>
            <td class="card-td" style="padding:30px;color:#333333;">
              ${contentHtml}
              <p style="margin:0;color:#333333;line-height:1.6;">Best regards,</p>
              <p style="margin:0;color:#333333;line-height:1.6;">The Oryvia Team</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <tr>
      <td align="center" style="padding:20px;font-size:12px;color:#999999;">
        ${footerNote ? `<p style="margin:0 0 8px 0;">${escapeHtml(footerNote)}</p>` : ""}
        &copy; ${new Date().getFullYear()} Oryvia. All rights reserved.
      </td>
    </tr>
  </table>
</body>
</html>`;
}
