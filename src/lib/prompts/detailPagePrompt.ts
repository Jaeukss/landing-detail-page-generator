import type { GeneratePageInput } from "../schemas/generationInput.schema";
import { COMMON_PROMPT_RULES, PROMPT_VERSIONS } from "./promptVersions";

export function buildDetailPagePrompt(input: GeneratePageInput): string {
  return [
    `Prompt version: ${PROMPT_VERSIONS.detailPage}`,
    "Task: Generate an information-focused detail page JSON.",
    ...COMMON_PROMPT_RULES,
    "Output shape: DetailPageSchema.",
    "The page must prioritize clear product or service information.",
    "Do not include unsupported specifications, certifications, medical claims, or guarantees.",
    "Use only user input, verified image analysis, and supplied context.",
    `Locale: ${input.generationInput.locale}`,
    `User requirements: ${JSON.stringify(input.generationInput.userRequirements)}`,
    `Image analysis: ${JSON.stringify(input.imageAnalysis)}`,
    `Context: ${JSON.stringify(input.ragContext)}`,
  ].join("\n");
}
