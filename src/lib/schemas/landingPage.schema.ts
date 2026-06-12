import { z } from "zod";

const UnknownTextSchema = z.union([z.literal("unknown"), z.string().min(1)]);
const ContentSourceSchema = z.enum(["user_input", "image_analysis", "unknown"]);

const ClaimTextSchema = z
  .object({
    text: UnknownTextSchema,
    source: ContentSourceSchema,
  })
  .strict();

const CtaSchema = z
  .object({
    label: UnknownTextSchema,
    action: z.enum([
      "lead_capture",
      "purchase",
      "contact",
      "learn_more",
      "download",
      "unknown",
    ]),
    href: UnknownTextSchema,
    source: ContentSourceSchema,
  })
  .strict();

const HeroSectionSchema = z
  .object({
    type: z.literal("hero"),
    headline: ClaimTextSchema,
    subheadline: ClaimTextSchema,
    primaryCta: CtaSchema,
    secondaryCta: CtaSchema.nullable(),
  })
  .strict();

const BenefitSectionSchema = z
  .object({
    type: z.literal("benefits"),
    title: ClaimTextSchema,
    items: z
      .array(
        z
          .object({
            title: ClaimTextSchema,
            description: ClaimTextSchema,
          })
          .strict(),
      )
      .min(1)
      .max(6),
  })
  .strict();

const FeatureSectionSchema = z
  .object({
    type: z.literal("features"),
    title: ClaimTextSchema,
    items: z.array(ClaimTextSchema).min(1).max(8),
  })
  .strict();

const ProofSectionSchema = z
  .object({
    type: z.literal("proof"),
    title: ClaimTextSchema,
    items: z.array(ClaimTextSchema).max(4),
  })
  .strict();

const FaqSectionSchema = z
  .object({
    type: z.literal("faq"),
    items: z
      .array(
        z
          .object({
            question: ClaimTextSchema,
            answer: ClaimTextSchema,
          })
          .strict(),
      )
      .max(6),
  })
  .strict();

const FinalCtaSectionSchema = z
  .object({
    type: z.literal("final_cta"),
    headline: ClaimTextSchema,
    cta: CtaSchema,
  })
  .strict();

const LandingPageSectionSchema = z.discriminatedUnion("type", [
  HeroSectionSchema,
  BenefitSectionSchema,
  FeatureSectionSchema,
  ProofSectionSchema,
  FaqSectionSchema,
  FinalCtaSectionSchema,
]);

export const LandingPageSchema = z
  .object({
    pageType: z.literal("landing"),
    version: z.literal("1.0"),
    locale: z.string().min(2),
    metadata: z
      .object({
        title: ClaimTextSchema,
        description: ClaimTextSchema,
      })
      .strict(),
    sections: z.array(LandingPageSectionSchema).min(1).max(8),
    unknowns: z.array(z.string().min(1)),
  })
  .strict();

export type LandingPageJSON = z.infer<typeof LandingPageSchema>;
