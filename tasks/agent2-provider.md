너는 Agent 2 — AI Provider / OpenRouter 담당 에이전트다.



작업 전 반드시 다음 파일을 먼저 확인해라.



\* `AGENTS.md` 또는 `CODEX\_SKILL.md`

\* `src/lib/schemas/imageAnalysis.schema.ts`

\* `src/lib/schemas/landingPage.schema.ts`

\* `src/lib/schemas/detailPage.schema.ts`

\* `src/lib/schemas/generationInput.schema.ts`

\* `src/lib/schemas/tokenUsage.schema.ts`

\* `src/lib/ai/AIProvider.ts`

\* `src/lib/context/staticGuides.ts`

\* `src/lib/context/retrieveRagContext.ts`

\* `.env.example`

\* `package.json`



현재 상태:



\* Next.js App Router + TypeScript + Tailwind + Zod 프로젝트 세팅은 완료됨.

\* `npm run typecheck`, `npm run build`, `npm run lint`는 성공한 상태임.

\* 기존 Agent 1 파일은 수정하지 않은 상태임.

\* 패키지 매니저는 `npm` 기준으로 사용한다.



목표:

API 키 없이도 MockProvider로 이미지 분석, 랜딩페이지 생성, 상세페이지 생성 흐름이 동작하게 만들고, 나중에 OpenRouter API를 붙일 수 있는 Provider 구조를 만든다.



수정 허용 범위:



\* `src/lib/ai/\*\*`

\* `src/lib/prompts/\*\*`

\* `src/lib/logs/\*\*`

\* `src/lib/guards/\*\*`

\* `src/lib/repositories/\*\*`

\* `src/app/api/analyze-image/route.ts`

\* `src/app/api/generate-page/route.ts`

\* 필요한 경우 `.env.example`에 누락 환경변수 추가



금지:



\* UI 구현하지 마라.

\* 기존 Zod 스키마를 임의로 바꾸지 마라. 꼭 필요하면 먼저 이유를 보고해라.

\* 실제 RAG를 구현하지 마라.

\* Supabase를 연결하지 마라.

\* PNG/PDF Export를 구현하지 마라.

\* API 키를 코드에 하드코딩하지 마라.

\* 모델 ID를 코드 곳곳에 하드코딩하지 마라.

\* tiktoken 같은 토큰 계산 라이브러리를 추가하지 마라.

\* AI에게 HTML 전체를 생성하게 하지 마라.

\* AI 응답을 Zod 검증 없이 반환하지 마라.



구현할 것:



\## 1. MockProvider 구현



`src/lib/ai/MockProvider.ts`를 만든다.



조건:



\* `AIProvider` 인터페이스를 구현한다.

\* API 키 없이 동작해야 한다.

\* `analyzeImage()`는 `ImageAnalysisSchema`를 통과하는 더미 JSON을 반환한다.

\* `generateLandingPage()`는 `LandingPageSchema`를 통과하는 더미 JSON을 반환한다.

\* `generateDetailPage()`는 `DetailPageSchema`를 통과하는 더미 JSON을 반환한다.

\* 이미지에서 알 수 없는 정보는 `unknown` 또는 warnings로 처리한다.

\* 허위 스펙을 생성하지 않는다.



\## 2. modelRegistry 구현



`src/lib/ai/modelRegistry.ts`를 만든다.



아래 타입을 포함한다.



```ts

export type ModelConfig = {

&#x20; provider: "mock" | "openrouter" | "gemini";

&#x20; modelId: string;

&#x20; supportsVision: boolean;

&#x20; supportsJson: boolean;

&#x20; costTier: "free" | "low" | "paid";

&#x20; maxOutputTokens: number;

};

```



초기 모델 설정:



\* mock

\* openrouter/free

\* gemini placeholder



\## 3. providerFactory 구현



`src/lib/ai/providerFactory.ts`를 만든다.



조건:



\* `process.env.AI\_PROVIDER` 값으로 Provider를 선택한다.

\* `mock`이면 `MockProvider`

\* `openrouter`이면 `OpenRouterProvider`

\* `gemini`이면 `GeminiProvider`

\* 값이 없으면 기본값은 `mock`

\* 알 수 없는 provider 값이면 명확한 에러를 발생시킨다.



\## 4. OpenRouterProvider 구현



`src/lib/ai/OpenRouterProvider.ts`를 만든다.



조건:



\* `AIProvider` 인터페이스를 구현한다.

\* base URL은 `https://openrouter.ai/api/v1`

\* Chat Completions 방식으로 구현한다.

\* 모델은 `process.env.OPENROUTER\_MODEL`을 사용한다.

\* API 키는 `process.env.OPENROUTER\_API\_KEY`를 사용한다.

\* API 키가 없으면 명확한 에러를 반환한다.

\* 기본 모델은 `.env.example` 기준 `openrouter/free`

\* `MAX\_OUTPUT\_TOKENS` 환경변수를 반영한다.

\* temperature 기본값은 0.4

\* JSON only 응답을 요구한다.

\* Markdown, HTML을 요구하지 않는다.

