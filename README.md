# Landing and Detail Page Generator MVP

Low-cost MVP web app that generates landing pages and detail pages from uploaded images and user requirements. AI providers return structured JSON only. React renderers and HTML export convert validated JSON into pages.

## Project Overview

The MVP separates generation from rendering.

- AI providers analyze images and generate schema-safe page JSON.
- Zod schemas are the source of truth for all generated data.
- React preview components render validated JSON.
- Template selection is a rendering/export option, not part of the AI generation payload.
- Unknown or unsupported product facts must remain `unknown` or appear in warnings.

## Main Features

- Image upload from `/create`
- MockProvider based local generation
- OpenRouter provider path for real API generation
- Landing page JSON generation
- Detail page JSON generation
- Combined landing and detail generation through `/api/generate-page`
- Claim warning scan for risky or unverifiable phrases
- Token usage logging when provider usage is available
- HTML export through `/api/export?format=html`
- PNG/PDF export placeholders
- RAG and Supabase placeholders for later upgrades

## Tech Stack

- Next.js 14 App Router
- React 18
- TypeScript
- Zod
- Tailwind CSS
- ESLint with `eslint-config-next`

## Install

```powershell
npm.cmd install
```

## Run

```powershell
npm.cmd run dev
```

Open:

```text
http://localhost:3000/create
```

## Environment Variables

Copy `.env.example` to `.env.local` and set local values there. Do not commit real API keys.

```powershell
Copy-Item .env.example .env.local
```

Current variables:

- `AI_PROVIDER`: `mock`, `openrouter`, or `gemini`
- `OPENROUTER_API_KEY`: OpenRouter API key, required only for `AI_PROVIDER=openrouter`
- `OPENROUTER_MODEL`: OpenRouter model ID
- `GEMINI_API_KEY`: reserved for later Gemini implementation
- `GEMINI_MODEL`: reserved for later Gemini implementation
- `MAX_OUTPUT_TOKENS`: provider output limit
- `ENABLE_TOKEN_LOGGING`: logs generation and token usage when `true`
- `ENABLE_MOCK_FALLBACK`: reserved for fallback behavior

## MockProvider Usage

MockProvider is the default local provider.

```env
AI_PROVIDER=mock
ENABLE_TOKEN_LOGGING=true
```

MockProvider does not inspect image pixels. It returns schema-valid placeholder content from user input and marks image-derived facts as unknown.

## OpenRouter Setup

Set:

```env
AI_PROVIDER=openrouter
OPENROUTER_API_KEY=your_key
OPENROUTER_MODEL=your_openrouter_model_id
MAX_OUTPUT_TOKENS=1800
```

OpenRouter requests use JSON response mode and require JSON only. Free model availability, rate limits, context limits, and vision support are controlled by OpenRouter and may change. If a free model does not support vision, the app still sends the prompt but image understanding may be limited. Do not put the API key in source code.

## Image Based Generation Flow

1. `/create` converts selected images to local data URLs.
2. The UI builds a strict generation request.
3. `/api/generate-page` validates the request with Zod.
4. The provider runs image analysis.
5. Unknown image-derived facts remain `unknown`.
6. Landing/detail JSON is generated and validated before rendering.

## Landing Page Flow

1. Request `pageType` is `landing` or `both`.
2. The route builds a `GenerationInputSchema` payload with `pageType: "landing"`.
3. Provider output is validated with `LandingPageSchema`.
4. Warnings are collected without blocking generation.
5. `LandingRenderer` renders the result.

## Detail Page Flow

1. Request `pageType` is `detail` or `both`.
2. The route builds a `GenerationInputSchema` payload with `pageType: "detail"`.
3. Provider output is validated with `DetailPageSchema`.
4. Warnings are collected without blocking generation.
5. `DetailRenderer` renders the result.

## JSON Schema Rendering Structure

The AI must not return HTML. It returns only schema-valid JSON:

- `ImageAnalysisSchema`
- `LandingPageSchema`
- `DetailPageSchema`
- `GenerationInputSchema`
- `TokenUsageSchema`

React renderers convert validated JSON into UI. HTML export also renders from validated JSON.

## AI Provider Replacement

All providers implement `AIProvider` from `src/lib/ai/AIProvider.ts`.

```ts
export interface AIProvider {
  analyzeImage(input: AnalyzeImageInput): Promise<ImageAnalysis>;
  generateLandingPage(input: GeneratePageInput): Promise<LandingPageJSON>;
  generateDetailPage(input: GeneratePageInput): Promise<DetailPageJSON>;
}
```

Add provider files only under `src/lib/ai`. Keep model defaults in `src/lib/ai/modelRegistry.ts` or environment variables.

## RAG Later

