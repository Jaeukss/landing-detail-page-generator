import { z } from "zod";

export const TokenUsageSourceSchema = z.enum([
  "api_response",
  "estimated",
  "unknown",
]);

const NullableTokenCountSchema = z.number().int().nonnegative().nullable();

export const TokenUsageSchema = z
  .object({
    promptTokens: NullableTokenCountSchema,
    completionTokens: NullableTokenCountSchema,
    totalTokens: NullableTokenCountSchema,
    estimatedCost: z.number().nonnegative().nullable(),
    provider: z.string().min(1),
    model: z.string().min(1),
    source: TokenUsageSourceSchema,
  })
  .strict()
  .superRefine((usage, ctx) => {
    if (usage.source !== "unknown") {
      return;
    }

    const unknownOnlyFields = [
      "promptTokens",
      "completionTokens",
      "totalTokens",
      "estimatedCost",
    ] as const;

    for (const field of unknownOnlyFields) {
      if (usage[field] !== null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [field],
          message: "Use null when token usage source is unknown.",
        });
      }
    }
  });

export type TokenUsage = z.infer<typeof TokenUsageSchema>;
export type TokenUsageSource = z.infer<typeof TokenUsageSourceSchema>;
