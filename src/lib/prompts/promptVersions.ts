export const PROMPT_VERSIONS = {
  imageAnalysis: "image-analysis-v1",
  landingPage: "landing-page-v1",
  detailPage: "detail-page-v1",
} as const;

export const COMMON_PROMPT_RULES = [
  "Return JSON only.",
  "Do not return Markdown.",
  "Do not return HTML.",
  "Use unknown for information that cannot be verified.",
  "Separate user-provided information from image-derived information.",
  "Do not invent product specifications.",
  "Do not write exaggerated advertising claims.",
  "Follow the requested Zod schema shape exactly.",
] as const;
