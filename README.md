# Landing and Detail Page Generator MVP

Low-cost MVP for generating landing pages and detail pages from uploaded images and user requirements.

## Current Scope

This repository currently contains the Architect / Schema layer:

- Zod schemas for image analysis, page JSON, generation input, and token usage.
- Shared AI provider interface.
- RAG placeholder that returns an empty array.
- Static generation guides for safe MVP behavior.
- Environment variable example for local configuration.

## Architecture Rules

- AI responses must be structured JSON only.
- AI must not generate full HTML pages.
- React renderers must convert validated JSON into UI.
- Zod schemas are the source of truth.
- Product or service information that is not known must be marked as `unknown`.
- RAG is intentionally not implemented in the MVP.
- API keys must not be committed to source code.

## Environment

Copy `.env.example` to a local environment file and provide real keys only outside source control.

## Next Layers

The next implementation steps are providers, prompts, validation guards, logging, renderers, and export placeholders.
