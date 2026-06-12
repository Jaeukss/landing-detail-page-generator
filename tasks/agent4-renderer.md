\# Agent 4 — Renderer / Template / Export



너는 Agent 4 — Renderer / Template / Export 담당 에이전트다.



작업 전 반드시 다음 파일을 확인해라.



\- AGENTS.md

\- src/lib/schemas/landingPage.schema.ts

\- src/lib/schemas/detailPage.schema.ts

\- src/app/api/generate-page/route.ts

\- src/lib/ai/MockProvider.ts

\- package.json



현재 상태:

\- Agent 1, Agent 1.5, Agent 2는 완료됨.

\- npm.cmd run typecheck 성공

\- npm.cmd run build 성공

\- npm.cmd run lint 성공

\- MockProvider와 API route는 생성됨.

\- 아직 UI와 렌더러는 본격 구현되지 않음.



목표:

AI가 생성한 LandingPageJSON / DetailPageJSON을 React 컴포넌트로 렌더링하고, HTML export 구조를 만든다.



수정 허용 범위:

\- src/components/preview/\*\*

\- src/components/sections/\*\*

\- src/lib/templates/\*\*

\- src/lib/export/\*\*

\- src/app/api/export/route.ts



금지:

\- AI Provider 수정하지 마라.

\- Zod 스키마를 임의로 수정하지 마라.

\- API 생성 로직을 수정하지 마라.

\- 실제 RAG를 구현하지 마라.

\- Supabase를 연결하지 마라.

\- Playwright/Puppeteer를 설치하지 마라.

\- PNG/PDF 실제 export를 구현하지 마라.

\- AI에게 HTML 전체 생성을 맡기지 마라.



구현할 것:



\## 1. Preview Renderer



다음 파일을 만든다.



\- src/components/preview/LandingRenderer.tsx

\- src/components/preview/DetailRenderer.tsx

\- src/components/preview/PagePreview.tsx



조건:

\- LandingRenderer는 LandingPageJSON을 받아 렌더링한다.

\- DetailRenderer는 DetailPageJSON을 받아 렌더링한다.

\- PagePreview는 landing/detail 결과를 받아 둘 다 표시할 수 있어야 한다.

\- JSON 보기 영역은 최소 구조만 만들어도 된다.



\## 2. Section Components



다음 파일을 만든다.



\- src/components/sections/HeroSection.tsx

\- src/components/sections/BenefitsSection.tsx

\- src/components/sections/ProblemSolutionSection.tsx

\- src/components/sections/FeaturesSection.tsx

\- src/components/sections/SpecsSection.tsx

\- src/components/sections/FAQSection.tsx

\- src/components/sections/CTASection.tsx

\- src/components/sections/NoticeSection.tsx



조건:

\- 재사용 가능한 props 구조로 작성한다.

\- Tailwind CSS로 기본 디자인을 적용한다.

\- 모바일에서도 깨지지 않게 한다.

\- 상세페이지는 세로형 구성에 적합해야 한다.

\- 랜딩페이지는 CTA 중심 구성이어야 한다.



\## 3. Template Registry



다음 파일을 만든다.



\- src/lib/templates/templateRegistry.ts

\- src/lib/templates/landing/simpleLanding.ts

\- src/lib/templates/landing/premiumLanding.ts

\- src/lib/templates/detail/simpleDetail.ts

\- src/lib/templates/detail/commerceDetail.ts



조건:

\- templateId로 템플릿 설정을 조회할 수 있어야 한다.

\- 지원 템플릿:

&#x20; - landing-simple

&#x20; - landing-premium

&#x20; - detail-simple

&#x20; - detail-commerce

\- 초기에는 Tailwind className 조합 수준이면 충분하다.



\## 4. Export



다음 파일을 만든다.



\- src/lib/export/exportToHtml.ts

\- src/lib/export/exportToPng.ts

\- src/lib/export/exportToPdf.ts

\- src/app/api/export/route.ts



조건:

\- exportToHtml은 landing/detail JSON을 받아 HTML 문자열을 반환한다.

\- HTML에는 최소한의 style block을 포함한다.

\- exportToPng는 placeholder로 둔다.

\- exportToPdf는 placeholder로 둔다.

\- /api/export는 format=html이면 HTML 반환

\- format=png 또는 pdf이면 not implemented JSON 반환



\## 5. 검증



작업 완료 후 다음 명령을 실행한다.



npm.cmd run typecheck

npm.cmd run build

npm.cmd run lint



완료 후 보고할 것:

1\. 변경 파일 목록

2\. 생성한 렌더러 목록

3\. 생성한 섹션 컴포넌트 목록

4\. 지원 템플릿 목록

5\. HTML export 테스트 방법

6\. PNG/PDF placeholder 상태

7\. typecheck 결과

8\. build 결과

9\. lint 결과

10\. 다음 Agent 3에게 넘길 내용

