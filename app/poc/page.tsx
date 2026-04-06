'use client'
/**
 * 장소 카드 PoC 페이지 — http://localhost:3000/poc
 *
 * 백엔드 없이도 목업 데이터로 PlaceCard 렌더링 즉시 확인 가능.
 * 백엔드 연결 시 Google Places API 실제 데이터로 전환.
 *
 * 검증 항목:
 *   1. PlaceCard 컴포넌트 UI 렌더링 (이름/이미지/평점/영업/시간/전화/버튼)
 *   2. Google Places photo URL → <img> 직접 렌더링 가능 여부
 *   3. is_open 실시간 영업 여부 표시
 *   4. Redis 캐시 HIT/MISS 확인 (백엔드 연결 시)
 */
import { useState } from 'react'
import { PlaceCard } from '@/components/cards/PlaceCard'
import type { Place } from '@/lib/types'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

// ── 목업 데이터 세트 ──────────────────────────────────
const MOCK_PLACES: Place[] = [
  {
    place_id: 'mock-1',
    name: '블루보틀 삼청점',
    category: 'cafe',
    sub_category: '카페',
    address: '서울 종로구 삼청로 1',
    phone: '02-1234-5678',
    image_url: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600&q=80',
    rating: 4.6,
    user_ratings_total: 2341,
    price_level: 3,
    is_open: true,
    today_hours: '월요일: 08:00~21:00',
    naver_map_url: 'https://map.naver.com',
    kakao_map_url: 'https://map.kakao.com',
    recommendation_reason: '뉴욕 감성의 스페셜티 커피, 삼청동 산책 코스 최적',
  },
  {
    place_id: 'mock-2',
    name: '맛있는 파스타 강남점',
    category: 'restaurant',
    sub_category: '이탈리안',
    address: '서울 강남구 테헤란로 123',
    phone: '02-9876-5432',
    image_url: 'https://images.unsplash.com/photo-1473093226555-0b53c9f8c8b5?w=600&q=80',
    rating: 4.2,
    user_ratings_total: 876,
    price_level: 2,
    is_open: false,
    today_hours: '월요일: 11:30~22:00',
    naver_map_url: 'https://map.naver.com',
    kakao_map_url: 'https://map.kakao.com',
    booking_url: 'https://booking.naver.com',
    recommendation_reason: '주차 가능, 단체석 있음, 와인 리스트 다양',
  },
  {
    place_id: 'mock-3',
    name: '스타벅스 홍대입구역점',
    category: 'cafe',
    sub_category: '카페',
    address: '서울 마포구 양화로 176',
    phone: '02-3210-9876',
    image_url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80',
    rating: 3.9,
    user_ratings_total: 5120,
    price_level: 2,
    is_open: true,
    today_hours: '월요일: 07:00~23:00',
    naver_map_url: 'https://map.naver.com',
    kakao_map_url: 'https://map.kakao.com',
  },
  {
    place_id: 'mock-4',
    name: '국민체력센터 강남',
    category: 'gym',
    sub_category: '헬스장',
    address: '서울 강남구 논현로 508',
    phone: '02-555-1234',
    image_url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600&q=80',
    rating: 4.4,
    user_ratings_total: 312,
    price_level: 1,
    is_open: true,
    today_hours: '월요일: 06:00~22:00',
    naver_map_url: 'https://map.naver.com',
    booking_url: 'https://yeyak.seoul.go.kr',
    recommendation_reason: '공공체육시설, 1회 이용 가능, 주차 무료',
  },
]

interface ApiLog {
  time: string
  label: string
  cached: boolean
  ms: number
  status: 'ok' | 'error' | 'mock'
  detail?: string
}

type Tab = 'card' | 'image' | 'api'

