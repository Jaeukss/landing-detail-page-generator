export type ModelConfig = {
  provider: "mock" | "openrouter" | "gemini";
  modelId: string;
  supportsVision: boolean;
  supportsJson: boolean;
  costTier: "free" | "low" | "paid";
  maxOutputTokens: number;
};

export const MODEL_REGISTRY = {
  mock: {
    provider: "mock",
    modelId: "mock/local-json-v1",
    supportsVision: false,
    supportsJson: true,
    costTier: "free",
    maxOutputTokens: 1800,
  },
  "openrouter/free": {
    provider: "openrouter",
    modelId: "openrouter/free",
    supportsVision: false,
    supportsJson: true,
    costTier: "free",
    maxOutputTokens: 1800,
  },
  gemini: {
    provider: "gemini",
    modelId: "gemini/placeholder",
    supportsVision: false,
    supportsJson: true,
    costTier: "paid",
    maxOutputTokens: 1800,
  },
} as const satisfies Record<string, ModelConfig>;

export type RegisteredModelKey = keyof typeof MODEL_REGISTRY;

export const DEFAULT_PROVIDER = "mock";
export const DEFAULT_OPENROUTER_MODEL = MODEL_REGISTRY["openrouter/free"].modelId;

export function findModelConfig(modelId: string): ModelConfig | undefined {
  return Object.values(MODEL_REGISTRY).find((config) => config.modelId === modelId);
}

export function parseMaxOutputTokens(
  value: string | undefined,
  fallback = MODEL_REGISTRY["openrouter/free"].maxOutputTokens,
): number {
  if (!value) {
    return fallback;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}
