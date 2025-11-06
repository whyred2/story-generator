import { NextRequest, NextResponse } from "next/server";
import { generateStories } from "@/lib/llmClient";

export async function POST(req: NextRequest) {
  try {
    const { userMessage } = await req.json();

    if (typeof userMessage !== "string") {
      return NextResponse.json(
        { error: "userMessage required" },
        {
          status: 400,
        }
      );
    }

    const trimmed = userMessage.trim().slice(0, 250);

    if (trimmed.length === 0) {
      return NextResponse.json(
        { error: "userMessage cannot be empty" },
        {
          status: 400,
        }
      );
    }

    const data = await generateStories(trimmed);

    return NextResponse.json({ ok: true, data });
  } catch (e) {
    const errorMessage =
      e instanceof Error ? e.message : "Failed to generate stories";
    console.error("API Error:", e);
    return NextResponse.json(
      { ok: false, error: errorMessage },
      {
        status: 500,
      }
    );
  }
}
