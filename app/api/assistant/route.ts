import { streamText } from "ai";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { buildVerifiedKnowledgePrompt } from "@/lib/ai/knowledge";
import {
  getAiProviderStatus,
  resolveLanguageModel,
} from "@/lib/ai/provider";
import { checkRateLimit } from "@/lib/utils/rate-limit";

const assistantRequestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(1500),
      })
    )
    .min(1)
    .max(12),
});

export async function GET() {
  const status = getAiProviderStatus();
  return NextResponse.json({
    available: status.configured,
    provider: status.provider,
    model: status.model,
  });
}

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";

  const limit = checkRateLimit("assistant", ip, 12, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: "Assistant rate limit reached. Please wait a few minutes.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      }
    );
  }

  const status = getAiProviderStatus();
  const model = resolveLanguageModel();
  if (!status.configured || !model) {
    return NextResponse.json(
      {
        available: false,
        error:
          "AI Portfolio Assistant is disabled because no server model API key is configured. The rest of DHruv OS operates normally.",
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = assistantRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a concise question (1–1500 characters)." },
      { status: 400 }
    );
  }

  try {
    const systemPrompt = await buildVerifiedKnowledgePrompt();
    const result = streamText({
      model,
      system: systemPrompt,
      messages: parsed.data.messages,
      maxOutputTokens: 600,
      temperature: 0.2,
    });

    return result.toTextStreamResponse();
  } catch {
    return NextResponse.json(
      {
        error: "Unable to generate a response from the configured AI provider.",
      },
      { status: 502 }
    );
  }
}
