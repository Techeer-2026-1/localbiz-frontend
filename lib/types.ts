// WebSocket 응답 블록 타입 (Discriminated Union)

export interface Place {
  place_id: string
  name: string
  category: string
  sub_category?: string
  address?: string
  district?: string
  lat?: number
  lng?: number
  phone?: string
  image_url?: string
  rating?: number
  user_ratings_total?: number
  price_level?: number         // 1~4
  is_open?: boolean
  today_hours?: string         // "월요일: 07:00~22:00"
  booking_url?: string
  naver_map_url?: string
  kakao_map_url?: string
  google_maps_url?: string
  recommendation_reason?: string
}

export interface Event {
  event_id: string
  title: string
  category: string
  place_name?: string
  address?: string
  lat?: number
  lng?: number
  date_start?: string
  date_end?: string
  price?: string
  poster_url?: string
  detail_url?: string
  summary?: string
}

export interface MapMarker {
  place_id: string
  name: string
  lat: number
  lng: number
  category: string
}

export interface RouteStop {
  place_id: string
  name: string
  lat: number
  lng: number
  time?: string
  duration_min?: number
  walk_to_next_min?: number
}

export interface CourseStop {
  order: number
  time_start: string
  time_end: string
  duration_min: number
  walk_to_next_min: number
  category_label: string
  place: Place
}

export interface CalendarResult {
  event_id?: string
  title: string
  datetime: string
  location?: string
  status: 'created' | 'failed'
}

// 리뷰 비교 출처 정보
export interface AnalysisSourcePlace {
  place_name: string
  avg_rating: number | null
  total_reviews: number | null
  source_breakdown: Record<string, number>
  analyzed_at: string
  summary: string | null
  keywords: string[]
  sample_reviews: {
    google: { text: string; rating?: number; source: string }[]
    naver: { text: string; source: string }[]
  }
  scores: Record<string, number>
}

// Response Block Discriminated Union
export type ResponseBlock =
  | { type: 'text'; content: string }
  | { type: 'intent'; value: string }
  | { type: 'place'; data: Place }
  | { type: 'places'; data: Place[] }
  | { type: 'events'; data: Event[] }
  | { type: 'course'; date: string; area: string; stops: CourseStop[] }
  | { type: 'map_markers'; center: { lat: number; lng: number }; zoom: number; markers: MapMarker[] }
  | { type: 'map_route'; stops: RouteStop[]; polyline?: [number, number][] }
  | { type: 'chart'; chart_type: string; title?: string; data: Record<string, unknown>[]; keys: string[] }
  | { type: 'calendar'; data: CalendarResult }
  | { type: 'references'; items: { title: string; link: string; postdate: string }[] }
  | { type: 'favorites'; data: Place[]; action: string }
  | { type: 'analysis_sources'; places: AnalysisSourcePlace[]; criteria: Record<string, string>; methodology: string }
  | { type: 'done' }
  | { type: 'error'; content: string }

// 채팅 메시지
export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content?: string          // user 메시지
  blocks?: ResponseBlock[]  // assistant 응답 블록 목록
  timestamp: Date
}

// 채팅 세션
export interface ChatSession {
  chat_id: string
  title?: string
  last_message?: string
  updated_at?: string
}
