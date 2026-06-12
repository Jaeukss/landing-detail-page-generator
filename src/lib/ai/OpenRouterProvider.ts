import type { z } from "zod";
import type { AIProvider } from "./AIProvider";
import {
  DEFAULT_OPENROUTER_MODEL,
  MODEL_REGISTRY,
  findModelConfig,
  parseMaxOutputTokens,
} from "./modelRegistry";
import {
  combineTokenUsages,
  tokenUsageFromProviderUsage,
  type ProviderTokenUsage,
  type TokenUsage,
} from "../logs/tokenUsageLogger";
import { buildDetailPagePrompt } from "../prompts/detailPagePrompt";
import { buildImageAnalysisPrompt } from "../prompts/imageAnalysisPrompt";
import { buildLandingPagePrompt } from "../prompts/landingPagePrompt";
import type {
  AnalyzeImageInput,
  GeneratePageInput,
} from "../schemas/generationInput.schema";
import {
  ImageAnalysisSchema,
  type ImageAnalysis,
} from "../schemas/imageAnalysis.schema";
import {
  LandingPageSchema,
  type LandingPageJSON,
} from "../schemas/landingPage.schema";
import {
  DetailPageSchema,
  type DetailPageJSON,
} from "../schemas/detailPage.schema";

const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";
const DEFAULT_TEMPERATURE = 0.4;

type OpenRouterProviderOptions = {
  apiKey?: string;
  modelId?: string;
  maxOutputTokens?: number;
  temperature?: number;
  supportsVision?: boolean;
};

type ChatMessageContent =
  | string
  | Array<
      | {
          type: "text";
          text: string;
        }
      | {
          type: "image_url";
          image_url: {
            url: string;
          };
        }
    >;

type ChatMessage = {
  role: "system" | "user";
  content: ChatMessageContent;
};

type OpenRouterChatResponse = {
  choices?: Array<{
    message?: {
      content?: string | null;
    };
  }>;
  usage?: ProviderTokenUsage;
  error?: {
    message?: string;
  };
};

export class OpenRouterProvider implements AIProvider {
  private readonly apiKey: string | undefined;
  private readonly modelId: string;
  private readonly maxOutputTokens: number;
  private readonly temperature: number;
  private readonly supportsVision: boolean;
  private readonly tokenUsages: TokenUsage[] = [];

  constructor(options: OpenRouterProviderOptions = {}) {
    this.apiKey = options.apiKey ?? process.env.OPENROUTER_API_KEY;
    this.modelId =
      options.modelId ?? process.env.OPENROUTER_MODEL ?? DEFAULT_OPENROUTER_MODEL;
    this.maxOutputTokens =
      options.maxOutputTokens ??
      parseMaxOutputTokens(process.env.MAX_OUTPUT_TOKENS);
    this.temperature = options.temperature ?? DEFAULT_TEMPERATURE;
    this.supportsVision =
      options.supportsVision ?? findModelConfig(this.modelId)?.supportsVision ?? false;
  }

  async analyzeImage(input: AnalyzeImageInput): Promise<ImageAnalysis> {
    return this.requestJson(
      buildImageAnalysisPrompt(input),
      input.images,
      ImageAnalysisSchema,
    );
  }

  async generateLandingPage(input: GeneratePageInput): Promise<LandingPageJSON> {
    return this.requestJson(
      buildLandingPagePrompt(input),
      input.generationInput.images,
      LandingPageSchema,
    );
  }

  async generateDetailPage(input: GeneratePageInput): Promise<DetailPageJSON> {
    return this.requestJson(
      buildDetailPagePrompt(input),
      input.generationInput.images,
      DetailPageSchema,
    );
  }

  getTokenUsage(): TokenUsage {
    return combineTokenUsages(
      this.tokenUsages,
      MODEL_REGISTRY["openrouter/free"].provider,
      this.modelId,
    );
  }

  private async requestJson<T>(
    prompt: string,
    images: Array<{ dataUrl?: string; url?: string }>,
    schema: z.ZodSchema<T>,
  ): Promise<T> {
    if (!this.apiKey) {
      throw new Error("OPENROUTER_API_KEY is required for OpenRouterProvider.");
    }

    const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: this.modelId,
        messages: this.buildMessages(prompt, images),
        temperature: this.temperature,
        max_tokens: this.maxOutputTokens,
        response_format: {
          type: "json_object",
        },
      }),
    });

    const body = await readOpenRouterBody(response);

    if (!response.ok) {
      const message = body.error?.message ?? response.statusText;
      throw new Error(`OpenRouter request failed (${response.status}): ${message}`);
    }

    this.tokenUsages.push(
      tokenUsageFromProviderUsage(
        body.usage,
        MODEL_REGISTRY["openrouter/free"].provider,
        this.modelId,
      ),
    );

    const content = body.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("OpenRouter response did not include message content.");
    }

    return schema.parse(parseJsonContent(content));
  }

  private buildMessages(
    prompt: string,
    images: Array<{ dataUrl?: string; url?: string }>,
  ): ChatMessage[] {
    return [
      {
        role: "system",
        content:
          "Return valid JSON only. Do not return Markdown. Do not return HTML.",
      },
      {
        role: "user",
        content: this.supportsVision ? buildVisionContent(prompt, images) : prompt,
      },
    ];
  }
}

async function readOpenRouterBody(
  response: Response,
): Promise<OpenRouterChatResponse> {
  try {
    return (await response.json()) as OpenRouterChatResponse;
  } catch {
    return {
      error: {
        message: "OpenRouter returned a non-JSON response.",
      },
    };
  }
}

function parseJsonContent(content: string): unknown {
  try {
    return JSON.parse(content);
  } catch {
    throw new Error("OpenRouter response content was not valid JSON.");
  }
}

function buildVisionContent(
  prompt: string,
  images: Array<{ dataUrl?: string; url?: string }>,
): ChatMessageContent {
  const content: Exclude<ChatMessageContent, string> = [
    {
      type: "text",
      text: prompt,
    },
  ];

  for (const image of images) {
    const imageUrl = image.dataUrl ?? image.url;

    if (imageUrl) {
      content.push({
        type: "image_url",
        image_url: {
          url: imageUrl,
        },
      });
    }
  }

  return content;
}