RAG is intentionally not implemented in the MVP. `src/lib/context/retrieveRagContext.ts` must remain a placeholder that returns an empty array. Later implementation should replace that placeholder with retrieval results and pass text snippets through `ragContext`.

## Supabase Later

Supabase is intentionally not connected in the MVP. `SupabaseGenerationRepository` is a placeholder. Later implementation should keep the `GenerationRepository` interface and persist the same generation record shape.

## Template Addition

Templates live under `src/lib/templates` and preview rendering lives under `src/components/preview`.

To add a template:

1. Add a template file under the matching page type folder.
2. Register it in `src/lib/templates/templateRegistry.ts`.
3. Keep generated AI JSON reusable across templates.

`templateId` is not part of `GenerationInputSchema`. It decides how generated JSON is rendered or exported.

## HTML Export

HTML export is implemented.

Endpoint:

```text
POST /api/export?format=html
```

The request body must include:

- `pageType`: `landing` or `detail`
- `page`: schema-valid landing or detail page JSON
- `templateId`: optional rendering template ID

## PNG/PDF Export Placeholder

PNG and PDF export are placeholders. The endpoints return `501` with `placeholder: true`.

```text
POST /api/export?format=png
POST /api/export?format=pdf
```

Do not implement actual PNG/PDF export in the MVP.

## Token Usage Logging

Token usage is represented by `TokenUsageSchema`.

Allowed `source` values:

- `api_response`
- `estimated`
- `unknown`

If the provider does not return usage, the app records `source: "unknown"` and does not estimate token counts. OpenRouter usage is logged from the API response when present. MockProvider and placeholder providers return unknown usage.

Generation records include provider, model, prompt version, page type, sanitized input snapshot, image analysis, output JSON, validation errors, token usage, and timestamps.

## Manual API Tests

Start the dev server:

```powershell
npm.cmd run dev
```

Test `/api/generate-page` with MockProvider:

```powershell
$payload = @{
  pageType = "both"
  locale = "ko-KR"
  images = @(
    @{
      id = "sample-1"
      fileName = "sample.png"
      mimeType = "image/png"
      dataUrl = "data:image/png;base64,iVBORw0KGgo="
    }
  )
  userRequirements = @{
    productName = "Sample Product"
    productDescription = "A short product description for the MVP test."
    targetAudience = "Small business owners"
    tone = "clear"
    primaryGoal = "information"
    requiredClaims = @()
    forbiddenClaims = @()
    ctaLabel = "Learn more"
  }
  options = @{}
} | ConvertTo-Json -Depth 8

Invoke-RestMethod `
  -Uri "http://localhost:3000/api/generate-page" `
  -Method Post `
  -ContentType "application/json" `
  -Body $payload
```

Test `/api/export?format=html`:

```powershell
$page = @{
  pageType = "landing"
  version = "1.0"
  locale = "ko-KR"
  metadata = @{
    title = @{ text = "Sample Product"; source = "user_input" }
    description = @{ text = "A schema-valid export test."; source = "user_input" }
  }
  sections = @(
    @{
      type = "hero"
      headline = @{ text = "Sample Product"; source = "user_input" }
      subheadline = @{ text = "A schema-valid export test."; source = "user_input" }
      primaryCta = @{
        label = "Learn more"
        action = "learn_more"
        href = "#details"
        source = "user_input"
      }
      secondaryCta = $null
    }
  )
  unknowns = @()
}

$payload = @{
  pageType = "landing"
  page = $page
  templateId = "landing-simple"
} | ConvertTo-Json -Depth 10

Invoke-WebRequest `
  -Uri "http://localhost:3000/api/export?format=html" `
  -Method Post `
  -ContentType "application/json" `
  -Body $payload |
  Select-Object -ExpandProperty Content
```

## Validation Commands

```powershell
npm.cmd run typecheck
npm.cmd run build
npm.cmd run lint
npm.cmd audit
```

`npm audit` is for reporting only in this MVP task.

## Current MVP Limits

- MockProvider does not inspect actual image pixels.
- OpenRouter free models may have rate, context, output, and vision limitations.
- GeminiProvider is a placeholder.
- RAG is a placeholder.
- Supabase persistence is a placeholder.
- PNG/PDF export is a placeholder.
- Direct `/preview` by generation ID is reserved for later work.
- No streaming generation.
- No token estimation library.

## Next Upgrade Priorities

1. Add real image-capable OpenRouter model configuration.
2. Persist generation records through Supabase.
3. Add generation ID based preview pages.
4. Add RAG retrieval behind `retrieveRagContext`.
5. Add PNG/PDF export.
6. Add more templates without changing AI JSON schemas.
7. Add automated schema validation tests if a test runner is introduced.
