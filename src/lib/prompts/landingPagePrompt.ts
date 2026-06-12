import type { GeneratePageInput } from "../schemas/generationInput.schema";
import { COMMON_PROMPT_RULES, PROMPT_VERSIONS } from "./promptVersions";

export function buildLandingPagePrompt(input: GeneratePageInput): string {
  return [
    `Prompt version: ${PROMPT_VERSIONS.landingPage}`,
    "Task: Generate a CTA-focused landing page JSON.",
    ...COMMON_PROMPT_RULES,
    "Output shape: LandingPageSchema.",
    "The page must focus on conversion and a clear CTA.",
    "Do not include unsupported proof, certifications, medical claims, or performance guarantees.",
    "Use only user input, verified image analysis, and supplied context.",
    `Locale: ${input.generationInput.locale}`,
    `User requirements: ${JSON.stringify(input.generationInput.userRequirements)}`,
    `Image analysis: ${JSON.stringify(input.imageAnalysis)}`,
    `Context: ${JSON.stringify(input.ragContext)}`,
  ].join("\n");
}
