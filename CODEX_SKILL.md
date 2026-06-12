# CODEX_SKILL.md

## Project Goal

Build a low-cost MVP that generates landing pages and detail pages from uploaded images and user requirements.

The app must be easy to extend later with paid AI models, RAG, Supabase, PNG/PDF export, and more templates.

## Non-Negotiable Rules

1. Do not ask the AI model to generate full HTML pages.
2. AI must return structured JSON only.
3. React renderers convert JSON into UI.
4. Zod schemas are the source of truth.
5. Do not hardcode model IDs in random files.
6. Do not put API keys in code.
7. Do not implement RAG in the MVP.
8. Keep a RAG placeholder function for later.
9. Do not hallucinate product specs from images.
10. Unknown information must be marked as unknown.
11. Token usage logging must exist but must not invent exact cost when provider usage is unavailable.

## Token Efficiency Rules

1. Prefer small, targeted edits.
2. Do not rewrite unchanged files.
3. Do not paste entire files unless necessary.
4. Before editing, inspect only the files needed for the current task.
5. Use existing schemas and types instead of creating duplicates.
6. Keep prompts short and versioned.
7. Avoid multi-call AI generation in the initial MVP.
8. Initial MVP should use one generation request per page generation when possible.
9. Use MockProvider for local development.
10. Use OpenRouterProvider only when API behavior needs testing.
11. Limit output tokens through environment config.
12. Keep JSON response compact.
13. Avoid unnecessary chain-of-thought or verbose AI outputs.
14. Log usage returned by API responses.
15. Do not add token estimation libraries unless required.

## AI Provider Rules

All AI providers must implement this interface:

```ts
export interface AIProvider {
  analyzeImage(input: AnalyzeImageInput): Promise<ImageAnalysis>;
  generateLandingPage(input: GeneratePageInput): Promise<LandingPageJSON>;
  generateDetailPage(input: GeneratePageInput): Promise<DetailPageJSON>;
}
```

Provider files:

* MockProvider.ts
* OpenRouterProvider.ts
* GeminiProvider.ts

Provider selection must happen only in providerFactory.ts.

## Prompt Rules

Prompts live only in:

src/lib/prompts/

Required prompt files:

* imageAnalysisPrompt.ts
* landingPagePrompt.ts
* detailPagePrompt.ts
* promptVersions.ts

Prompts must instruct the model to:

* return JSON only
* avoid Markdown
* avoid HTML
* avoid unsupported claims
* mark unknown information
* distinguish user_input from image_analysis
* follow the Zod schema

## Schema Rules

Schemas live only in:

src/lib/schemas/

Required schemas:

* imageAnalysis.schema.ts
* landingPage.schema.ts
* detailPage.schema.ts
* generationInput.schema.ts
* tokenUsage.schema.ts

Do not create new output shapes outside these schemas.

## RAG Rules

Do not implement real RAG in MVP.

Only create:

src/lib/context/retrieveRagContext.ts

It should return an empty array initially.

Future RAG use cases:

* brand guide retrieval
* product spec retrieval
* marketing copy examples
* ad compliance guidance
* category-specific page examples

## Logging Rules

Generation logs must include:

* provider
* model
* promptVersion
* pageType
* inputSnapshot
* imageAnalysis
* outputJson
* validationErrors
* tokenUsage
* createdAt

Token usage must include:

* promptTokens
* completionTokens
* totalTokens
* estimatedCost
* provider
* model
* source: "api_response" | "estimated" | "unknown"

If exact usage is unavailable, use source="unknown".

## Export Rules

MVP must support:

* preview in browser
* JSON download
* HTML download

PNG/PDF can be placeholders:

* exportToPng.ts
* exportToPdf.ts

Do not add Playwright/Puppeteer until HTML preview is stable.

## Quality Rules

Before finishing each task:

1. Run type check if configured.
2. Run lint if configured.
3. Run build after major steps.
4. Report changed files.
5. Report any missing implementation.
6. Do not claim a feature works unless it is implemented.
