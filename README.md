# Landing & Detail Page Generator

> 상품 이미지와 요구사항을 schema-safe JSON으로 변환하고, React가 검증된 결과만 화면과 HTML로 렌더링하는 Next.js MVP

| 현재 상태 | 기본 Provider | 구현된 Export | 미구현 |
|---|---|---|---|
| Prototype | `MockProvider` | HTML | PNG, PDF |

이 프로젝트의 핵심은 AI가 HTML을 직접 작성하지 못하게 하는 데 있습니다. Provider 출력은 Zod schema를 통과해야 하며, 검증된 JSON만 React preview와 HTML export에 전달됩니다.

## 해결하려는 문제

이미지 기반 페이지 생성 기능은 빠르게 결과를 만들 수 있지만, 모델이 근거 없는 상품 정보를 추가하거나 렌더링하기 어려운 응답을 반환할 수 있습니다. 이 MVP는 생성과 렌더링의 책임을 분리해 다음 조건을 코드 수준에서 확인합니다.

- 사용자 입력과 이미지 분석 결과를 분리
- Landing page와 Detail page의 출력 schema를 독립적으로 검증
- 확인할 수 없는 정보는 `unknown` 또는 warning으로 유지
- AI 출력이 아니라 React component가 최종 UI를 결정
- 동일한 JSON을 preview와 HTML export에서 재사용

## 현재 구현 범위

| 구분 | 상태 | 구현 내용 |
|---|---|---|
| 이미지 입력 | 구현 | `/create`에서 이미지를 data URL로 변환해 요청 |
| 요구사항 입력 | 구현 | 상품명, 설명, 대상, tone, 목표, CTA, claim 입력 |
| Mock 생성 | 구현 | API key 없이 schema-valid placeholder 생성 |
| OpenRouter | 구현 | JSON response mode를 사용하는 Provider |
| Gemini | Placeholder | interface만 구현되어 있으며 호출 시 오류 반환 |
| 출력 검증 | 구현 | Zod schema와 claim warning 검사 |
| Preview | 구현 | Landing/Detail React renderer |
| 저장 | In-memory | `MockGenerationRepository`의 process-local `Map` 사용 |
| HTML export | 구현 | 검증된 JSON을 독립 HTML로 변환 |
| PNG/PDF export | Placeholder | API가 `501`과 `placeholder: true` 반환 |
| RAG | Placeholder | 검색 함수가 빈 배열 반환 |
| Supabase | Placeholder | repository interface만 정의 |

## 생성 파이프라인

```mermaid
flowchart LR
    U["User<br/>images + requirements"] --> UI["/create"]
    UI --> API["POST /api/generate-page"]
    API --> IN["GenerationInputSchema"]
    IN --> PF["Provider Factory"]
    PF --> IA["Image Analysis"]
    IA --> PG["Landing / Detail Generation"]
    PG --> Z["Zod Output Validation"]
    Z --> C["Claim & Unknown Scan"]
    C --> R["React Preview"]
    C --> H["HTML Export"]
    C --> M["In-memory Record"]
```

`AI_PROVIDER`가 선택한 Provider가 image analysis와 page generation을 수행합니다. 각 결과는 `ImageAnalysisSchema`, `LandingPageSchema`, `DetailPageSchema`를 통과해야 다음 단계로 이동합니다.

## 출력 계약

AI Provider는 HTML이 아니라 다음 schema의 JSON을 반환합니다.

| Schema | 역할 |
|---|---|
| `GenerationInputSchema` | 이미지·사용자 요구사항 입력 검증 |
| `ImageAnalysisSchema` | 이미지에서 확인한 내용과 unknown 분리 |
| `LandingPageSchema` | Landing page section 구조 검증 |
| `DetailPageSchema` | Detail page section 구조 검증 |
| `TokenUsageSchema` | Provider 사용량과 출처 기록 |

`requiredClaims`, `forbiddenClaims`, banned phrase 검사 결과는 generation을 중단시키지 않고 warning으로 반환합니다. 입력 snapshot에는 원본 data URL 대신 존재 여부와 길이만 기록합니다.

## API

| Method | Endpoint | 동작 |
|---|---|---|
| `POST` | `/api/generate-page` | 이미지 분석 후 Landing, Detail 또는 두 결과 생성 |
| `POST` | `/api/export?format=html` | schema-valid page JSON을 HTML로 변환 |
| `POST` | `/api/export?format=png` | `501` placeholder 응답 |
| `POST` | `/api/export?format=pdf` | `501` placeholder 응답 |

