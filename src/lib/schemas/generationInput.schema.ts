import { z } from "zod";

import { ImageAnalysisSchema } from "./imageAnalysis.schema";

const UnknownTextSchema = z.union([z.literal("unknown"), z.string().min(1)]);

const ImageAssetSchema = z
  .object({
    id: z.string().min(1),
    fileName: z.string().min(1).optional(),
    mimeType: z.string().min(1),
    dataUrl: z.string().min(1).optional(),
    url: z.string().url().optional(),
  })
  .strict()
  .refine((asset) => Boolean(asset.dataUrl || asset.url), {
    message: "Either dataUrl or url is required.",
  });

const UserRequirementsSchema = z
  .object({
    productName: UnknownTextSchema,
    productDescription: UnknownTextSchema,
    targetAudience: UnknownTextSchema,
    tone: UnknownTextSchema,
    primaryGoal: z.enum([
      "lead_capture",
      "purchase",
      "contact",
      "information",
      "unknown",
    ]),
    requiredClaims: z.array(z.string().min(1)),
    forbiddenClaims: z.array(z.string().min(1)),
    ctaLabel: UnknownTextSchema,
  })
  .strict();

const GenerationOptionsSchema = z
  .object({
    maxSections: z.number().int().positive().max(12).optional(),
    maxOutputTokens: z.number().int().positive().optional(),
  })
  .strict();

export const GenerationInputSchema = z
  .object({
    pageType: z.enum(["landing", "detail"]),
    locale: z.string().min(2).default("ko-KR"),
    images: z.array(ImageAssetSchema).min(1),
    userRequirements: UserRequirementsSchema,
    options: GenerationOptionsSchema.default({}),
  })
  .strict();

export const AnalyzeImageInputSchema = GenerationInputSchema.pick({
  locale: true,
  images: true,
  userRequirements: true,
});

export const GeneratePageInputSchema = z
  .object({
    generationInput: GenerationInputSchema,
    imageAnalysis: ImageAnalysisSchema,
    ragContext: z.array(z.string().min(1)).default([]),
  })
  .strict();

export type GenerationInput = z.infer<typeof GenerationInputSchema>;
export type AnalyzeImageInput = z.infer<typeof AnalyzeImageInputSchema>;
export type GeneratePageInput = z.infer<typeof GeneratePageInputSchema>;
