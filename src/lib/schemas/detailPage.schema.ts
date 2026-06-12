import { z } from "zod";

const UnknownTextSchema = z.union([z.literal("unknown"), z.string().min(1)]);
const ContentSourceSchema = z.enum(["user_input", "image_analysis", "unknown"]);

const ClaimTextSchema = z
  .object({
    text: UnknownTextSchema,
    source: ContentSourceSchema,
  })
  .strict();

const OverviewSectionSchema = z
  .object({
    type: z.literal("overview"),
    title: ClaimTextSchema,
    summary: ClaimTextSchema,
  })
  .strict();

const KeyFactsSectionSchema = z
  .object({
    type: z.literal("key_facts"),
    items: z.array(ClaimTextSchema).min(1).max(10),
  })
  .strict();

const SpecificationSectionSchema = z
  .object({
    type: z.literal("specifications"),
    items: z
      .array(
        z
          .object({
            label: ClaimTextSchema,
            value: ClaimTextSchema,
          })
          .strict(),
      )
      .max(20),
  })
  .strict();

const UsageSectionSchema = z
  .object({
    type: z.literal("usage"),
    title: ClaimTextSchema,
    steps: z.array(ClaimTextSchema).max(8),
  })
  .strict();

const NoticeSectionSchema = z
  .object({
    type: z.literal("notice"),
    items: z.array(ClaimTextSchema).max(8),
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
      .max(8),
  })
  .strict();

const DetailPageSectionSchema = z.discriminatedUnion("type", [
  OverviewSectionSchema,
  KeyFactsSectionSchema,
  SpecificationSectionSchema,
  UsageSectionSchema,
  NoticeSectionSchema,
  FaqSectionSchema,
]);

export const DetailPageSchema = z
  .object({
    pageType: z.literal("detail"),
    version: z.literal("1.0"),
    locale: z.string().min(2),
    metadata: z
      .object({
        title: ClaimTextSchema,
        description: ClaimTextSchema,
      })
      .strict(),
    sections: z.array(DetailPageSectionSchema).min(1).max(10),
    unknowns: z.array(z.string().min(1)),
  })
  .strict();

export type DetailPageJSON = z.infer<typeof DetailPageSchema>;
