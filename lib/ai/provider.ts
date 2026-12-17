import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAI } from "@ai-sdk/openai";

export type AiProviderKind = "google" | "openai";

export interface AiProviderStatus {
  configured: boolean;
  provider: AiProviderKind;
  model: string;
}

export function getAiProviderStatus(): AiProviderStatus {
  const rawProvider = process.env.AI_PROVIDER?.trim().toLowerCase();
  const provider: AiProviderKind = rawProvider === "openai" ? "openai" : "google";
  const model =
    process.env.AI_MODEL?.trim() ||
    (provider === "openai" ? "gpt-4o-mini" : "gemini-2.5-flash");

  const key =
    provider === "openai"
      ? process.env.OPENAI_API_KEY?.trim()
      : process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim();

  return {
    configured: Boolean(key && key.length > 10),
    provider,
    model,
  };
}

export function resolveLanguageModel() {
  const status = getAiProviderStatus();
  if (!status.configured) return null;

  if (status.provider === "openai") {
    const openai = createOpenAI({
      apiKey: process.env.OPENAI_API_KEY?.trim(),
    });
    return openai(status.model);
  }

  const google = createGoogleGenerativeAI({
    apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim(),
  });
  return google(status.model);
}
