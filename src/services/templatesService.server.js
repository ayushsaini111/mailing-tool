// src/services/templatesService.server.js
import fs from "fs/promises";
import path from "path";

export async function loadTemplates() {
  const p = path.join(process.cwd(), "public", "templates", "default.json");
  try {
    const raw = await fs.readFile(p, "utf8");
    return JSON.parse(raw);
  } catch (err) {
    // fallback sample
    return [
      { id: 1, type: "h1", content: "Your Subject Here" },
      { id: 2, type: "p", content: "Hello Ma'am/Sir," },
      { id: 3, type: "p", content: "This is the first paragraph of the email." },
      { id: 4, type: "ul", items: ["Point one", "Point two"] },
      { id: 5, type: "pz", content: "CTA connection paragraph" }
    ];
  }
}
