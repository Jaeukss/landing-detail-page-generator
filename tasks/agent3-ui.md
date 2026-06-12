\# Agent 3 — UI / Form / Preview



너는 Agent 3 — UI / Form / Preview 담당 에이전트다.



작업 전 반드시 다음 파일을 확인해라.



\- AGENTS.md

\- src/lib/schemas/generationInput.schema.ts

\- src/lib/schemas/landingPage.schema.ts

\- src/lib/schemas/detailPage.schema.ts

\- src/app/api/generate-page/route.ts

\- src/components/preview/PagePreview.tsx

\- src/components/preview/LandingRenderer.tsx

\- src/components/preview/DetailRenderer.tsx

\- src/lib/templates/templateRegistry.ts

\- package.json



현재 상태:

\- Agent 1, Agent 1.5, Agent 2, Agent 4는 완료됨.

\- npm.cmd run typecheck 성공

\- npm.cmd run build 성공

\- npm.cmd run lint 성공

\- MockProvider와 /api/generate-page는 생성됨.

\- PagePreview, LandingRenderer, DetailRenderer는 생성됨.

\- 아직 /create UI는 구현되지 않음.

\- PagePreview는 아직 app page와 연결되지 않음.



목표:

사용자가 이미지를 업로드하고 요구사항을 입력하면 `/api/generate-page`를 호출해서 랜딩페이지/상세페이지 미리보기를 볼 수 있는 UI를 만든다.



수정 허용 범위:

\- src/app/page.tsx

\- src/app/create/page.tsx

\- src/app/preview/page.tsx

\- src/components/form/\*\*

\- src/components/preview/\*\*

\- src/components/sections/\*\*



금지:

\- AI Provider 수정하지 마라.

\- Zod 스키마를 임의로 수정하지 마라.

\- API route 로직을 임의로 수정하지 마라.

\- RAG를 구현하지 마라.

\- Supabase를 연결하지 마라.

\- PNG/PDF 실제 export를 구현하지 마라.

\- Playwright/Puppeteer를 설치하지 마라.

\- 템플릿 구조를 대규모 변경하지 마라.

\- 기존 Renderer를 중복 구현하지 마라. PagePreview / LandingRenderer / DetailRenderer를 재사용해라.



구현할 것:



\## 1. 메인 페이지



`src/app/page.tsx`를 수정한다.



구성:

\- 서비스 이름

\- 간단한 설명

\- `/create`로 이동하는 버튼

\- 현재 MVP 한계 안내:

&#x20; - MockProvider 기준

&#x20; - 이미지 픽셀 분석은 실제 AI Provider 연결 후 가능

&#x20; - PNG/PDF export는 placeholder



\## 2. Create 페이지



`src/app/create/page.tsx`를 만든다.



구성:

\- 이미지 업로드

\- 요구사항 입력 폼

\- 페이지 타입 선택: landing / detail / both

\- 템플릿 선택

\- 생성 버튼

\- 로딩 상태

\- 에러 상태

\- 생성 결과 미리보기

\- JSON 보기



\## 3. ImageUploader



`src/components/form/ImageUploader.tsx`를 만든다.



조건:

\- 1장 이상 이미지 선택 가능

\- 선택한 이미지 썸네일 미리보기

\- object URL 사용 가능

\- 파일명, 파일 크기 표시

\- 현재 MVP에서는 실제 서버 저장을 하지 않아도 됨

\- 선택된 파일 정보를 상위 컴포넌트에 전달



\## 4. RequirementForm



`src/components/form/RequirementForm.tsx`를 만든다.



입력 필드:

\- pageType: landing / detail / both

\- purpose

\- targetCustomer

\- toneAndManner

\- keyPoints

\- requiredPhrases

\- bannedPhrases

\- additionalDescription

\- templateId



조건:

\- generationInput.schema.ts와 최대한 맞춘다.

\- 스키마 필드명을 정확히 모르면 파일을 확인하고 맞춘다.

\- 임의 필드명을 만들지 마라.



\## 5. API 연결



Create page에서 생성 버튼 클릭 시 `/api/generate-page`에 POST 요청을 보낸다.



조건:

\- MockProvider 기준으로 동작해야 한다.

\- 이미지 파일은 현재 MVP에서 실제 픽셀 분석이 안 될 수 있으므로, 파일명/개수/간단한 메타정보를 userInput에 포함해도 된다.

\- API 요청 payload는 generationInput.schema.ts와 맞춰야 한다.

\- 응답으로 landing/detail 결과를 받아 PagePreview에 전달한다.



\## 6. Preview page



`src/app/preview/page.tsx`를 만든다.



조건:

\- 직접 접근 시 안내 문구 표시

\- 실제 생성 결과는 /create 페이지 안에서 우선 보여줘도 된다.

\- 추후 generation id 기반 preview 확장을 위한 placeholder 안내를 둔다.



\## 7. JSON 보기



PagePreview 또는 Create page에서 생성 결과 JSON을 확인할 수 있게 한다.



조건:

\- `<pre>`로 보기 가능

\- 너무 긴 경우 스크롤 가능



\## 8. HTML Export 연결



가능하면 생성 결과에서 HTML export 버튼을 만든다.



조건:

\- `/api/export?format=html`에 현재 page JSON을 POST

\- 성공 시 새 창에 HTML을 열거나 다운로드 가능한 Blob으로 처리

\- 구현이 복잡하면 버튼 placeholder만 둔다.

\- PNG/PDF export는 아직 버튼을 비활성화하거나 placeholder 안내만 한다.



\## 9. 검증



작업 완료 후 다음 명령을 실행한다.



npm.cmd run typecheck

npm.cmd run build

npm.cmd run lint



완료 후 보고할 것:

1\. 변경 파일 목록

2\. 생성한 UI 페이지 목록

3\. 생성한 form 컴포넌트 목록

4\. /api/generate-page 연결 방식

5\. HTML export 버튼 구현 여부

6\. 이미지 업로드의 현재 한계

7\. typecheck 결과

8\. build 결과

9\. lint 결과

10\. 다음 Agent 5에게 넘길 내용

