---
title: '26년 12월'
description: 월간 후론트
date: '2026-12-08T09:00:00.000Z'
series: '월간 후론트 2026'
seriesOrder: 7
---

11월은 보안 공지로 시작해서 보안 공지로 끝났다. Next.js가 권고 7건을 냈다. Vite 개발 서버에서 Critical RCE가 나왔다. Node는 CVE 16건을 한 번에 막았다. React Router가 7건, Fastify 플러그인이 26건을 냈다. 그 사이 Optimizely 스니펫 하나가 Zoom과 BBC와 GitLab에 악성 스크립트를 실어 날랐고 정식 Trusted Publishing 파이프라인이 백도어를 provenance까지 붙여 npm에 올렸다.

반대편에서는 모두가 에이전트용 매뉴얼을 쓰고 있었다. Storybook 11은 디자인 시스템을 에이전트가 읽는 교과서로 만들겠다고 했고 Chrome 팀은 에이전트가 웹 개발에서 틀리는 10가지를 목록으로 냈다. Vercel과 shadcn은 에이전트가 조립할 UI 동작 라이브러리를 내놨다. 그런데 Evil Martians는 에이전트가 타입 에러에 쓰는 시간이 1%도 안 된다는 데이터를 들고 왔다.

두 흐름은 같은 곳에서 만난다. **AI가 코드를 읽는 값이 싸졌다.** 만드는 쪽도 찾는 쪽도 공격하는 쪽도 그 할인을 받는다.

이번 호 표지는 그 할인 영수증을 직접 공개한 Next.js 이야기다.

---

## 이달의 표지

새 버그보다 오래 묵은 버그가 더 많이 나왔다

