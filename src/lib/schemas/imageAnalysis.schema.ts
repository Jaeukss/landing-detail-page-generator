import { z } from "zod";

const UnknownTextSchema = z.union([z.literal("unknown"), z.string().min(1)]);
const ConfidenceSchema = z.enum(["high", "medium", "low", "unknown"]);
const AnalysisSourceSchema = z.enum(["image_analysis", "user_input", "unknown"]);

const ObservedClaimSchema = z
  .object({
    value: UnknownTextSchema,
    source: AnalysisSourceSchema,
    confidence: ConfidenceSchema,
  })
  .strict();

export const ImageAnalysisSchema = z
  .object({
    productName: ObservedClaimSchema,
    productCategory: ObservedClaimSchema,
    visibleText: z.array(ObservedClaimSchema),
    visibleObjects: z.array(ObservedClaimSchema),
    colors: z.array(ObservedClaimSchema),
    styleNotes: z.array(ObservedClaimSchema),
    inferredAudience: ObservedClaimSchema,
    unknowns: z.array(z.string().min(1)),
    unsupportedClaims: z.array(z.string().min(1)),
  })
  .strict();

export type ImageAnalysis = z.infer<typeof ImageAnalysisSchema>;
