import { TokenUsageSchema, type TokenUsage } from "../schemas/tokenUsage.schema";

export type { TokenUsage };

export type ProviderTokenUsage = {
  prompt_tokens?: number;
  completion_tokens?: number;
  total_tokens?: number;
};

export function createUnknownTokenUsage(provider: string, model: string): TokenUsage {
  return TokenUsageSchema.parse({
    promptTokens: null,
    completionTokens: null,
    totalTokens: null,
    estimatedCost: null,
    provider,
    model,
    source: "unknown",
  });
}

export function tokenUsageFromProviderUsage(
  usage: ProviderTokenUsage | undefined,
  provider: string,
  model: string,
): TokenUsage {
  if (!usage) {
    return createUnknownTokenUsage(provider, model);
  }

  const promptTokens = normalizeTokenCount(usage.prompt_tokens);
  const completionTokens = normalizeTokenCount(usage.completion_tokens);
  const totalTokens = normalizeTokenCount(usage.total_tokens);

  if (promptTokens === null && completionTokens === null && totalTokens === null) {
    return createUnknownTokenUsage(provider, model);
  }

  return TokenUsageSchema.parse({
    promptTokens,
    completionTokens,
    totalTokens,
    estimatedCost: null,
    provider,
    model,
    source: "api_response",
  });
}

export function combineTokenUsages(
  usages: TokenUsage[],
  provider: string,
  model: string,
): TokenUsage {
  const apiUsages = usages.filter((usage) => usage.source === "api_response");

  if (apiUsages.length === 0) {
    return createUnknownTokenUsage(provider, model);
  }

  return TokenUsageSchema.parse({
    promptTokens: sumNullableField(apiUsages, "promptTokens"),
    completionTokens: sumNullableField(apiUsages, "completionTokens"),
    totalTokens: sumNullableField(apiUsages, "totalTokens"),
    estimatedCost: null,
    provider,
    model,
    source: "api_response",
  });
}

export function logTokenUsage(usage: TokenUsage): TokenUsage {
  const parsed = TokenUsageSchema.parse(usage);

  if (process.env.ENABLE_TOKEN_LOGGING === "true") {
    console.info("token_usage", JSON.stringify(parsed));
  }

  return parsed;
}

function normalizeTokenCount(value: number | undefined): number | null {
  return typeof value === "number" && Number.isInteger(value) && value >= 0
    ? value
    : null;
}

function sumNullableField(
  usages: TokenUsage[],
  field: "promptTokens" | "completionTokens" | "totalTokens",
): number | null {
  let total = 0;

  for (const usage of usages) {
    if (usage[field] === null) {
      return null;
    }

    total += usage[field];
  }

  return total;
}