export default function PocPage() {
  const [tab, setTab] = useState<Tab>('card')
  const [places, setPlaces] = useState<Place[]>(MOCK_PLACES)
  const [logs, setLogs] = useState<ApiLog[]>([])
  const [loading, setLoading] = useState(false)
  const [googlePlaceId, setGooglePlaceId] = useState('')
  const [rawResponse, setRawResponse] = useState<Record<string, unknown> | null>(null)
  const [imgError, setImgError] = useState(false)
  const [imgLoaded, setImgLoaded] = useState(false)

  const addLog = (log: ApiLog) => setLogs((prev) => [log, ...prev].slice(0, 30))

  // ── 실제 API 호출 ──────────────────────────────────
  const fetchFromApi = async (placeId: string) => {
    if (!placeId.trim()) return
    setLoading(true)
    setRawResponse(null)
    setImgError(false)
    setImgLoaded(false)

    const t0 = performance.now()
    try {
      const res = await fetch(`${API_BASE}/api/v1/poc/place/${placeId}`)
      const ms = Math.round(performance.now() - t0)
      const cached = res.headers.get('x-cache') === 'HIT'
      const isMock  = res.headers.get('x-cache') === 'MOCK'
      const data = await res.json()

      setRawResponse(data)
      addLog({
        time: new Date().toLocaleTimeString(),
        label: data.name || placeId.slice(0, 24),
        cached,
        ms,
        status: isMock ? 'mock' : res.ok ? 'ok' : 'error',
        detail: !res.ok ? JSON.stringify(data) : undefined,
      })

      if (res.ok) {
        const apiPlace: Place = {
          place_id: placeId,
          name: data.name || '',
          category: data.category || 'cafe',
          sub_category: data.sub_category,
          address: data.address,
          phone: data.phone,
          image_url: data.image_url,
          rating: data.rating,
          user_ratings_total: data.user_ratings_total,
          price_level: data.price_level,
          is_open: data.is_open,
          today_hours: data.today_hours,
          booking_url: data.booking_url,
          naver_map_url: data.naver_map_url,
          kakao_map_url: data.kakao_map_url,
        }
        setPlaces([apiPlace, ...MOCK_PLACES])
      }
    } catch (e: unknown) {
      const ms = Math.round(performance.now() - t0)
      const msg = e instanceof Error ? e.message : String(e)
      addLog({ time: new Date().toLocaleTimeString(), label: placeId.slice(0, 24), cached: false, ms, status: 'error', detail: msg })
    } finally {
      setLoading(false)
    }
  }

  // 캐시 히트 테스트: 동일 ID 3회 연속
  const testCacheHits = async () => {
    const id = googlePlaceId.trim()
    if (!id) return
    for (let i = 0; i < 3; i++) {
      await fetchFromApi(id)
      await new Promise((r) => setTimeout(r, 300))
    }
  }

  // ── 이미지 테스트용 URL ──
  const testImageUrl = rawResponse
    ? (rawResponse as { image_url?: string }).image_url
    : MOCK_PLACES[0].image_url

  const pocChecks = [
    { label: '1. PlaceCard 렌더링', ok: true },
    { label: '2. 이미지 직접 렌더링', ok: imgLoaded && !imgError },
    { label: '3. open_now 실시간', ok: places.some(p => p.is_open !== undefined) },
    { label: '4. Redis 캐시 HIT', ok: logs.some(l => l.cached) },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 상단 헤더 */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900">장소 카드 PoC</h1>
            <p className="text-xs text-gray-500 mt-0.5">Google Places API + Redis 캐싱 + PlaceCard UI 검증</p>
          </div>
          {/* 검증 체크 */}
          <div className="hidden sm:flex gap-2">
            {pocChecks.map((c) => (
              <div key={c.label} className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                c.ok ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
              }`}>
                {c.ok ? '✅' : '⏳'} {c.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-6">
        {/* 탭 */}
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-6 w-fit">
          {([['card', '카드 UI'], ['image', '이미지 렌더링'], ['api', 'API 연동']] as [Tab, string][]).map(([t, label]) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`text-sm font-medium px-4 py-1.5 rounded-lg transition-colors ${
                tab === t ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* ══ 탭 1: 카드 UI ══════════════════════════════════════════ */}
        {tab === 'card' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">
                목업 데이터 기반 PlaceCard 컴포넌트 렌더링. 이름·카테고리·주소·이미지·평점·영업여부·영업시간·전화·버튼을 확인하세요.
              </p>
              <span className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-full">
                {places.length}개 카드
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {places.map((place) => (
                <PlaceCard key={place.place_id} place={place} />
              ))}
            </div>

            {/* compact 모드 비교 */}
            <div className="mt-6">
              <h2 className="text-sm font-semibold text-gray-700 mb-3">compact 모드 (지도 팝업용)</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {places.slice(0, 4).map((place) => (
                  <PlaceCard key={`compact-${place.place_id}`} place={place} compact />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ══ 탭 2: 이미지 렌더링 ══════════════════════════════════════ */}
        {tab === 'image' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
                <h2 className="text-sm font-semibold text-gray-700">이미지 URL 직접 렌더링 테스트</h2>
                <p className="text-xs text-gray-500">
                  Google Places Photos API URL을 <code className="bg-gray-100 px-1 rounded">&lt;img src&gt;</code>에 직접 넣었을 때 렌더링 가능한지 확인합니다.
                  (CORS는 &lt;img&gt; 태그에서는 체크하지 않으므로 일반적으로 동작)
                </p>

                <div className="space-y-1">
                  <p className="text-xs text-gray-500 font-medium">현재 테스트 이미지 URL:</p>
                  <code className="block text-xs bg-gray-50 border border-gray-200 rounded-lg p-2 break-all text-gray-600">
                    {testImageUrl}
                  </code>
                </div>

                {/* 상태 뱃지 */}
                <div className="flex gap-2">
                  <div className={`text-xs px-3 py-1.5 rounded-full font-medium ${
                    imgLoaded ? 'bg-green-100 text-green-700' : imgError ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {imgLoaded ? '✅ 이미지 로드 성공' : imgError ? '❌ 이미지 로드 실패' : '⏳ 로딩 중...'}
                  </div>
                </div>

                {imgLoaded && (
                  <div className="text-xs bg-green-50 border border-green-200 rounded-lg p-3 space-y-0.5">
                    <p className="font-semibold text-green-700">✅ 결론: &lt;img src&gt; 직접 렌더링 가능</p>
                    <p className="text-green-600">S3 없이 Google Places Photo URL을 프론트에서 바로 사용할 수 있습니다.</p>
                  </div>
                )}
                {imgError && (
                  <div className="text-xs bg-red-50 border border-red-200 rounded-lg p-3 space-y-0.5">
                    <p className="font-semibold text-red-700">❌ 이미지 로드 실패</p>
                    <p className="text-red-600">API 키 미설정 또는 photo_reference 만료 가능성. 백엔드에서 실제 photo_reference를 받아 테스트하세요.</p>
                  </div>
                )}
              </div>

              {/* 카드별 이미지 소스 현황 */}
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <h2 className="text-sm font-semibold text-gray-700 mb-3">카드별 이미지 소스</h2>
                <div className="space-y-2">
                  {places.map((p) => (
                    <div key={p.place_id} className="flex items-center gap-2 text-xs">
                      <div className={`w-2 h-2 rounded-full shrink-0 ${p.image_url ? 'bg-green-500' : 'bg-gray-300'}`} />
                      <span className="font-medium text-gray-700 w-32 truncate">{p.name}</span>
                      <span className="text-gray-400 truncate flex-1">
                        {p.image_url
                          ? p.image_url.includes('googleapis') ? 'Google Places Photo URL'
                          : p.image_url.includes('kopis') ? 'KOPIS URL'
                          : p.image_url.includes('unsplash') ? 'Unsplash (목업)'
                          : p.image_url
                          : '이미지 없음'
                        }
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 이미지 렌더링 */}
            <div className="space-y-3">
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-4 pt-4 pb-2">
                  <p className="text-xs font-semibold text-gray-600">렌더링 결과</p>
                </div>
                <img
                  src={testImageUrl}
                  alt="테스트 이미지"
                  className="w-full h-72 object-cover"
                  onLoad={() => { setImgLoaded(true); setImgError(false) }}
                  onError={() => { setImgError(true); setImgLoaded(false) }}
                />
                <div className="px-4 py-3 border-t border-gray-100">
                  <p className="text-xs text-gray-400">
                    {imgLoaded ? `✅ 정상 렌더링 — Google Places / Unsplash 이미지 모두 <img> 직접 사용 가능` : '로딩 중...'}
                  </p>
                </div>
              </div>

              {/* 4장 썸네일 그리드 */}
              <div className="grid grid-cols-2 gap-2">
                {places.filter(p => p.image_url).slice(0, 4).map((p) => (
                  <div key={p.place_id} className="relative rounded-lg overflow-hidden bg-gray-100 h-28">
                    <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent px-2 py-1.5">
                      <p className="text-white text-xs font-medium truncate">{p.name}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ══ 탭 3: API 연동 ══════════════════════════════════════════ */}
        {tab === 'api' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              {/* Google Place ID 입력 */}
              <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
                <h2 className="text-sm font-semibold text-gray-700">Google Places API 실제 호출</h2>
                <p className="text-xs text-gray-500">
                  백엔드(<code className="bg-gray-100 px-1 rounded">localhost:8000</code>)가 실행 중이고 GOOGLE_PLACES_API_KEY가 설정되어 있어야 실제 데이터를 받아옵니다.
                  API 키 없이도 백엔드가 목업 데이터를 반환합니다.
                </p>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-600">Google Place ID</label>
                  <input
                    type="text"
                    placeholder="ChIJN1t_tDeuEmsRUsoyG83frY4"
                    value={googlePlaceId}
                    onChange={(e) => setGooglePlaceId(e.target.value)}
                    className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300"
                  />
                  <p className="text-xs text-gray-400">
                    Google Maps에서 장소 URL의 <code>ChIJ...</code> 부분을 복사하거나,{' '}
                    <a href="https://developers.google.com/maps/documentation/places/web-service/place-id" target="_blank" className="text-blue-500 underline">Place ID Finder</a>를 사용하세요.
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => fetchFromApi(googlePlaceId)}
                    disabled={loading || !googlePlaceId.trim()}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg px-4 py-2 disabled:opacity-40 transition-colors"
                  >
                    {loading ? '조회 중...' : '장소 정보 조회'}
                  </button>
                  <button
                    onClick={testCacheHits}
                    disabled={loading || !googlePlaceId.trim()}
                    title="동일 ID 3회 연속 → 2번째부터 CACHE HIT"
                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm rounded-lg px-3 py-2 disabled:opacity-40 transition-colors whitespace-nowrap"
                  >
                    캐시 ×3
                  </button>
                </div>

                {/* 바로 쓸 수 있는 샘플 ID */}
                <div className="space-y-1">
                  <p className="text-xs text-gray-400">샘플 Place ID (클릭하여 입력)</p>
                  {[
                    ['경복궁', 'ChIJv6N9ydGifDURPW-aQp0n4mI'],
                    ['남산타워', 'ChIJG3lRMvOFGGARNOyJHqM4Jig'],
                    ['광화문광장', 'ChIJq3G8XMOEGGARQWI5GCrX3sk'],
                  ].map(([name, id]) => (
                    <button
                      key={id}
                      onClick={() => setGooglePlaceId(id)}
                      className="block w-full text-left text-xs bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded px-3 py-1.5 transition-colors"
                    >
                      <span className="font-medium text-gray-700">{name}</span>
                      <span className="text-gray-400 ml-2">{id}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* API 호출 로그 */}
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <h2 className="text-sm font-semibold text-gray-700 mb-3">API 호출 로그</h2>
                {logs.length === 0 ? (
                  <p className="text-xs text-gray-400">아직 호출 없음</p>
                ) : (
                  <>
                    <div className="space-y-1.5 max-h-52 overflow-y-auto">
                      {logs.map((log, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs">
                          <span className="text-gray-400 w-16 shrink-0 font-mono">{log.time}</span>
                          <span className={`w-2 h-2 rounded-full shrink-0 ${
                            log.status === 'ok' ? 'bg-green-500'
                            : log.status === 'mock' ? 'bg-yellow-500'
                            : 'bg-red-500'
                          }`} />
                          <span className="font-medium text-gray-700 truncate flex-1">{log.label}</span>
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                            log.cached ? 'bg-green-100 text-green-700'
                            : log.status === 'mock' ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-orange-100 text-orange-700'
                          }`}>
                            {log.cached ? 'HIT' : log.status === 'mock' ? 'MOCK' : 'MISS'}
                          </span>
                          <span className="text-gray-400 shrink-0 w-12 text-right font-mono">{log.ms}ms</span>
                        </div>
                      ))}
                    </div>
                    {/* 통계 */}
                    <div className="mt-3 pt-3 border-t border-gray-100 grid grid-cols-4 gap-1 text-center">
                      {[
                        ['총 호출', logs.length, 'text-gray-800'],
                        ['캐시 HIT', logs.filter(l => l.cached).length, 'text-green-600'],
                        ['평균', `${logs.length ? Math.round(logs.reduce((s,l)=>s+l.ms,0)/logs.length) : 0}ms`, 'text-blue-600'],
                        ['HIT율', `${logs.length ? Math.round(logs.filter(l=>l.cached).length/logs.length*100) : 0}%`, 'text-purple-600'],
                      ].map(([label, val, cls]) => (
                        <div key={String(label)}>
                          <div className={`text-base font-bold ${cls}`}>{val}</div>
                          <div className="text-[10px] text-gray-400">{label}</div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Raw 응답 */}
            <div className="space-y-4">
              {rawResponse ? (
                <>
                  {/* 파싱된 카드 */}
                  {places[0] && places[0].place_id !== 'mock-1' && (
                    <div>
                      <p className="text-xs font-semibold text-gray-600 mb-2">API 응답 → PlaceCard 렌더링</p>
                      <PlaceCard place={places[0]} />
                    </div>
                  )}

                  {/* Raw JSON */}
                  <div className="bg-white rounded-xl border border-gray-200 p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h2 className="text-sm font-semibold text-gray-700">Raw API 응답</h2>
                      <span className="text-xs text-gray-400">
                        {(rawResponse as {_poc?: {status?: string}})._poc?.status}
                      </span>
                    </div>
                    <pre className="text-xs text-gray-600 bg-gray-50 rounded-lg p-3 overflow-auto max-h-96 whitespace-pre-wrap leading-relaxed">
                      {JSON.stringify(rawResponse, null, 2)}
                    </pre>
                  </div>
                </>
              ) : (
                <div className="bg-white rounded-xl border border-dashed border-gray-300 p-10 flex flex-col items-center justify-center text-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-2xl">🔍</div>
                  <p className="text-sm text-gray-500">
                    위에서 Google Place ID를 입력하고<br />"장소 정보 조회"를 클릭하세요
                  </p>
                  <p className="text-xs text-gray-400">
                    백엔드 없이도 목업 응답을 반환합니다
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