\* 응답 JSON을 파싱한 뒤 Zod 스키마로 검증한다.

\* usage 정보가 있으면 token usage 구조로 변환할 수 있게 한다.

\* usage 정보가 없으면 source는 `"unknown"`으로 처리한다.

\* OpenRouter 호출 실패 시 에러 메시지를 명확히 반환한다.

\* 실제 Vision 입력은 모델 지원 여부가 불명확할 수 있으므로 `supportsVision` 기준으로 분기할 수 있게 구조만 둔다.



\## 5. GeminiProvider placeholder 구현



`src/lib/ai/GeminiProvider.ts`를 만든다.



조건:



\* `AIProvider` 인터페이스를 만족해야 한다.

\* 실제 API 호출은 구현하지 않는다.

\* 호출 시 “GeminiProvider is not implemented yet” 같은 명확한 에러를 반환한다.

\* 나중에 쉽게 구현할 수 있도록 클래스 구조만 유지한다.



\## 6. 프롬프트 파일 작성



다음 파일을 만든다.



\* `src/lib/prompts/imageAnalysisPrompt.ts`

\* `src/lib/prompts/landingPagePrompt.ts`

\* `src/lib/prompts/detailPagePrompt.ts`

\* `src/lib/prompts/promptVersions.ts`



프롬프트 공통 규칙:



\* JSON만 반환

\* Markdown 금지

\* HTML 금지

\* 확정할 수 없는 정보는 unknown 처리

\* 사용자 입력 정보와 이미지 분석 정보를 구분

\* 허위 스펙 금지

\* 과장 광고 문구 금지

\* Zod 스키마를 따르도록 지시

\* 랜딩페이지는 CTA 중심

\* 상세페이지는 정보 전달 중심



\## 7. 로그 구조 작성



다음 파일을 만든다.



\* `src/lib/logs/generationLogger.ts`

\* `src/lib/logs/tokenUsageLogger.ts`



`tokenUsageLogger.ts`는 다음 필드를 다룬다.



\* promptTokens

\* completionTokens

\* totalTokens

\* estimatedCost

\* provider

\* model

\* source: `"api\_response" | "estimated" | "unknown"`



중요:

정확한 usage 정보가 없으면 임의 계산하지 말고 source를 `"unknown"`으로 둔다.



\## 8. Repository 구조 작성



다음 파일을 만든다.



\* `src/lib/repositories/GenerationRepository.ts`

\* `src/lib/repositories/MockGenerationRepository.ts`

\* `src/lib/repositories/SupabaseGenerationRepository.ts`



조건:



\* MockGenerationRepository는 메모리 기반으로 save, findById, listRecent를 제공한다.

\* SupabaseGenerationRepository는 실제 연결하지 말고 placeholder로 둔다.

\* 나중에 Supabase로 교체 가능한 구조여야 한다.



\## 9. Guard 작성



다음 파일을 만든다.



\* `src/lib/guards/bannedWords.ts`

\* `src/lib/guards/validateClaims.ts`

\* `src/lib/guards/validateGeneratedJson.ts`



검수할 표현 예시:



\* 100% 효과

\* 완벽 보장

\* 무조건

\* 절대

\* 치료

\* 완치

\* 부작용 없음

\* 인증 완료

\* 영구 사용

\* 평생 보장



조건:



\* 초기에는 경고 목록을 반환하는 방식이면 충분하다.

\* 생성 자체를 무조건 막기보다 warnings에 넣을 수 있게 설계한다.



\## 10. API Route 구현



다음 파일을 만든다.



\* `src/app/api/analyze-image/route.ts`

\* `src/app/api/generate-page/route.ts`



`/api/analyze-image` 조건:



\* POST 요청 처리

\* 입력값을 받아 Provider의 `analyzeImage()` 호출

\* 결과를 Zod 검증

\* 실패 시 명확한 JSON 에러 반환



`/api/generate-page` 조건:



\* POST 요청 처리

\* pageType: `"landing" | "detail" | "both"` 지원

\* Provider의 `analyzeImage`, `generateLandingPage`, `generateDetailPage` 흐름을 연결

\* MockProvider 기준으로 동작해야 함

\* RAG는 `retrieveRagContext()`를 호출하되 빈 배열로 처리

\* staticGuides를 context에 포함

\* 결과는 Zod 검증

\* validateClaims 실행

\* generationLogger와 tokenUsageLogger 연결 구조 포함

\* 반환 JSON에는 landing/detail 결과, warnings, tokenUsage가 포함되게 한다.



\## 11. 검증



작업 완료 후 다음 명령을 실행한다.



```bash

npm run typecheck

npm run build

npm run lint

```



완료 후 보고할 것:



1\. 변경 파일 목록

2\. 생성한 Provider 목록

3\. MockProvider 동작 방식

4\. OpenRouter 사용에 필요한 환경변수

5\. 실행한 명령어

6\. typecheck 결과

7\. build 결과

8\. lint 결과

9\. 미구현 또는 placeholder 상태인 부분

10\. 다음 Agent 3 또는 Agent 4에게 넘길 내용