`/api/generate-page`의 `pageType`은 `landing`, `detail`, `both` 중 하나입니다. 직접 `/preview`에 접근하는 generation ID 기반 흐름은 아직 구현되지 않았으며, 현재 preview는 `/create` 화면 안에서 표시됩니다.

## Provider 설정

`.env.example`을 `.env.local`로 복사합니다.

```powershell
Copy-Item .env.example .env.local
```

```env
AI_PROVIDER=mock
OPENROUTER_API_KEY=
OPENROUTER_MODEL=openrouter/free
GEMINI_API_KEY=
GEMINI_MODEL=
MAX_OUTPUT_TOKENS=1800
ENABLE_TOKEN_LOGGING=true
ENABLE_MOCK_FALLBACK=true
```

| 변수 | 현재 동작 |
|---|---|
| `AI_PROVIDER` | `mock`, `openrouter`, `gemini` 선택 |
| `OPENROUTER_API_KEY` | OpenRouter 사용 시 필요 |
| `OPENROUTER_MODEL` | OpenRouter model ID |
| `GEMINI_API_KEY` | 현재 Provider가 구현되지 않아 사용하지 않음 |
| `GEMINI_MODEL` | Gemini 기록용 model ID |
| `MAX_OUTPUT_TOKENS` | Provider 출력 한도 |
| `ENABLE_TOKEN_LOGGING` | generation/token usage log 제어 |
| `ENABLE_MOCK_FALLBACK` | 현재 fallback 예약 변수 |

기본값은 `MockProvider`입니다. MockProvider는 이미지 pixel을 분석하지 않으며 사용자 입력을 바탕으로 schema-valid 결과를 만들고 이미지 기반 사실은 `unknown`으로 남깁니다.

## 로컬 실행

요구 사항: Node.js 20 계열 권장, npm

```powershell
npm.cmd install
npm.cmd run dev
```

브라우저에서 `http://localhost:3000/create`를 엽니다.

OpenRouter를 사용할 때만 `.env.local`에 실제 key와 model ID를 설정합니다. 실제 key는 commit하지 않습니다.

## 기술 구성

| 영역 | 기술 | 사용 목적 |
|---|---|---|
| Web | Next.js 14 App Router | 화면과 Route Handler |
| UI | React 18, Tailwind CSS | 입력·preview·section renderer |
| Language | TypeScript | Provider와 schema type 연결 |
| Validation | Zod | 입력·AI 출력·export payload 검증 |
| AI | MockProvider, OpenRouter | local fixture와 실제 generation 경로 |
| Storage | In-memory repository | 현재 process 안에서 generation record 보관 |

## 주요 디렉터리

```text
src/
├── app/
│   ├── api/
│   │   ├── generate-page/      # generation orchestration
│   │   └── export/             # HTML / placeholder export
│   ├── create/                 # 입력, preview, HTML download
│   └── preview/                # future generation-id 안내
├── components/
│   ├── form/                   # 이미지와 요구사항 입력
│   ├── preview/                # Landing/Detail renderer
│   └── sections/               # page section UI
└── lib/
    ├── ai/                     # Provider interface와 구현
    ├── guards/                 # claim 및 JSON 검증
    ├── schemas/                # Zod source of truth
    ├── templates/              # rendering template registry
    ├── export/                 # HTML / PNG / PDF adapter
    └── repositories/           # generation storage interface
```

## 검증 명령

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
```

`npm audit`은 dependency 보고 용도로만 사용하며, 이 프로젝트의 기능 검증 명령에는 포함하지 않습니다.

## 제약과 다음 단계

- MockProvider는 실제 이미지 내용을 읽지 않습니다.
- OpenRouter의 rate limit, vision 지원, 무료 model availability는 외부 서비스 상태에 따라 달라집니다.
- generation record는 process가 종료되면 사라집니다.
- Gemini, RAG, Supabase, PNG/PDF export는 구현되지 않았습니다.
- streaming generation과 자동화된 schema test runner는 없습니다.

다음 구현 순서는 persistent repository 연결, generation ID 기반 preview, 실제 RAG retrieval, PNG/PDF export 순으로 잡을 수 있습니다. Provider를 추가할 때는 `AIProvider` interface와 기존 schema를 유지해야 renderer를 변경하지 않고 확장할 수 있습니다.
