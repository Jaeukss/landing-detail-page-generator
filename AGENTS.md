# AGENTS.md

## Project Goal

Build a low-cost MVP web app that generates landing pages and detail pages from uploaded images and user requirements.

The app must support future upgrades:
- OpenRouter free model first
- later OpenRouter paid models
- later Gemini/OpenAI/Claude providers
- later Supabase
- later RAG
- later PNG/PDF export
- later more templates

## Core Architecture Rules

1. AI must return structured JSON only.
2. AI must not generate full HTML pages.
3. React renderers convert JSON into UI.
4. Zod schemas are the source of truth.
5. Prompt files must live only in `src/lib/prompts`.
6. AI provider files must live only in `src/lib/ai`.
7. Templates must live only in `src/lib/templates` and `src/components/preview`.
8. RAG must not be implemented in MVP.
9. Keep `retrieveRagContext.ts` as a placeholder returning an empty array.
10. Unknown product/service information must be marked as unknown.
11. Do not hallucinate specs from images.
12. Do not hardcode API keys.
13. Do not hardcode model IDs outside `modelRegistry.ts` or environment variables.
14. Do not rewrite unrelated files.
15. Keep edits small and scoped.

## Token Efficiency Rules

1. Inspect only files needed for the current task.
2. Do not paste or rewrite entire files unless necessary.
3. Prefer schema reuse over new types.
4. Keep prompts short and versioned.
5. Use MockProvider for local development.
6. Use OpenRouterProvider only when API behavior must be tested.
7. Log token usage from provider response when available.
8. If token usage is unavailable, store `source: "unknown"`.
9. Do not add token estimation libraries in MVP.
10. Do not implement streaming in MVP.

## Required Layers

- `src/lib/schemas`
- `src/lib/ai`
- `src/lib/prompts`
- `src/lib/context`
- `src/lib/templates`
- `src/lib/export`
- `src/lib/storage`
- `src/lib/repositories`
- `src/lib/guards`
- `src/lib/logs`
- `src/components/form`
- `src/components/preview`
- `src/components/sections`

## Required Validation

All generated JSON must be validated with Zod before rendering.

Required schemas:
- ImageAnalysisSchema
- LandingPageSchema
- DetailPageSchema
- GenerationInputSchema
- TokenUsageSchema

## Required Providers

All providers must implement:

```ts
export interface AIProvider {
  analyzeImage(input: AnalyzeImageInput): Promise<ImageAnalysis>;
  generateLandingPage(input: GeneratePageInput): Promise<LandingPageJSON>;
  generateDetailPage(input: GeneratePageInput): Promise<DetailPageJSON>;
}
```
