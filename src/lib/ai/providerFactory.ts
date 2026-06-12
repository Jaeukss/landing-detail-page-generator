import type { AIProvider } from "./AIProvider";
import { GeminiProvider } from "./GeminiProvider";
import { MockProvider } from "./MockProvider";
import { OpenRouterProvider } from "./OpenRouterProvider";
import {
  DEFAULT_OPENROUTER_MODEL,
  DEFAULT_PROVIDER,
  MODEL_REGISTRY,
} from "./modelRegistry";

export type AIProviderName = "mock" | "openrouter" | "gemini";

export function createAIProvider(): AIProvider {
  const providerName = getConfiguredProviderName();

  if (providerName === "mock") {
    return new MockProvider();
  }

  if (providerName === "openrouter") {
    return new OpenRouterProvider();
  }

  if (providerName === "gemini") {
    return new GeminiProvider();
  }

  throw new Error(`Unsupported AI provider: ${providerName}`);
}

export function getConfiguredProviderName(): AIProviderName {
  const rawProvider = process.env.AI_PROVIDER ?? DEFAULT_PROVIDER;

  if (
    rawProvider === "mock" ||
    rawProvider === "openrouter" ||
    rawProvider === "gemini"
  ) {
    return rawProvider;
  }

  throw new Error(
    `Unsupported AI_PROVIDER value: ${rawProvider}. Expected mock, openrouter, or gemini.`,
  );
}

export function getConfiguredModelId(providerName = getConfiguredProviderName()): string {
  if (providerName === "mock") {
    return MODEL_REGISTRY.mock.modelId;
  }

  if (providerName === "openrouter") {
    return process.env.OPENROUTER_MODEL ?? DEFAULT_OPENROUTER_MODEL;
  }

  return process.env.GEMINI_MODEL || MODEL_REGISTRY.gemini.modelId;
}
