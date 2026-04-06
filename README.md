# localbiz-frontend

LocalBiz Intelligence 프론트엔드 — Next.js 14 채팅 UI.

## 초기 세팅 가이드

### 1. 사전 요구사항

- Node.js 18+
- npm 9+

### 2. 클론 & 설치

```bash
git clone https://github.com/Techeer-2026-1/localbiz-frontend.git
cd localbiz-frontend
npm install
```

### 3. 환경변수

```bash
cp .env.example .env.local   # 또는 직접 생성
```

`.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=ws://localhost:8000
```

> 백엔드가 다른 호스트/포트에서 실행 중이면 URL을 맞춰주세요.

### 4. 개발 서버

```bash
npm run dev
```

http://localhost:3000 에서 확인.

### 5. 프로덕션 빌드

```bash
npm run build
npm start
```

Vercel 배포 시 환경변수를 Vercel 대시보드에서 설정하세요.

## 프로젝트 구조

```
seoul-chatbot-fe/
├── app/
│   ├── page.tsx              # 메인 페이지 (채팅 목록)
│   ├── layout.tsx            # 루트 레이아웃
│   └── chat/[chatId]/        # 채팅 페이지
├── components/
│   ├── blocks/               # 응답 블록 렌더러
│   │   ├── PlacesBlock.tsx   # 장소 카드
│   │   ├── MapBlock.tsx      # Leaflet 지도
│   │   ├── ChartBlock.tsx    # Recharts 차트
│   │   ├── CourseBlock.tsx   # 코스 타임라인
│   │   ├── EventsBlock.tsx   # 행사 카드
│   │   └── CalendarBlock.tsx # 캘린더 결과
│   ├── cards/                # PlaceCard, EventCard
│   ├── chat/                 # ChatContainer, InputBar, MessageItem
│   └── layout/               # Sidebar
├── hooks/
│   ├── useWebSocket.ts       # WS 연결 + 블록 누적
│   └── useGeolocation.ts     # 위치 권한
├── lib/
│   ├── types.ts              # ResponseBlock 판별 유니온 (14종)
│   └── api.ts                # REST API 클라이언트
└── tailwind.config.ts
```

## 핵심 패턴

- **Discriminated Union:** `type` 필드로 14종 블록 구분 (`lib/types.ts`)
- **WebSocket 스트리밍:** `text` 블록은 마지막 메시지에 append (타이핑 효과)
- **Dynamic Import:** Leaflet 컴포넌트는 `dynamic(import, {ssr: false})` — SSR 방지
- **Geolocation 폴백:** 위치 거부 시 서울 중심 (37.5665, 126.978)

## 관련 레포

| 레포 | 설명 |
|------|------|
| [Local-Inteligence-Seoul](https://github.com/Techeer-2026-1/Local-Inteligence-Seoul) | 프로젝트 메인 |
| [localbiz-backend](https://github.com/Techeer-2026-1/localbiz-backend) | FastAPI 백엔드 |
| [localbiz-etl](https://github.com/Techeer-2026-1/localbiz-etl) | 정형 데이터 ETL |