Next.js 팀이 [올해 보안 권고가 51건이나 된 이유](https://nextjs.org/blog/how-were-using-ai-to-make-nextjs-more-secure)를 직접 해명했다. 숫자부터 보자. 2024년 6건, 2025년 14건, 2026년은 글을 쓴 시점에 51건이다. 그중 70%가 1년 넘은 코드에서 나왔다. 3년 넘은 코드만 따로 세도 43%다. 1년이 안 된 새 코드에서 나온 건 30%뿐이다.

팀이 내놓은 설명은 하나다. **AI가 오래된 버그를 찾는 비용을 바닥까지 끌어내렸다.** Next.js가 갑자기 엉성해진 게 원인이 되려면 새 코드 비중이 높아야 한다. 숫자는 반대쪽을 가리킨다.

같은 달 다른 프로젝트 공지에도 같은 지문이 찍혀 있다. Node 11월 보안 릴리스의 제보자 중 Chris Rohlf는 Claude와 Anthropic Research와 협업해 5건을 보고했다. Vite의 Critical RCE 리포트도 AI 지원으로 제출됐다. Dan Abramov는 Server Components의 Flight 프로토콜을 무작위 값 그래프로 [퍼징](https://github.com/react/react/pull/37936)해서 스트림 버그 6건과 writer 버그 3건을 건졌다.

Next.js의 대응책은 이렇다.

- **정기 보안 릴리스**: 대략 월 1회로 바꾸고 미리 공지한다.
- **새 코드**: 모든 PR에서 Vercel Agent의 Security Review가 공격자 관점으로 변경을 검증한다.
- **기존 코드**: 버그 바운티, 내부 보안 봇, Trail of Bits 수동 감사.
- **의존성**: 이미지 코덱을 메모리 안전한 구현으로 교체하는 중이다.
- **경고**: 16.4부터 `next dev`와 `next build`가 알려진 취약 버전이면 경고하고 DevTools에 Vulnerability Insight가 뜬다.

문제는 할인을 공격자도 받는다는 점이다. 11월 18일 공개된 [React2STEAL](https://opensourcemalware.com/blog/react2steal-github-actions)은 하이재킹된 GitHub 계정의 Actions 러너로 인터넷의 Next.js 서버를 훑는다. 노리는 건 새 취약점이 아니다. 이미 패치가 나온 React2Shell(CVE-2025-55182, CVSS 10.0)과 미들웨어 우회(CVE-2025-29927)다. 피해 호스트명은 최소 1,281개이고 약 11분마다 새 전리품이 공개 저장소에 커밋됐다. 훔친 AI 제공자 키가 진짜인지 확인하는 호출까지 피해 서버가 대신 보내게 만든다.

> **취약점 찾는 값이 싸지면 패치 안 한 서버의 값도 싸진다.**

그리고 내 `npm audit`은 0건이라고 말한다. Zach Leatherman이 [도구가 audit 결과를 숨기고 있다](https://www.zachleat.com/web/npm-audit-report/)고 고발했다. 새로 만든 create-next-app 프로젝트는 `npm audit` 0건이다. 그런데 Next.js가 `node_modules/next/dist/compiled`에 묶어 넣은 고유 의존성 139개를 따로 감사하면 low 11, moderate 2, high 19, critical 3이 나온다. 건수가 곧 도달 가능한 위험은 아니다. 다만 0이라는 숫자를 믿을 근거도 없다.

할 일은 넷이다.

1. **월간 보안 릴리스를 캘린더에 박아라.** 공지가 미리 나오니 패치 날짜를 미리 잡을 수 있다.
2. **lockfile에서 버전을 확인해라.** react, next와 함께 `react-server-dom-webpack`, `react-server-dom-turbopack` 같은 전이 의존성까지 본다.
3. **로그를 grep해라.** `x-middleware-subrequest`가 5번 반복된 요청, 클라우드 메타데이터 주소를 가리키는 `/_next/image?url=`, `Next-Action: x` 헤더와 멀티파트 boundary `bissa_cve_boundary`, 웹 서버에서 AI 제공자 API로 나가는 호출이 지표다.
4. **흔적이 있으면 성공했다고 가정해라.** 서버 프로세스가 읽을 수 있던 비밀을 전부 교체한다. `NEXT_PUBLIC_` 접두 키는 이미 브라우저에 나가 있으니 무조건 교체 대상이다.

---

## 숫자로 보는 11월

이번 달을 열 개로 압축하면

|                  숫자 | 무엇                                                                                 |
| --------------------: | :----------------------------------------------------------------------------------- |
|              **51건** | Next.js의 2026년 보안 권고 (글 작성 시점, 2024년은 6건)                              |
|               **70%** | 그 51건 중 1년 넘은 코드에서 나온 비율                                               |
|              **16건** | Node 11월 보안 릴리스가 고친 취약점 (high 7건)                                       |
|               **9.1** | Vite 개발 서버 RCE의 CVSS v4 점수                                                    |
|              **35건** | npm audit 0건 뒤에 숨어 있던 Next.js 번들 의존성 취약점                              |
|             **178곳** | Optimizely 스니펫으로 악성 JS를 받은 조직                                            |
|              **75분** | 악성 bee-js 13.3.0이 npm latest에 걸려 있던 시간                                     |
|         **52% → 91%** | Chrome 팀 eval에서 가이드 없는 에이전트와 Modern Web Guidance를 쓴 에이전트의 통과율 |
| **22초 이상 → 2.7초** | 느린 연결에서 X 프로필의 첫 게시물이 뜨기까지                                        |
|           **1% 미만** | 코딩 에이전트가 타입 에러에 쓴 시간 비중                                             |

---

## 이달의 판정표

표만 보고 닫아도 이번 달 할 일은 다 파악된다

| 판정 | 항목                                                               | 한 줄                                                |
| :--- | :----------------------------------------------------------------- | :--------------------------------------------------- |
| 즉시 | **Next.js 16.4.5 / 15.5.29**                                       | use cache 테넌트 간 캐시 유출 포함 7건               |
| 즉시 | **Vite 8.3.7 / 8.2.5 / 8.1.7 / 7.3.8 / 6.4.6**                     | 네트워크에 노출된 개발 서버 RCE                      |
| 즉시 | **Node 26.13.1 / 24.22.3 / 22.23.5**                               | 다른 연결의 메모리가 새는 HTTPS 버그                 |
| 즉시 | **React Router 8.5.2 / 7.18.6**                                    | 권고 7건, 6.x 패치는 없다                            |
| 즉시 | **Fastify 플러그인**                                               | 경로 스코프 미들웨어 우회 critical                   |
| 즉시 | **pull_request_target 기본 차단**                                  | 12월 2일부터 공개 저장소에서 막힌다                  |
| 검토 | **Storybook 11 Beta**                                              | skills와 헤드리스 CLI. 12월 정식 목표                |
| 검토 | **Modern Web Guidance 1.0**                                        | 에이전트 통과율 52%에서 91%로                        |
| 검토 | **Postgres.js 4**                                                  | 새 스케줄러와 AbortSignal. 타입 추론 기본값이 바뀐다 |
| 검토 | **Vitest 5.1**                                                     | 마지막 실행 이후 영향받은 테스트만                   |
| 검토 | **React Flow 13**                                                  | 2년 만의 메이저. 스토어 분할과 CSS layer             |
| 검토 | **Express 5 TracingChannel**                                       | 몽키 패치 없는 관측                                  |
| 검토 | **Redux Toolkit 2.15**                                             | 스토어마다 독립 RTK Query 런타임                     |
| 검토 | **Vite+**                                                          | 커밋 전 검사가 26초에서 4.5초로                      |
| 검토 | **vlt 공개 npm 미러**                                              | 계정 없이 설정 한 줄                                 |
| 검토 | **Playwright 1.65**                                                | 테스트 러너가 Bun에서 돈다                           |
| 관망 | **UI SDK**                                                         | 에이전트가 조립할 헤드리스 동작 50여 개. 베타        |
| 관망 | **Node 27 Alpha**                                                  | 첫 alpha 채널. node:sqlite가 stable로                |
| 관망 | **Parcel 3 Alpha**                                                 | Rust 단독 바이너리, 콜드 빌드 최대 100배             |
| 관망 | **TanStack DB 1.0 RC1**                                            | 오라클 테스트로 다진 RC. API가 크게 바뀐다           |
| 관망 | **Nudeps**                                                         | 번들러 없이 bare specifier import                    |
| 관망 | **TanStack Redact 0.3**                                            | 지난 호 그 런타임. 리렌더 CPU 2배 보고               |
| 관망 | **Next.js의 Go 실험**                                              | Go 라우트 핸들러와 Switchyard                        |
| 관망 | **Text.js / Handwired / Kitesurf 외**                              | 지금 쓰면 안 되지만 재밌다                           |
| 참고 | Optimizely 사고, 에이전트와 TypeScript, X 재구축, disabled 버튼 외 | 아래 참조                                            |

---

## 즉시

이번 주 안에 끝내라. 미루면 그게 사고다

### Next.js

Cache Components가 또 즉시 칸에 왔다

11월 3일 [보안 릴리스](https://nextjs.org/blog/november-2026-security-release)가 나왔다. High 1건, Medium 6건이다. 지난 호 즉시 1번도 use cache RCE였다. 이번에도 7건 중 3건이 use cache 계열이다.

```sh
npm install next@16.4.5   # Active LTS
npm install next@15.5.29  # Maintenance LTS
```

**테넌트 간 캐시 유출** (GHSA-mfr8-8qww-v76h, High). 같은 public use cache 함수를 직접 호출하면서 `unstable_cache` 안에서도 호출하고 그 함수가 테넌트 ID 같은 root param을 읽는 구조가 대상이다. 콜드 캐시를 채우는 도중에 동시 요청이 남의 결과를 받아 저장하고 서빙한다. **멀티 테넌트 SaaS라면 다른 고객의 데이터가 나간다.**

**중첩 use cache** (GHSA-vc7v-qv4w-wrv8). 안쪽 함수가 root param을 읽고 느린 async 값을 남긴 채 바깥이 먼저 끝나면 의존성이 기록되기 전에 바깥 엔트리가 저장된다. 테넌트, 사이트, 로케일별 콘텐츠가 다른 경계로 샌다.

**바이너리 인자 충돌** (GHSA-rhh4-g77r-r9qj). Blob처럼 서로 다른 바이너리 인자가 같은 캐시 식별자를 만든다. 인자로 사용자를 구분하는 앱은 남의 결과를 받는다.

나머지 넷은 조건이 더 좁다. `next start`로 셀프호스팅하면서 Partial Prefetching을 끈 앱의 공유 셸 캐시 오염. 셀프호스팅 앱이 fetch한 Response를 그대로 반환할 때 HTTP/1.1 파이프라이닝 프록시 뒤에서 응답이 엉뚱한 클라이언트로 가는 문제(GHSA-pc58-hwjq-p385). Edge Route Handler에서 `NextResponse.cookies.set()`으로 설정한 쿠키가 내부 헤더 `x-middleware-set-cookie`로 노출돼 HttpOnly여도 same-origin JS가 읽는 문제(GHSA-f3mh-rxg3-f5g2). 조작된 이미지가 AVIF로 오분류돼 `dangerouslyAllowSVG: false`를 우회하는 문제(GHSA-7qx7-33qx-rqx2).

Netlify를 쓰면 OpenNext 어댑터도 v5.16.6으로 같이 올려야 한다. 패치 후에는 `use cache`와 `unstable_cache`를 섞어 쓰는 코드, root param을 읽는 캐시 함수부터 검색해라.

### Vite

--host 한 줄이 원격 코드 실행 입구가 된다

[GHSA-p4f5-76q4-ffq7](https://github.com/vitejs/vite/security/advisories/GHSA-p4f5-76q4-ffq7). CVSS v4 9.1, Critical이다. CVE 번호가 아직 없어서 **CVE 기반 스캐너는 이 건을 놓친다.** npm audit이나 Dependabot처럼 GHSA를 보는 도구로 확인해라.

조건은 하나다. `--host`나 `server.host`로 개발 서버를 네트워크에 노출했을 때. 인증도 사용자 상호작용도 필요 없이 HTTP 요청 하나로 끝난다.

원인은 리졸버의 가상 모듈 `__vite-browser-external:<suffix>`와 `__vite-optional-peer-dep:<suffix>`다. URL에서 온 모듈 ID를 이스케이프 없이 모듈 코드에 박아 넣는다. 여기서 길이 두 갈래로 열린다. 주입한 import는 `server.fs` 검사를 통과해 허용 목록 밖 파일을 읽는다. 그리고 `new Worker`와 `import.meta.glob` 값을 추출할 때 Vite가 쓰는 `eval`을 타고 서버에서 코드가 돈다. `globalThis.process.getBuiltinModule` 우회가 가능해서 require 차단은 경계 역할을 못 한다.

```sh
# 쓰는 라인에 맞춰
vite@8.3.7 | 8.2.5 | 8.1.7 | 7.3.8 | 6.4.6
vite-plus@1.5.1
```

v8 라인의 취약 코드는 Rolldown 바이너리 안에 있다. 8.3.7과 8.2.5는 Rolldown 1.2.17, 8.1.7은 Rolldown 1.1.7의 수정에 기댄다. 모노레포라면 Storybook의 builder-vite, Vitest처럼 vite를 간접으로 끌어오는 패키지가 lockfile에서 어느 버전을 잡는지까지 봐라. Docker나 devcontainer 포트 포워딩, 모바일 기기 테스트용 `--host` 스크립트, 팀 공용 개발 서버가 노출 경로가 되기 쉽다. 패치 전 임시 조치는 localhost 바인딩뿐이다.

### Node

HTTPS 서버가 옆 연결의 메모리를 흘린다

[11월 보안 릴리스](https://nodejs.org/en/blog/vulnerability/november-2026-security-releases)는 16건이다. high 7, medium 6, low 3. 대부분 HTTP/2와 TLS 경로이고 인증 없이 원격에서 건드릴 수 있는 건이 많다.

```sh
# 수정 버전
v26.13.1 / v24.22.3 / v22.23.5
```

헤드라인은 CVE-2026-123864다. HTTPS에서 길이 0 TLS write가 HTTP 파서 콜백 안에서 `llhttp_execute()`를 재진입시킨다. 결과는 use-after-free와 heap 범위 밖 읽기다. **다른 연결의 메모리가 요청 본문으로 복사된다.** TLS 개인키와 다른 사용자의 요청까지 포함이다. 발동 조건은 핸들러가 본문이 끝나기 전에 `res.flushHeaders()`를 부르고 이후 비어 있지 않은 chunk로 `res.end()`를 부르는 것. 거기에 본문을 echo하거나 저장하는 라우트가 있어야 한다. 평문 `node:http`는 해당 없다.

HTTP/2 쪽에도 같은 계열이 있다. 스트림 teardown 중 backpressure에 걸린 write가 해제된 응답 버퍼를 계속 참조해 다른 연결의 응답이 상대에게 나간다(CVE-2026-123866). 24와 26에서는 상대가 RST_STREAM만 보내도 유도된다. `respondWithFile()`의 use-after-free(CVE-2026-123874), 프로토콜 에러 뒤 세션이 정리되지 않아 메모리와 FD가 영구히 새는 버그(CVE-2026-123865)도 있다.

TLS 쪽은 SNICallback이나 OCSP 콜백을 쓰는 서버가 uncaught exception으로 죽는 문제(CVE-2026-126051), TLS 1.2 재협상으로 servername을 바꿔 호스트별 클라이언트 인증서 정책을 우회하는 문제(CVE-2026-123872)다. medium에는 `addContext(host, { ca })`가 default CA로 fail-open되는 호스트별 mTLS 우회가 섞여 있다.

SSR 서버, BFF, 커스텀 Next.js 서버처럼 Node가 TLS나 HTTP/2를 직접 끊는 곳이 1순위다. 앞에 프록시나 CDN이 있으면 노출 경로는 줄어든다. 컨테이너 베이스 이미지를 다시 빌드하고 `.nvmrc`, `engines`, Dockerfile의 버전 핀도 같이 바꿔라.

### 나머지 셋

버전 하나 올리거나 설정 하나 여는 것들

- [**React Router 8.5.2 / 7.18.6**](https://github.com/remix-run/react-router/releases/tag/react-router%408.5.2): 권고 7건이다. 서버 렌더링 DoS, 프로토타입 오염, 라우트 매칭 DoS, RSC 리다이렉트 XSS, CSRF, 오픈 리다이렉트가 섞여 있다. `npm ls react-router @react-router/node @react-router/serve @react-router/dev`로 설치된 사본을 전부 확인해라. 프레임워크 안에 중첩된 사본은 상위 패키지를 올려야 풀린다. 빌드 전용 환경 변수 `IS_RR_BUILD_REQUEST`가 운영 환경에 남아 있지 않은지도 본다. **이미 배포된 이전 빌드는 빌드 당시 코드 그대로 돈다.** 재배포까지 해야 끝난다.
- [**Fastify 플러그인**](https://corgea.com/research/cve-2026-133120-133250-133212-124289-fastify-express-middie-reply-from-november-2026): 11월 16일부터 20일 사이 8개 플러그인에 권고 26건이 쏟아졌다. 핵심은 `@fastify/express`(4.0.10)와 `@fastify/middie`(9.3.8)의 경로 스코프 미들웨어 우회(critical), `@fastify/reply-from`(12.9.1)의 request smuggling이다. 당장 못 올리면 인증을 Fastify `preHandler` 훅에서 `request.routeOptions.url` 기준으로 처리하는 게 권장 우회책이다. Fastify 본체도 5.12.8에서 critical proxy prefix escape를 막았다.
- [**pull_request_target 기본 차단**](https://github.blog/changelog/2026-11-02-pull_request_target-blocked-by-default-december-2): 12월 2일부터 공개 저장소에서 이벤트 정책이 허용하지 않으면 이 트리거가 막힌다. 라벨러나 포크 PR 코멘트 봇이 갑자기 안 돈다면 이게 원인이다. 필요한 워크플로만 파일 단위로 허용하고 나머지는 기본 규칙을 두는 게 보안상 낫다. 허용해도 포크 코드를 체크아웃해서 실행하는 구조는 피해라.

---

## 검토

올릴 값어치는 있는데 전부 조건이 붙는다

### Storybook 11 Beta

디자인 시스템이 에이전트의 교과서가 된다

[Storybook 11 베타](https://storybook.js.org/blog/storybook-11-beta/)의 구호는 agent-ready design systems다. 컴포넌트, 스토리, 테스트가 에이전트에게 필요한 핵심 컨텍스트라는 관점이다. 12월 정식이 목표다.

- **Skills**: `ui-workflow`는 컴포넌트로 UI를 만들고 스토리를 쓰고 테스트한 뒤 사람 리뷰용으로 내미는 흐름을 안내한다. `component-docs`는 기존 컴포넌트의 API와 예제를 토큰 효율적으로 조회한다. 업그레이드하면 저장소에 자동 설치되고 Claude Code와 Codex 플러그인으로도 나온다.
- **헤드리스 CLI**: `storybook tools docs list/show`, `storybook tools test run`(Vitest 기반 기능·접근성 테스트), `storybook tools review create`(변경된 컴포넌트와 영향받는 페이지의 스토리를 묶은 리뷰). 개발 서버가 없어도 돈다.
- **CSF 4**: `preview.meta()`와 `meta.story()` 팩토리로 완전한 타입 안전성. 코드모드가 있고 CSF 3도 그대로 돈다.
- **docgen 교체**: React는 `react-component-meta`가 react-docgen 계열을 대체한다. 서버 사이드 docgen이 기본값이고 TS 타입에서 props를 읽는다. **`propTypes`는 더 이상 읽지 않는다.**

팀 측정으로 패키지는 v10보다 25% 작고 대형 프로젝트에서 컨텍스트 전달이 최대 10배 빠르다.

**조건이 많다.** 최소 버전이 Node 22.12, TypeScript 5.9, Vite 6.3, Vitest 4.0, React 18, Next.js 15, Angular 21로 올랐다. 서버 사이드 docgen이 TypeScript compiler API를 쓰는데 TypeScript 7은 그 API를 제공하지 않는다. 앱을 TS 7로 올릴 계획이면 Storybook용 TS 6을 `package.json` alias로 분리해야 한다. Create React App preset과 Yarn PnP 지원은 빠졌다. `@storybook/test-runner`는 공식 지원이 끝났으니 `addon-vitest`로 옮길 계획을 잡고 Webpack 기반 `@storybook/nextjs`도 deprecated라 `nextjs-vite`를 봐야 한다. 10 미만이면 10을 먼저 거쳐야 한다. **디자인 시스템 저장소에서 브랜치 하나 따서 `npx storybook@next upgrade`를 돌리고 Controls와 props 표가 어떻게 바뀌는지부터 비교해라.** 프로덕션은 RC 이후다.

### Modern Web Guidance 1.0

에이전트는 아직 focus trap을 손으로 짠다

Chrome 팀이 [AI가 웹 개발에서 틀리는 10가지](https://developer.chrome.com/blog/top-10-things-ai-gets-wrong-in-web-dev)를 냈다. 같이 나온 [Modern Web Guidance 1.0](https://developer.chrome.com/blog/modern-web-guidance-v1)은 Baseline 데이터와 모범 사례를 에이전트 skill로 넣어 주는 도구다. 자체 eval에서 에이전트 평균 통과율이 가이드 없이 52%, 가이드를 쓰면 91%였다.

목록이 곧 디자인 시스템 감사 체크리스트다.

- **접근성**: 수동 탭 트랩 대신 modal `<dialog>`나 `inert`. 폼 검증은 JS blur 대신 `:user-invalid`. 포맷 힌트는 placeholder 말고 `aria-describedby`. `scroll-behavior: smooth`를 전역으로 걸면서 reduced-motion을 빠뜨리는 실수.
- **UX**: JS 오버레이 대신 `popover`, 진입·퇴장 애니메이션은 `@starting-style`과 `transition-behavior`. 다크 모드는 `color-scheme`과 `light-dark()`.
- **성능**: `scheduler.yield()`, `content-visibility: auto`와 `contain-intrinsic-size`. CLS는 `font-size-adjust`, `dvh`/`svh`가 빠지기 쉽다.
- **보안**: 에이전트는 시키지 않으면 CSP를 안 단다. 직접 만든 sanitizer 대신 `setHTML()`과 DOMPurify fallback, nonce CSP에는 `'strict-dynamic'`과 `'report-sample'`.

```sh
npx modern-web-guidance@latest install
```

**Modal, Popover, Tooltip, Form 컴포넌트를 이 목록에 대 보면 JS 상태 머신 몇 개가 사라진다.** 조건은 둘이다. 통과율은 Chrome 팀 자체 eval이고 홍보 성격이 섞여 있다. `scheduler.yield()`나 scroll-state 쿼리는 브라우저 지원과 fallback을 확인해야 한다.

### Postgres.js 4

느린 쿼리 뒤에 줄 서던 빠른 쿼리가 풀려난다

[Postgres.js 4.0](https://github.com/porsager/postgres/releases/tag/v4.0.0)은 공개 API 아래를 전부 다시 쓴 메이저다. 새 스케줄러가 바쁜 풀에서 가장 빨리 끝날 연결로 쿼리를 파이프라인한다. 릴리스 노트는 빠른 쿼리 p99가 2\~100배 좋아졌고 1ms 조회의 p99.9가 792ms에서 5ms가 됐다고 주장한다. `.signal(abortSignal)`로 큐에서 기다리는 쿼리를 거절하고 실행 중인 쿼리를 취소한다. **BFF나 SSR 서버에서 요청 취소를 DB까지 밀어 넣을 수 있다.** [4.1](https://github.com/porsager/postgres/releases/tag/v4.1.0)에서 `sql.batch()`와 `query_timeout`이 붙었고 Node 18 지원이 돌아왔다.

조건은 타입이다. `infer: false`가 기본값이 되면서 Date, boolean, Buffer, bigint가 서버가 요구하는 타입으로 인코딩된다. UTC가 아닌 타임존에서 `timestamp`/`date` 컬럼과 비교하는 Date는 UTC로 취급된다. `date_trunc('day', ${date})` 같은 쿼리에 `::timestamptz` 캐스트가 필요한지 README의 점검 쿼리로 먼저 확인해라. `sql.array()`는 제거됐고 CJS 빌드도 사라졌다. 급하면 `infer: true`로 v3 동작을 되돌릴 수 있다.

### Vitest 5.1

Git 없이도 바뀐 테스트만 돈다

[Vitest 5.1](https://main.vitest.dev/guide/recipes/affected-tests)의 `--since-last-run`은 각 테스트가 지난 실행에서 로드한 파일을 기록해 두고 그 파일이 바뀐 테스트만 다시 돌린다. dynamic import, mock, setup, snapshot 파일까지 기록한다. 직전에 실패한 테스트는 통과할 때까지 계속 돈다. Git이 없어도 되니 새 컨테이너나 에이전트 샌드박스에서도 쓴다.

역할 분담이 깔끔하다. 로컬 개발 루프와 에이전트 루프는 `vitest run --since-last-run`, PR CI는 `vitest run --changed origin/main`, 마무리 전에는 전체 실행 한 번. 공식 문서는 AGENTS.md에 이 명령을 넣는 예까지 보여준다.

**구멍 둘.** 어떤 테스트도 로드하지 않은 새 `.env`나 `__mocks__` 파일은 감지하지 못한다. 체크아웃이나 압축 해제로 과거 시각이 찍힌 파일도 놓친다.

### React Flow 13

2년 만의 메이저, 대신 CSS layer 하나를 챙겨라

[React Flow 13](https://xyflow.com/blog/react-flow-13-major-release)은 Zustand 5 전환에서 출발했다. 내부 스토어를 쪼갰고 노드 하나만 구독하는 `useNode`, `useEdge`가 생겼다. React Compiler로 컴파일해서 배포한다. 큰 플로우에서 리렌더가 준다는데 공지에 벤치마크 수치는 없다. [Vue Flow도 xyflow 가족에 합류](https://xyflow.com/blog/vue-flow-joins-xyflow)했다.

브레이킹이 꽤 된다. `onNodesChange`가 배열 대신 `NodeChangeset`을 받아 `changes.applyTo(nds)`로 적용한다. `applyNodeChanges`는 export에서 빠졌다. `useStore`는 여섯 개 스토어 훅으로 쪼개졌다. `colorMode` prop은 사라지고 `data-theme`나 `dark`/`light` 클래스로 자동 감지한다.

**디자인 시스템 팀이 볼 대목은 CSS다.** 번들 스타일이 전부 `xyflow`라는 CSS layer로 감싸졌다. Tailwind를 쓰면 스타일시트 맨 위에 `@layer theme, base, xyflow, components, utilities;`를 선언해 순서를 박아 둬라. 자체 layer 순서가 있다면 xyflow 자리를 명시해야 덮어쓰기가 예상대로 된다. 부모 변경 헬퍼 이름은 공지와 마이그레이션 가이드가 다르게 적었으니 실제 export를 코드에서 확인해라.

### Express 5 TracingChannel

몽키 패치 없이 라우트별 지연을 잰다

[Express 5 라우터가 TracingChannel을 발행한다](https://expressjs.com/en/blog/2026-11-17-express-tracing-channels/). 모든 미들웨어, 라우트 핸들러, `router.param()` 콜백마다 `express.router.request` 채널로 start, end, asyncStart, asyncEnd, error가 나간다. 컨텍스트에는 req, res, `/users/:id` 같은 라우트 패턴, handler, error가 실린다.

```js
dc.tracingChannel('express.router.request').subscribe({
  start({ req, route, handler }) {
    /* ... */
  },
  error({ handler, error }) {
    /* ... */
  },
});
```

APM이 `app.use`를 몽키 패치하던 시절의 문제(에러 핸들러 인자 4개 보존, instrument 파일 로드 순서, 번들링으로 express가 인라인되면 훅이 안 걸림)가 통째로 사라진다. 구독자가 없으면 비용은 거의 0이다. Express 업그레이드도 필요 없다. router v2.3.0에 들어 있으니 lockfile이 그 버전을 잡는지만 보면 된다. Node 18.19 이상이 필요하다.

**조건.** Express 4.x는 해당되는지 확인되지 않았다. 글의 OpenTelemetry 연결 예제는 부모 컨텍스트와 종료 처리를 직접 해야 해서 운영에 그대로 쓰기보다 참고용이다.

### 그 외 넷

상태 관리 하나, 툴체인 하나, 레지스트리 하나, 테스트 러너 하나

- [**Redux Toolkit 2.15**](https://github.com/reduxjs/redux-toolkit/releases/tag/v2.15.0): 스토어마다 독립 RTK Query 런타임을 갖는다. `api` 객체 하나를 여러 스토어가 공유할 때 생기던 SSR과 테스트 격리 문제가 풀렸다. Mark Erikson은 [3.0 로드맵](https://github.com/reduxjs/redux-toolkit/discussions/5536)도 공개했다. ESM 전용, 최소 TS 6, `state.api.queries`를 endpoint 이름 기준으로 중첩, `extraReducers`를 `respondTo`로 개명. **`Object.keys(state.api.queries)`처럼 캐시 상태를 직접 순회하는 코드는 지금 찾아 둬라.** 3.0은 6\~8개월 뒤 예상이고 계획은 바뀔 수 있다.
- [**Vite+**](https://www.bencodezen.io/blog/why-i-switched-to-vite-plus): Vue 코어 팀 Ben Hong이 약 97,000줄 Vue 3 프로젝트에 Vite+ 1.0을 붙여 쟀다. format+lint+type-check가 26.4초에서 `vp check` 4.5초로, type-aware lint가 13.6초에서 1.8초로 줄었다. `vue-tsc`와 테스트 시간은 그대로였다. 설정이 `vite.config.ts` 하나로 모이고 git hook과 Node 버전 고정까지 같이 온다. 벤치마크는 저자 프로젝트 한 건이다. 위 Vite RCE 때문에 vite-plus는 1.5.1부터 써라.
- [**vlt 공개 npm 미러**](https://vlt.io/blog/free-public-npm-mirror): 계정도 토큰도 없이 `npm i --registry=registry.vlt.io/upstream/npm` 한 줄로 쓴다. pnpm, yarn, bun도 같은 플래그다. 메타데이터를 훨씬 적게 내려줘서 클린 설치가 20\~70% 빨라진다고 한다. **패키지 수신 경로가 npm에서 제3자로 옮겨 간다는 뜻이기도 하다.** 사용량 한도는 공개되지 않았다. CI에서 A/B로 재 보되 장애 시 대체 경로를 먼저 정해 둬라.
- [**Playwright 1.65**](https://github.com/microsoft/playwright/releases/tag/v1.65.0): 테스트 러너가 Bun에서도 돌고 failures 리포터가 생겼다. Bun 쪽엔 제약이 있고 기존 사용자에게 영향을 주는 브레이킹도 여럿이다. 릴리스 노트를 먼저 읽어라.

---

## 관망

지금 쓰면 안 되지만 6개월 뒤에 "그거 왜 몰랐지" 소리 안 들으려면

[**UI SDK**](https://ui-sdk.dev/docs/core/changelog/introducing-ui-sdk): Vercel과 shadcn이 컴포넌트 라이브러리에서 동작 계층만 떼어 냈다. roving focus, typeahead, popup, drag and drop과 거기 필요한 ARIA를 behavior 50여 개로 제공한다. 같은 behavior로 만든 완성 컴포넌트 50여 개가 React, Vue, Svelte, Solid, Web Components용으로 같이 나왔다. 스타일은 직접 입힌다. `definePrimitive`로 상태와 슬롯을 한 번 정의하고 프레임워크 어댑터의 `createParts`로 Root, Trigger, Content를 뽑는 구조다. 에이전트가 페이지를 읽고 조작하는 `createAgent`(`snapshot()`, `act()`, `allow` 권한 함수)와 WebMCP 도구 등록까지 들어 있다. **Radix, Base UI, React Aria 위에 디자인 시스템을 쌓은 팀이라면 비교 대상이 하나 늘었다.** 베타라 API가 바뀔 수 있고 `allow` 규칙을 느슨하게 두면 에이전트가 페이지를 마음대로 만진다.

[**Node 27 Alpha**](https://nodejs.org/en/blog/release/v27.0.0-alpha.0.0.0): 새 릴리스 일정의 첫 alpha다. 메이저는 Current가 되기 전에 6개월 alpha를 거치고 v27 정식은 2027년 4월 예정이다. V8이 15.6으로 올라 `Math.sumPrecise()`, `Iterator.zip()`이 기본으로 켜졌다. 기본 힙 한도가 물리 메모리의 절반(256MB\~4GB)으로 바뀌고 Buffer 메모리도 한도에 들어간다. 컨테이너 메모리 제한을 걸어 둔 서버는 숫자를 다시 봐야 한다. 이후 alpha에서 [node:sqlite가 stable로 승격](https://github.com/nodejs/node/pull/67654)됐다. 클래스명은 `Database`/`Statement`이고 `DatabaseSync`는 deprecated alias가 됐다. 모든 API가 동기 실행이라 요청 경로에 무거운 쿼리를 올리면 이벤트 루프가 막힌다. James Snell은 OS 스레드 풀을 공유하는 [그린 스레드 실험 PR](https://github.com/nodejs/node/pull/67288)도 올렸다. 워커 1,000개 기준 메모리가 약 1GB로 일반 worker thread의 6.7GB보다 훨씬 적다(저자 수치). 브라우저 스타일 Web Worker API도 main 브랜치에서 기본으로 켜졌다. CI에 alpha 잡 하나 추가해서 SSR과 빌드 스크립트가 깨지는지만 봐 둬라.

[**Parcel 3 Alpha**](https://v3.parceljs.org/blog/v3-alpha/): Parcel 코어가 Node 없이 도는 Rust 단독 바이너리가 됐다. React Spectrum 콜드 빌드가 Parcel 2보다 최대 100배 빠르다(팀 측정). 네이티브 플러그인은 Rust, Go, Swift로 쓰고 JS 플러그인은 내장 QuickJS 런타임에서 돈다. React Compiler(opt-in), Tailwind, MDX가 내장이고 RSC 지원은 베타다.

[**TanStack DB 1.0 RC1**](https://tanstack.com/blog/tanstack-db-1.0-rc1-going-all-in-on-oracles): 반응형 클라이언트 데이터 레이어가 API 안정 단계에 들어섰다. 1.0 준비의 중심이 기능 추가가 아닌 테스트라는 게 재밌다. 단순한 참조 모델(오라클)이 기대 결과를 계산하고 실제 DB와 비교한다. 에이전트가 버그를 찾을 때마다 규칙을 오라클에 추가해 회귀를 막는다. 오라클 테스트 파일이 15개 패키지에 211개다. 변경 폭은 크다. mutation handler가 값을 반환하는 대신 `await`로 동기화를 기다리고 `useLiveQuery`의 dependency array가 사라졌고 에러가 `isLoadingError`, `isCrashed`, `isSyncError`로 쪼개졌다. **핸들러가 refetch를 안 하면 낙관적 변경이 조용히 되돌아가는데 타입 에러로 안 잡힌다.** 설치 태그는 `@rc`다.

[**Nudeps**](https://lea.verou.me/blog/2026/nudeps/): Lea Verou와 Dmitry Sharabin이 번들러가 하는 일 중 bare specifier 해석만 떼어 냈다. `npx nudeps install`을 돌리면 의존성을 `client_modules/`로 복사하고 import map 주입 스크립트를 만든다. HTML에 `<script src="/importmap.js"></script>` 한 줄이면 끝이다. 자기 코드는 건드리지 않는다. 문서 사이트나 컴포넌트 플레이그라운드처럼 빌드 파이프라인이 부담스러운 곳에 맞다. 지금은 npm 전용이고 CJS 지원은 매우 실험 단계다.

[**TanStack Redact 0.3**](https://github.com/TanStack/redact/releases/tag/%40tanstack%2Fredact%400.3.0): 지난 호 관망의 그 브라우저용 React 재구현이다. 0.3에서 Webpack과 Rspack용 SPA 플러그인이 붙었다. 대신 숫자 하나가 따라왔다. [한 테스터가 프로덕션 사이트 두 곳에서 리렌더 CPU 비용이 약 2배](https://github.com/TanStack/redact/issues/75)라고 보고했다. **번들을 최대 70% 깎는 대가로 리렌더 CPU를 두 배 낼 수도 있는 거래다.** Safari, Firefox, hidden-tab 동작은 문서상 미검증이다.

**Next.js의 Go 실험**: Tim Neutkens가 [route.go로 App Router 라우트를 쓰는 실험 PR](https://github.com/vercel/next.js/pull/100130)을 머지했다. Turbopack이 컴파일하고 감독되는 Go worker가 실행한다. Rust도 같은 경로를 따를 수 있다고 언급했다. 따로 [Switchyard](https://github.com/vercel/next.js/pull/101695)는 Go 서버를 `next start` 앞단에 두는 실험이다. 지금은 요청을 Node로 넘기기만 하고 홉 하나에 요청당 약 50µs가 든다. 목표는 라우팅을 Node 밖으로 옮기는 것이다. `__NEXT_EXPERIMENTAL_SWITCHYARD`로 켠다. 셀프호스팅 팀이라면 장기 관찰 대상이다.

**나머지 구경거리**: [Text.js](https://textjs.org/)(DevTools 콘솔을 화면으로 쓰는 React 19 프레임워크. 라우팅, Suspense, 키보드 입력, ASCII 폰트). [Handwired](https://chenglou.me/handwired/)(Pretext 제작자의 신작. 일반 JS를 ReLU와 행렬곱으로 된 정확한 신경망으로 컴파일해 GPU에서 돌린다). [Kitesurf](https://blog.cloudflare.com/kitesurf-open-source/)(Cloudflare의 에이전트용 실험 브라우저가 오픈소스로. Chromium 없이 Workers isolate에서 JS를 돌리고 레이아웃은 Rust를 WASM으로). [djs](https://github.com/earendil-works/djs)(Armin Ronacher의 suspend anywhere JS 엔진. await 도중 VM 상태를 스냅샷해 다른 곳에서 재개). [Exact](https://ccheever.expo.app/)(Expo 공동 창업자의 Rust 앱 프레임워크. 에이전트가 쓰고 테스트하게 설계한 제약 언어 Contract로 UI를 쓴다. Andrew Clark는 자기가 그리는 React 20 방향과 비슷하다고 평했다). [BrowserPod 4.0](https://browserpod.io/blog/browserpod-40/)(브라우저 탭에서 수정 없는 Node 22와 pnpm을 돌리는 WASM microVM, 이제 무료). [unkernel](https://unkernel.dev/)(Nitro 제작자가 실제 Linux 커널을 WebAssembly로 컴파일했다. 1초 안에 셸이 뜬다). [Declarative Dragging](https://declarative-dragging.github.io/)(가능한 결과만 선언하면 드래그 인터랙션을 만들어 주는 실험 라이브러리 Dragology). [Remotion Studio](https://www.remotion.dev/blog/make-videos-programmatically-interactively-and-agentically)(타임라인에서 드래그하고 트림하면 결과가 소스 코드로 써진다). [Ladybird 알파](https://ladybird.org/posts/alpha/)(JS 엔진까지 처음부터 만든 독립 브라우저).

---

## 손대지 말 것

이 목록만 알아도 하루는 번다

| 지뢰                                                      | 왜                                                                                              |
| :-------------------------------------------------------- | :---------------------------------------------------------------------------------------------- |
| **@ethersphere/bee-js 13.3.0**                            | 유효한 provenance를 단 악성 릴리스. 13.2.0으로 고정                                             |
| **npm audit 0건**                                         | Next.js는 의존성을 dist/compiled에 번들해서 감사 경로에서 빠진다                                |
| **React Router 6 / Remix 2**                              | 권고 두 건에 패치된 6.x가 없다. 7이나 8로 옮겨야 한다                                           |
| **Node 24.18 이상 장기 실행 서버의 기본 Buffer.poolSize** | 64 KiB 풀이 off-heap 메모리를 붙잡는다 (아래 참조)                                              |
| **서드파티 스니펫 + strict-dynamic 또는 unsafe-eval**     | Optimizely 사고에서 공격 스크립트를 그대로 통과시켰다                                           |
| **Node 27 alpha와 구버전 Node 사이의 structuredClone**    | 직렬화 포맷이 바뀌어 서로 못 읽는다                                                             |
| **Node TLS 1.2 재협상 의존**                              | Node 27에서 기본 비활성화 예정. allowRenegotiation opt-in이 필요해진다                          |
| **semantic-release 26**                                   | Node 26.13 이상 필수, npm 12 번들                                                               |
| **jsdom 31.0**                                            | 새 CSS 엔진과 canvas 백엔드 교체, 블로킹 스크립트에서 파싱 정지. DOM 테스트 결과가 바뀔 수 있다 |
| **type-fest 6.0**                                         | TypeScript 6 필수                                                                               |
| **Vercel Data Cache를 그대로 둔 Hobby 팀**                | 11월 29일 Runtime Cache로 이관됐다. 읽기·쓰기 건당 과금이 생겼다                                |

Buffer.poolSize는 조금 풀어야겠다. 증상이 메모리 누수처럼 보이는데 힙 프로파일러에는 아무것도 안 잡힌다.

24.18.0에서 `Buffer.poolSize` 기본값이 8 KiB에서 64 KiB로 올랐다. 처리량을 올리려는 변경이었다. 그런데 [장기 실행 HTTP 프록시에서 메모리가 계속 오른다는 이슈](https://github.com/nodejs/node/issues/67235)가 올라왔다. 힙은 평평한데 external과 arrayBuffers만 오른다. 보고자의 프로덕션에서 24.22.1 기본값은 약 35\~45분마다 메모리 임계치에 닿아 재시작됐다. 같은 바이너리에서 poolSize만 8192로 되돌리자 1시간 넘게 평평했다.

의심되는 메커니즘은 이렇다. `allocUnsafe()`는 풀 크기의 절반보다 작은 요청을 공유 풀에서 잘라 준다. **오래 사는 작은 슬라이스 하나가 풀 블록 전체를 GC에서 붙잡는다.** 풀이 8배 커졌으니 슬라이스 하나가 붙잡는 양도 8배다. Next.js 쪽에서도 기본 `use cache` LRU 핸들러가 같은 함정에 걸렸다는 이슈가 있다. 1KB 항목 1만 개(LRU 계산상 약 9.9MB)에서 실제 arrayBuffers가 Node 24(8 KiB)에서 42MB, Node 26(64 KiB)에서 221MB였다.

급하면 시작 시점에 `require('buffer').Buffer.poolSize = 8192`를 박는다. 대가로 처리량 이점을 포기한다. 이슈는 보고 시점 기준 담당자도 라벨도 없는 Open 상태이고 증거도 보고자 한 명의 환경이다. **셀프호스팅 Next.js나 BFF를 며칠씩 띄워 두는 팀이라면 external과 arrayBuffers 그래프부터 열어 봐라.**

---

## 참고

당장 코드를 바꾸진 않지만 다음 분기 의사결정에 쓰일 것들

### 보안 사고 해부

- [Optimizely를 타고 대형 브랜드에 퍼진 악성 스크립트](https://blog.report-uri.com/worlds-largest-brands-infected-with-malware-via-optimizely/): 11월 16일 공격자가 Optimizely 대시보드의 Project JavaScript 필드에 로더를 심었다. 스니펫의 나머지는 그대로라 `cdn.optimizely.com`의 정상 인증서로 서빙됐다. Report URI가 확인한 스니펫 1,611개 중 188개가 감염됐고 조직으로는 178곳이다. 페이로드는 암호화폐 주소 바꿔치기, 카드 스키밍, 쿠키와 스크린샷 탈취, iOS 익스플로잇 킷 배포를 한꺼번에 했다. **CSP 분석이 진짜 교훈이다.** 호스트 256개 중 페이로드를 막은 건 24곳(15%)뿐이었다. `cdn.optimizely.com`을 허용한 정책은 소용없었다. `'strict-dynamic'`은 스니펫이 삽입하는 스크립트를 같이 믿어서 공격을 통과시켰다. Optimizely 문서가 권하는 `'unsafe-eval'`은 인라인 fallback을 eval로 실행시켰다. 결제 입력을 호스티드 iframe으로 받은 곳은 스키머가 못 건드렸다. 서드파티 태그에 코드 쓰기 권한이 있다는 건 내 사이트에서 코드를 돌릴 권한이 있다는 얘기다.
- [Trusted Publishing으로 게시된 악성 npm 릴리스](https://socket.dev/blog/bee-js-compromise): `@ethersphere/bee-js` 13.3.0이 프로젝트의 정식 워크플로로 빌드되고 게시돼서 유효한 SLSA provenance가 붙어 있었다. **provenance는 어디서 빌드됐는지 증명할 뿐 소스가 검토됐는지는 보장하지 않는다.** GitHub release 생성만으로 publish가 트리거됐고 release 경로에서는 테스트가 건너뛰어졌고 보호 브랜치 검증도 environment 승인도 없었다. 그래서 73초 만에 게시됐다. 사내 컴포넌트 라이브러리를 Actions로 배포한다면 publish environment에 required reviewers와 태그 제한을 걸어라. npm 12, pnpm 10 이상, Bun, Deno는 검토 안 된 의존성 설치 스크립트를 기본으로 막는다.
- [일주일 안 된 패키지는 설치 금지](https://brunoj.com/nothing-installs-at-our-company-until-its-a-week-old/): 최근 탈취 사고 다수가 몇 시간 안에 발견된다는 데 착안해 회사와 npm 사이에 7일 미만 릴리스를 거부하는 프록시를 뒀다. 12일간의 실제 수치와 깨진 lockfile 사례, 쿨다운이 못 막는 것까지 정리했다. bee-js의 노출 시간이 75분이었다는 점과 같이 읽으면 설득력이 올라간다.
- [Bun을 쓰면 Dependabot이 의존성 대부분을 못 본다](https://charpeni.com/blog/the-bun-dependabot-gap-dependabot-alerts-dont-see-bun-lock): GitHub 의존성 그래프가 bun.lock을 파싱하지 않아서 알림이 직접 의존성만 덮는다.
- [Vercel 빌드가 알려진 악성 npm 버전을 차단한다](https://vercel.com/changelog/blocking-malicious-npm-packages-before-and-during-installation): 설치 전과 설치 중에 막는다. 모든 플랜, 설정 없음.

### 에이전트와 일하는 법

- [에이전트는 정말 TypeScript에서 더 잘하나](https://evilmartians.com/chronicles/type-errors-cost-our-coding-agents-under-one-percent-of-their-time): Evil Martians가 통념을 데이터로 찔렀다. 공개 벤치마크 3종 어디에서도 TypeScript가 순수 JavaScript를 못 이겼다. 수정 파일 기준으로 다시 라벨링해 같은 난이도에서 비교하면 TS 수정이 2\~6점 뒤졌다. 에이전트는 타입 체커를 거의 돌리지 않는다. 벤치마크 에이전트는 TS 런 195건 중 19건에서만 `tsc`를 실행했다. Claude Code에 typescript-lsp 플러그인을 깔아도 Opus 5.5가 75런 중 70런에서 `sed -i` 같은 셸로 편집해서 플러그인이 에러를 보고할 틈이 없었다. 에이전트 시간의 대부분은 코드 읽기(14\~44%)와 검증(30\~55%)이었다. 처방은 이렇다. AGENTS.md에 체크 명령을 명시하고 증분 체크로 수 초 안에 끝내고 `any`와 `@ts-ignore`를 막아 에러를 침묵시키지 못하게 하고 빠른 테스트를 게이트로 둔다. 저자 회사가 에이전트 벤치마크 서비스를 팔고 일부 실험은 표본이 작다.
- [JavaScript 프레임워크의 AI 비용](https://nolanlawson.com/2026/10/28/the-ai-cost-of-javascript-frameworks/): Nolan Lawson이 Claude에게 같은 포켓몬 앱을 12개 스택으로 5번씩 만들게 했다. 비용 중앙값은 Hono+htmx 2.67달러, Next.js 3.14달러, Angular 4.97달러 식이다. 그런데 실행마다 편차가 커서 대부분 쌍의 범위가 겹친다. 뚜렷한 차이는 브라우저로 보내는 JS였다. 중앙값이 Astro 0KB, SvelteKit 36KB, Next.js 142KB다. 프레임워크 선택 근거를 AI가 잘 쓰느냐 대신 전송 JS와 유지보수 비용으로 잡을 수 있다.
- [모노레포를 에이전트 친화로 바꿨더니 일주일에 버그 55개](https://www.devas.life/how-i-fixed-55-bugs-in-a-week-by-making-my-monorepo-more-agent-friendly/): Inkdrop 제작자가 feature 폴더 구조, 엄격한 lint 규칙, 새 테스트로 규율을 세우자 오래 묵은 버그가 줄줄이 드러났다.
- [깔끔한 코드가 gzip에선 더 커질 때](https://clarity.microsoft.com/blog/how-we-made-clarity-js-smaller/): Microsoft Clarity 팀이 에이전트로 50번 넘게 크기 실험을 돌려 gzip 기준 1,257바이트를 깎았다. `import * as X`를 값으로 쓰던 패턴을 named import로 바꾼 게 -444B로 가장 컸다. 반대로 공통 헬퍼를 추출하자 raw는 264B 줄었는데 gzip은 23B 늘었다. 번들 크기는 raw가 아닌 gzip으로 재라.
- [node-skills](https://github.com/jasnell/node-skills): James Snell이 node:sqlite, node:ffi, 권한 모델, 새 테스트 러너 기능처럼 LLM이 모르는 최신 Node를 에이전트 하네스에 보강하는 skill을 냈다.
- [코드 리뷰는 원래 코드 얘기가 아니었다](https://mattstromawn.com/writing/code-review-was-never-about-the-code/): 리뷰의 본래 목적은 의도대로 동작하느냐인데 그게 어려워서 좋은 코드냐로 바꿔치기해 왔다는 주장. 사람은 실제 브라우저와 실데이터에서의 동작 검증에 쓰고 코드 품질 점검은 AI에 맡기자고 한다. 고위험 도메인은 예외라고 저자도 인정한다.
- [Design by Playground](https://www.lukew.com/ff/2172/design-by-playground): Luke Wroblewski는 디자이너들이 에이전트로 질문 하나짜리 일회용 디자인 도구를 만들어 쓴다고 관찰한다. 변수를 돌려 보며 상태 매트릭스와 모션 값을 정하고 결론만 디자인 토큰으로 내보낸다. **handoff 단위가 시안에서 값이 담긴 토큰으로 바뀐다.**

### 디자인 시스템과 접근성

- [disabled 버튼의 규칙은 어디서 왔나](https://www.hipuku.dev/writing/where-the-disabled-button-got-its-rule): Material, Carbon, Polaris, Primer, Atlassian, React Aria, GOV.UK, shadcn/ui 8곳 모두 disabled 버튼은 클릭도 Tab 포커스도 막힌다. 이 규칙은 버튼이 아닌 메뉴에서 왔다. 1980년 Lisa UI Standards는 dim 처리된 항목도 사용자가 원하면 실행할 수 있다고 했는데 1983년 출시본 매뉴얼은 선택할 수 없다고 적었다. 바뀐 이유를 남긴 문서는 없다. disabled 라벨 대비는 시스템별로 1.36:1에서 3.35:1이다. **Polaris는 문서에선 disabled라 하고 코드에선 `aria-disabled="true"`에 `tabindex="-1"`을 더해 결국 탭 순서에서 뺀다.** Material의 `softDisabled`, Primer의 `inactive`처럼 포커스를 유지하는 비활성 상태를 Button에 따로 두는 걸 검토할 만하다.
- [몰입형 LLM 채팅을 접근 가능하게](https://smashingmagazine.com/2026/11/making-immersive-llm-chat-experiences-more-accessible/): Eric Bailey의 실무 체크리스트. 메시지마다 `aria-live`를 붙이지 말고 DOM 끝에 전용 live region 하나를 둔다. 안내는 스트리밍 도중이 아닌 응답이 끝난 뒤 한 번에 낸다. 텍스트 없는 로딩 애니메이션이면 5초 뒤 Loading을 안내하고 5초마다 반복한다. 각 메시지는 `article`로 감싸고 숨긴 헤딩에 화자를 적는다. 메시지마다 landmark를 만들면 landmark 목록이 오염된다. 사내 에이전트 UI를 만든다면 live region 컴포넌트와 스트림 종료 안내 훅을 공용으로 빼 둘 만하다.
- [디자인 시스템 10종에 실제 일을 시켰다](https://denodell.com/blog/design-systems-should-be-fast-by-default): Den Odell이 CPU를 4배 느리게 하고 249개 국가 드롭다운을 열었다. Mantine 84ms, Ant Design 134ms, MUI와 React Spectrum은 200ms를 넘겨 100ms 예산을 터뜨렸다. React Spectrum은 React Aria가 옵션을 하나씩 측정하며 레이아웃을 강제하는 게 원인이라 수정 PR이 리뷰 중이다. Playwright 테스트가 공개돼 있어 자기 시스템을 같은 잣대로 잴 수 있다.
- [AI에 원시 사용자 데이터를 주면 좋은 디자인이 나올까](https://www.nngroup.com/articles/raw-data-vs-synthesized-data/): NN/g 실험에서 원시 코멘트만 준 경우보다 연구자가 종합한 findings와 recommendations를 준 경우 스코어카드 충족률이 77.9% 대 69.5%였다. UI 생성 에이전트에 리서치를 넘길 때 덤프 대신 해석과 설계 결정을 담은 컨텍스트 문서를 주라는 근거다. 데이터가 실제보다 깨끗했고 단일 모델이라는 한계는 저자들이 밝혔다.
- [에이전트와 디자인 라이팅](https://automattic.design/2026/11/16/design-writing-working-with-ai-agents/): Automattic이 인터페이스 카피와 나레이션 스크립트용 에이전트 skill 두 개를 만들었다. 쓰기 전에 대상과 보이스와 제약을 묻는다. 금지어 47개와 금지 패턴 33개의 결정적 린터를 사람 판단과 짝지었다. 콘텐츠 가이드를 문서로 두지 않고 skill과 린터로 코드화하는 참고 사례다. 금지어 목록은 모델 세대마다 낡는다고 글 스스로 인정한다.
- [그 기능에 정말 AI를 넣어야 할까](https://www.smashingmagazine.com/2026/11/should-you-add-ai-audit-product-teams/): 사용자의 총 노력이 줄어드는가, 기존 방식보다 나은가, 사용자가 오류를 잡을 수 있는가, 1년 뒤에도 판별할 수 있는가. 네 질문은 함께 봐야 하고 빌드 여부 결정을 대체하진 않는다.

### 성능 실화

- [X가 웹앱을 처음부터 다시 짓는다](https://blog.x.com/en/engineering/rebuilding-the-global-town-square-from-scratch): 사용자, 검색 크롤러, 링크 프리뷰를 따로 처리하던 서버 3대를 Fastify와 Platformatic Watt 기반 하나로 합치고 Node 26 worker thread 위에서 스트리밍 SSR을 돌린다. 느린 연결에서 프로필 첫 게시물이 22초 이상에서 2.7초로 줄었다. 앱당 7번 로드를 교차 실행해 비교한 측정 방법론도 베껴 갈 만하다. 로그인 Home은 아직 클라이언트 렌더링이라 24.6초에서 14.1초로 개선폭이 작다.
- [React.lazy와 Suspense의 숨은 300ms](https://tabwidgets.com/blog/react-lazy-suspense-delay): `React.lazy` 컴포넌트는 코드가 이미 로드돼 있어도 첫 렌더에서 한 번 suspend한다. React는 suspend된 콘텐츠의 reveal을 페이지 전체가 공유하는 300ms 창으로 스로틀한다. 코드는 약 100ms에 왔는데 위젯은 약 380ms에 보였다. suspend 자체를 피하는 훅으로 첫 위젯 표시가 540ms에서 298ms가 됐다. 해법이 React 내부 필드에 기대서 업그레이드에 깨질 수 있다.
- [import 하나가 zip bomb이 될 때](https://bra31k.dev/en/blog/bundle-size-regressions/): 새 코드는 7KiB인데 한 페이지가 153KiB 불었다. CI에서 라우트별 JS 예산을 걸어 barrel import 같은 원인을 PR 단계에서 걸러내는 방법.
- [Resend가 이메일 API를 Node에서 Go로 옮긴 이유](https://resend.com/blog/migrating-our-email-api-to-go): 가장 확실한 성과는 메모리와 CPU 사용량 감소였다.
- [idle처럼 보였던 시간의 57%는 빠진 캐시였다](https://marisstella.app/writing/the-idle-time-was-a-missing-cache/): Node 사이트 빌드를 단계별 이벤트 루프 사용률로 프로파일링한 사례.
- [e18e 메타 프레임워크 성능 프로젝트](https://e18e.dev/blog/launching-the-framework-performance-project.html): Next.js, Nuxt, Astro, SvelteKit, TanStack Start 등의 설치 크기부터 SSR 처리량, Core Web Vitals까지 릴리스별로 추적한다. 이미 Nuxt, React, Solid의 개선으로 이어졌다.

### 엔진과 브라우저

- [HTML-in-Canvas](https://developer.chrome.com/blog/html-in-canvas): Chrome 157에서 stable. 살아 있는 인터랙티브 DOM 요소를 2D, WebGL, WebGPU 캔버스에 그린다.
- [원본 이름으로 디버깅하기](https://developer.chrome.com/blog/new-in-devtools-december-2026#sources_original_scopes_view_stack_traces_and_expression_evaluation_with_ecma-426_source_map_scopes): 소스맵에 ECMA-426 scopes 데이터가 있으면 minify된 코드에서도 원래 변수와 함수 이름으로 디버깅한다.
- [Safari 27.3 베타의 Adaptive Dark Mode](https://webkit.org/blog/18541/introducing-adaptive-dark-mode/): 자체 다크 테마가 없는 밝은 사이트를 자동으로 어둡게 바꾸는 옵트인 기능. 다크 모드를 안 만든 서비스라면 사용자가 보는 화면이 내가 만든 화면과 달라질 수 있다.
- [Cross-Origin Storage API 제안](https://developer.chrome.com/blog/introducing-cross-origin-storage): AI 모델이나 WASM 모듈 같은 큰 에셋을 사이트 간에 공유해 한 번만 내려받게 하자는 Chrome 팀 제안.
- [Chrome 프리렌더링은 이상하다](https://tombennet.dev/blog/chrome-prerendering-is-weird): 사용자가 주소창에서 Enter를 누르기도 전에 Chrome이 사이트 JS를 실행할 수 있다. 분석 이벤트를 페이지 로드에 걸어 둔 코드라면 읽어 봐라.
- [TC39 11월 회의 안건](https://github.com/tc39/agendas/blob/main/2026/11.md): text imports가 stage 4, immutable ArrayBuffer가 stage 3, AbortController 기반 cancellation이 stage 2 승격 후보로 올라왔다.

---

## 뒷담화

이번 달 이적 시장과 뒷말

- **Discord가 Electron과 React Native를 버린다.** CTO가 GPUI 기반 Rust 데스크톱 클라이언트를 공개했고 RAM 사용량이 290MB 수준이다. 모바일은 데스크톱과 공유하는 Rust 코드 위에 네이티브 UI를 얹는다. 지난 호 Coinbase에 이어 React Native의 대표 사용처가 또 하나 [떠난다](https://www.theverge.com/news/1027379/discord-ditching-electron-web-app). 같은 달 Amazon의 React Native 기반 Fire TV OS [Vega는 2.0](https://developer.amazon.com/apps-and-games/blogs/2026/10/vega-2-0-sdk-launch)으로 베타를 벗어났다.
- **TanStack Query v6는 slop PR이 멈춰야 시작한다.** 메인테이너 Dominik Dorfmeister가 [AI로 양산된 PR이 시간을 다 잡아먹는다](https://bsky.app/profile/tkdodo.eu/post/3mzdpknm7x227)고 밝혔다. 지난 호 외부 PR을 막은 Sindre Sorhus와 같은 피로다.
- **Val Town이 문을 닫는다.** [1월 10일 서비스를 종료하고 2월에 코드를 오픈소스로 푼다](https://blog.val.town/winding-down). vm2에서 Deno로의 이전을 밀었던 Tom MacWright는 같은 주 [Deno 샌드박스는 한 번도 실망시킨 적이 없다](https://macwright.com/2026/11/09/deno-security-model)고 회고했다. 지난 호 표지가 Deno 팀의 런타임 정리였다는 걸 생각하면 쓸쓸한 헌사다.
- **Solid 2.0이 5년 만에 stable이 됐다.** [async가 signals 그래프 안으로 들어왔고 서버 함수가 코어로 이동](https://www.solidjs.com/blog/solid-2-0-the-long-hold/)했다. 그 과정에서 SolidStart 메타프레임워크는 폐기됐다. Svelte는 11월 16일 10살이 됐다.
- **jQuery 3.x가 마지막 기능 릴리스를 냈다.** [4.1과 3.8](https://blog.jquery.com/2026/11/17/jquery-4-1-0-and-3-8-0-released-passing-the-torch/)이 동시에 나왔다. State of JS 응답자의 16%만 정기적으로 쓰는데 전체 사이트의 약 63%에 아직 깔려 있다.
- **Leaflet 2.0이 베타에 왔다.** 지난 호에서 창시자가 2.0 출시 계획을 공유했는데 [Beta 1](https://github.com/Leaflet/Leaflet/releases/tag/v2.0.0-beta.1)이 나왔다. 10년 만의 메이저이고 트리 셰이킹과 내장 TypeScript 타입이 들어왔다. default export는 빠졌다.
- **Cloudflare가 Vite 생태계에 첫 돈을 풀었다.** 약속한 100만 달러 중 [301,300달러를 e18e 등 44개 프로젝트와 메인테이너에게](https://blog.cloudflare.com/launching-vite-ecosystem-fund/) 지급했다. OpenJS 재단은 행동 기반 타게팅 없는 [광고 네트워크](https://openjsf.org/blog/introducing-the-openjs-ad-network)로 Node, Express, Fastify 후원금을 모으겠다고 나섰다.
- **TypeScript가 GitHub 1위 언어가 됐다.** [Octoverse 2026](https://github.blog/news-insights/octoverse/octoverse-commits-pushes-reach-new-highs-in-2026-as-developers-build-with-agents/) 기여자 기준이고 JavaScript는 3위다. 머지된 TS PR의 약 44%에 AI가 관여했다. 위 Evil Martians 데이터와 나란히 놓으면 그림이 묘하다. AI가 손댄 TypeScript PR은 쌓이는데 벤치마크 속 에이전트는 tsc를 거의 안 돌린다.
- **npm은 estee가 testem의 오타라고 우겼다.** CLI 이름을 배포하려던 개발자가 [npm의 타이포스쿼팅 필터에 걸린 경험담](https://smoores.dev/post/no_npm_estee_is_not_a_typo/)을 썼다. 인기 패키지명과 편집 거리가 가까우면 거부되는 것으로 보인다.
- **핑거프린팅 스크립트가 생화학 무기 행세를 했다.** 식별자를 금기 주제 이름으로 짓고 보이지 않는 유니코드로 프롬프트를 숨겨 [LLM이 코드 분석을 거부하게 만드는 수법](https://nullpt.rs/fingerprinting-bioweapons)이 발견됐다. 난독화의 다음 단계는 AI의 윤리 필터를 방패로 쓰는 것이었다.
- **AWS 공식 로컬 에뮬레이터는 에이전트가 만들었다.** Rust로 만든 [AWS Emulator](https://github.com/aws/aws-emulator)가 수백 개 서비스 인터페이스를 로컬에서 흉내 낸다. 주 고객도 에이전트다.
