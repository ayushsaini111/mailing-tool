// src/app/api/blocks/route.js
import { NextResponse } from "next/server";
import { loadTemplates } from "@/services/templatesService.server";

export async function GET() {
  try {
    const blocks = await loadTemplates();
    return NextResponse.json(blocks);
  } catch (err) {
    console.error("blocks route error", err);
    return NextResponse.json({ message: "Failed to load templates" }, { status: 500 });
  }
}
