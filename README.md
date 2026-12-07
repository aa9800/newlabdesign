# newlabdesign — RazBot Lab OS UI Prototype

![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)

연구실 장비·시약·소모품을 조회·예약하고, 대여 로봇(RazBot)이 전달하는 흐름을 가정한 **Figma Make 기반 UI 프로토타입**입니다.  
모든 데이터는 하드코딩된 샘플 데이터이며, 백엔드·로그인·DB 연동 없이 브라우저에서 화면과 데모 상호작용만 확인할 수 있습니다.

> **English Summary**  
> A front-end UI prototype generated with **Figma Make** (React 19, Vite 8, Tailwind CSS 4) for a lab-equipment management web app paired with a rental robot (**RazBot**). It includes 7 screens (Dashboard, Item Catalog & Reservation, My Page, Virtual Lab Floor View, Security Cameras, Robot Navigation, Admin). All data is hard-coded sample data in [`src/App.tsx`](src/App.tsx) (only the clock, uptime counter, and robot position auto-update periodically as sample values in the browser). There is no backend, authentication, or database; reservation, QR scanning, and robot controls are demo-only, and the chat widget selects canned replies by keyword.  
> **Status:** Design exploration from 2026-08-29 (not developed further).

---

## 핵심 화면

Vite 개발 서버에서 실행한 화면을 `1440×900` 해상도로 캡처했습니다. 표시된 이름, 재고, 카메라, 수치는 모두 코드에 작성된 **샘플 데이터**입니다.

| 대시보드 | 물품 카탈로그 · 예약 |
| :---: | :---: |
| ![대시보드: RazBot 상태, 전력, 실내 위치, 환경 센서, 활동 로그](docs/screenshots/dashboard.png) | ![물품 카탈로그: 카테고리 필터, 재고 상태, QR 스캐너 패널](docs/screenshots/items.png) |
| RazBot 상태, 전력, 실내 위치, 환경 센서, 활동 로그 *(샘플 데이터)* | 카테고리 필터, 재고 상태, QR 스캐너 패널 *(샘플 데이터)* |

| 가상 실험실 | 보안 카메라 모니터 |
| :---: | :---: |
| ![가상 실험실: 2.5D 평면도, 방 요약, 방별 물품 목록](docs/screenshots/virtual-lab.png) | ![보안: 카메라 목록, 라이브 화면 틀, 안전 로그](docs/screenshots/security.png) |
| 2.5D 평면도, 방 요약, 방별 물품 목록 *(샘플 데이터)* | 카메라 목록, 라이브 화면 틀, 안전 로그 *(샘플 데이터, 실제 영상 없음)* |

**포함된 전체 화면 (7개):** 대시보드 · 물품 카탈로그 및 예약 · 마이페이지 · 가상 실험실 평면 보기 · 보안 카메라 · 로봇 내비게이션 · 관리자

---

## 기술 스택

| 구분 | 사용 기술 |
|---|---|
| UI / 언어 | React 19, TypeScript 5.9.3 (`package.json` `^5.7.0`), Tailwind CSS 4 (`@tailwindcss/vite`) |
| 빌드 / 도구 | Vite 8, pnpm 10 ([`.mise.toml`](.mise.toml) 기준 Node 22 / pnpm 10.34.3), oxfmt |
| 프로토타이핑 | Figma Make |

---

## 실행 방법

별도 API 키나 백엔드 서버 없이 로컬 Vite 개발 서버만으로 실행됩니다.

- **요구 환경:** Node.js 20.x는 20.19.0 이상(그 외에는 22.12.0 이상), pnpm (프로젝트 지정 버전: [`.mise.toml`](.mise.toml) 기준 `pnpm 10.34.3`)

```bash
pnpm install
pnpm dev
```

- 기본 개발 서버 포트: `PORT` 환경변수 (기본값 `8443`)
- 프로덕션 빌드: `pnpm build`

---

## 프로젝트 구조

| 경로 | 설명 |
|---|---|
| [`src/App.tsx`](src/App.tsx) | 앱 전체 코드 (화면 7개, 샘플 데이터, 컴포넌트가 단일 파일에 포함) |
| [`src/imports/pasted_text/labbot-functional-spec.md`](src/imports/pasted_text/labbot-functional-spec.md) | 화면 구성의 바탕이 된 LabBot 웹 기능 명세서 (로그인, 물품 예약, 마이페이지, 가상 실험실, 관리자, AI 챗봇) |
| [`vite.config.ts`](vite.config.ts), [`.figma/make/`](.figma/make/) | Vite 설정 및 Figma Make 플랫폼 스크립트 |
| [`AGENTS.md`](AGENTS.md), [`CLAUDE.md`](CLAUDE.md) | Figma Make가 생성한 AI 작업 안내 문서 |
| [`docs/screenshots/`](docs/screenshots/) | 이 README에 포함된 화면 캡처 이미지 |

---

## 한계 및 현재 상태

- **샘플 데이터 전용:** 화면에 표시되는 모든 데이터는 [`src/App.tsx`](src/App.tsx)(약 100 KB 단일 파일)에 하드코딩되어 있습니다. 주기적으로 자동 갱신되는 샘플 값은 시계, 가동 시간, 로봇 위치뿐입니다.
- **백엔드 · 로그인 · DB 없음:** 기능 명세서의 로그인과 DB 연동은 구현되어 있지 않습니다.
- **데모 전용 상호작용:** 카탈로그의 예약(`Reserve`/`Log Usage`) 버튼과 마이페이지의 반납(`Return`) 버튼은 알림만 띄우며, 카탈로그의 `Return` 버튼에는 클릭 처리기가 없습니다. QR 스캔과 로봇 제어 역시 시연용 동작이며, 상태 변경은 페이지를 새로고침하면 초기화됩니다.
- **키워드 기반 챗봇 데모:** 떠 있는 채팅 위젯 UI만 있으며 언어 모델 호출 코드(`fetch`)는 없습니다. 미리 작성된 답변을 키워드로 골라 표시하며, 위젯의 `"Powered by Gemini"` 문구는 실제 API 연결이 아닙니다.
- **URL 라우팅 없음:** 화면 전환은 React 내부 상태 값으로만 처리합니다.
- **개발 중단 상태:** 2026-08-29에 Figma Make로 초기 커밋 3개를 생성한 디자인 탐색 단계이며, 이후 화면 캡처·문서 추가와 샘플 이메일 수정 외에 추가 기능 개발은 진행하지 않았습니다.

---

## 역할 및 제작 경위

- **기능 정의 입력:** [`src/imports/pasted_text/labbot-functional-spec.md`](src/imports/pasted_text/labbot-functional-spec.md)의 LabBot 웹 기능 명세서를 바탕으로 화면 흐름을 구성했습니다.
- **UI 프로토타입 생성:** 2026-08-29에 **Figma Make**를 사용해 초기 프론트엔드 프로토타입을 생성했습니다.
- **문서화 및 정리:** 이후 저장소에 화면 캡처와 실행·한계 설명 문서를 추가하고, [`src/App.tsx`](src/App.tsx)의 샘플 이메일을 예시 도메인으로 수정했습니다.
