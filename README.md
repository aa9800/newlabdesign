# newlabdesign (RazBot Lab OS UI prototype)

**English summary.** A front-end design prototype generated with Figma Make (React 19, Vite, Tailwind CSS 4) for a lab-equipment management web app with a rental robot called RazBot. It has seven screens (dashboard, item catalog and reservation, my page, virtual lab floor view, security cameras, robot navigation, admin). All data is hard-coded sample data in `src/App.tsx` (only the clock, uptime counter and robot position move in the browser); there is no backend, login or database. Reservation, scanning and robot controls are demo-only, and the chat widget picks canned replies by keyword. Status: design exploration from 2026-08-29, not developed further.

---

Figma Make로 생성한 연구실 물품 관리 웹앱의 화면 디자인 프로토타입이다. 연구실 장비, 시약, 소모품을 조회하고 예약하면 로봇(RazBot)이 가져다주는 흐름을 가정한다. 기능 정의는 `src/imports/pasted_text/labbot-functional-spec.md`(LabBot 웹 기능 명세서)에서 가져왔다.

## 화면

실제 앱을 Vite 개발 서버로 띄워 캡처했다 (1440x900). 표시되는 이름, 재고, 카메라, 수치는 모두 코드에 적힌 샘플 데이터다.

![대시보드: RazBot 상태, 전력, 실내 위치, 환경 센서, 활동 로그](docs/screenshots/dashboard.png)
대시보드(샘플 데이터).

![물품 카탈로그: 카테고리 필터, 재고 상태, QR 스캐너 패널](docs/screenshots/items.png)
물품 카탈로그와 예약(샘플 데이터).

![가상 실험실: 2.5D 평면도, 방 요약, 방별 물품 목록](docs/screenshots/virtual-lab.png)
가상 실험실 평면 보기(샘플 데이터).

![보안: 카메라 목록, 라이브 화면 틀, 안전 로그](docs/screenshots/security.png)
보안 카메라 모니터(샘플 데이터. 실제 영상은 없다).

## 실행

API 키나 별도 백엔드는 필요 없고, 로컬에서는 Vite 개발 서버만 띄운다. Node.js 22.12 이상(또는 20.19 이상)이 필요하다 (`.mise.toml`은 pnpm 10을 지정).

```bash
pnpm install
pnpm dev
```

개발 서버 포트는 `PORT` 환경변수(기본 8443)이다. 빌드는 `pnpm build`.

## 폴더 지도

| 경로 | 내용 |
|---|---|
| `src/App.tsx` | 앱 전체 (화면 7개, 샘플 데이터, 컴포넌트가 한 파일에 있음) |
| `src/imports/pasted_text/labbot-functional-spec.md` | 기능 명세서 (로그인, 물품 예약, 마이페이지, 가상 실험실, 관리자, AI 챗봇) |
| `vite.config.ts`, `.figma/make/` | Vite 설정과 Figma Make 플랫폼 스크립트 |
| `AGENTS.md`, `CLAUDE.md` | Figma Make가 만든 AI 작업 안내 |
| `docs/screenshots/` | 이 README의 화면 캡처 |

## 상태와 한계

- 명세서의 로그인과 DB 연동은 이 프로토타입에 없다. AI 챗봇은 떠 있는 채팅 위젯 UI만 있고 언어 모델 호출 코드는 없다(`fetch` 없음). 미리 써 둔 답을 키워드로 골라 보여 주며, 위젯의 "Powered by Gemini" 표시는 실제 연결이 아니다. 예약·반납 버튼은 알림만 띄우고, QR 스캔과 로봇 제어는 시연용 동작이며, 상태 변경은 새로 고치면 사라진다. 시계, 가동 시간, 로봇 위치만 브라우저에서 움직인다.
- 화면 전환은 상태 값으로만 하며 URL 라우팅이 없다.
- `src/App.tsx`는 약 100 KB 단일 파일이다.
- 코드는 2026-08-29에 Figma Make가 만든 커밋 3개이고, 이후 커밋은 문서와 화면 캡처 추가다.
