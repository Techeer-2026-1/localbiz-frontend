'use client'
/**
 * 리뷰 비교 PoC 페이지 — http://localhost:3000/poc/analysis
 *
 * place_analysis 데이터를 레이더차트로 시각화.
 * 백엔드 연결 시 실제 API 호출, 미연결 시 DB에서 추출한 실제 분석 결과로 렌더링.
 */
import { useState } from 'react'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, Legend, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

const COLORS = ['#3b82f6', '#ef4444', '#22c55e', '#f97316', '#8b5cf6']

// ── 실제 배치 분석 결과 (DB에서 추출) ──
const ANALYSIS_DATA: Record<string, PlaceAnalysis> = {
  'ChIJobb671mhfDURrcE4SebLfyw': {
    place_id: 'ChIJobb671mhfDURrcE4SebLfyw',
    place_name: '스타벅스 강남R점',
    category: 'cafe',
    scores: {
      score_taste: 4.3,
      score_service: 3.0,
      score_atmosphere: 4.0,
      score_value: 3.8,
      score_cleanliness: 3.0,
      score_accessibility: 4.7,
    },
    avg_rating: 4.3,
    total_reviews: 15,
    summary: '스타벅스 강남R점은 강남역 1번 출구 바로 앞의 뛰어난 접근성을 자랑하며, 넓고 쾌적한 리저브 매장 특유의 고급스러운 분위기와 다양한 메뉴, 훌륭한 커피 맛으로 높은 만족도를 제공합니다.\n다만, 항상 사람이 많아 좌석 경쟁이 치열하고, 화장실 이용의 불편함과 청결도, 그리고 부족한 충전 좌석은 개선이 필요한 점으로 지적됩니다.',
    keywords: ['강남역', '리저브', '접근성', '넓은 공간', '커피 맛', '혼잡함', '화장실', '카공'],
    source_breakdown: { google: 5, naver: 10 },
  },
  'ChIJhRZcnnOjfDURuMDQe5XSOa8': {
    place_id: 'ChIJhRZcnnOjfDURuMDQe5XSOa8',
    place_name: '블루보틀 삼청 카페',
    category: 'cafe',
    scores: {
      score_taste: 3.9,
      score_service: 4.3,
      score_atmosphere: 3.9,
      score_value: 2.6,
      score_cleanliness: 0,
      score_accessibility: 2.5,
    },
    avg_rating: 4.0,
    total_reviews: 15,
    summary: '블루보틀 삼청 카페는 한국적인 분위기와 멋진 인테리어, 우수한 서비스로 긍정적인 평가를 받습니다.\n하지만 커피 맛에 대한 호불호와 높은 가격, 주문/픽업 동선 및 주차 불편함 등 접근성에서 아쉬움이 있습니다.',
    keywords: ['분위기', '커피맛', '서비스', '가격', '접근성', '혼잡', '한옥 인테리어'],
    source_breakdown: { google: 5, naver: 10 },
  },
}

interface PlaceAnalysis {
  place_id: string
  place_name: string
  category: string | null
  scores: Record<string, number | null>
  avg_rating: number | null
  total_reviews: number | null
  summary: string | null
  keywords: string[] | null
  source_breakdown: Record<string, number> | null
}

const DIMENSIONS = [
  { key: 'score_taste', label: '맛' },
  { key: 'score_service', label: '서비스' },
  { key: 'score_atmosphere', label: '분위기' },
  { key: 'score_value', label: '가성비' },
  { key: 'score_cleanliness', label: '청결도' },
  { key: 'score_accessibility', label: '접근성' },
]

function buildRadarData(analyses: PlaceAnalysis[]) {
  return DIMENSIONS.map(({ key, label }) => {
    const entry: Record<string, string | number> = { dimension: label }
    for (const a of analyses) {
      entry[a.place_name] = a.scores[key] ?? 0
    }
    return entry
  })
}

function buildBarData(analyses: PlaceAnalysis[]) {
  return analyses.map((a) => ({
    name: a.place_name,
    ...Object.fromEntries(
      DIMENSIONS.map(({ key, label }) => [label, a.scores[key] ?? 0])
    ),
  }))
}

export default function AnalysisPocPage() {
  const allPlaces = Object.values(ANALYSIS_DATA)
  const [selected, setSelected] = useState<string[]>(allPlaces.map((p) => p.place_id))
  const [apiPlaceIds, setApiPlaceIds] = useState('')
  const [apiResult, setApiResult] = useState<PlaceAnalysis[] | null>(null)
  const [apiLoading, setApiLoading] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  const analyses = apiResult ?? allPlaces.filter((p) => selected.includes(p.place_id))
  const radarData = buildRadarData(analyses)
  const barData = buildBarData(analyses)

  const fetchCompare = async () => {
    const ids = apiPlaceIds.trim()
    if (!ids) return
    setApiLoading(true)
    setApiError(null)
    try {
      const res = await fetch(`${API_BASE}/api/v1/places/compare?ids=${encodeURIComponent(ids)}`)
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || `HTTP ${res.status}`)
      }
      const data = await res.json()
      setApiResult(data.places)
    } catch (e) {
      setApiError(e instanceof Error ? e.message : String(e))
    } finally {
      setApiLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-lg font-bold text-gray-900">리뷰 비교 분석 PoC</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Google Places 리뷰 + 네이버 블로그 후기 → Gemini LLM 정량화 → 레이더차트 시각화
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-6 space-y-6">

        {/* 장소 선택 */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">비교 장소 선택</h2>
          <div className="flex flex-wrap gap-2">
            {allPlaces.map((p) => (
              <button
                key={p.place_id}
                onClick={() => {
                  setApiResult(null)
                  setSelected((prev) =>
                    prev.includes(p.place_id)
                      ? prev.filter((id) => id !== p.place_id)
                      : [...prev, p.place_id]
                  )
                }}
                className={`text-sm px-4 py-2 rounded-lg border transition-colors ${
                  selected.includes(p.place_id) && !apiResult
                    ? 'bg-blue-50 border-blue-300 text-blue-700 font-medium'
                    : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {p.place_name}
                {p.avg_rating && (
                  <span className="ml-1.5 text-xs text-gray-400">★{p.avg_rating}</span>
                )}
              </button>
            ))}
          </div>

          {/* API 호출 섹션 */}
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-500 mb-2">
              또는 백엔드 API로 직접 비교 (콤마로 구분된 Place ID)
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="ChIJobb671mhfDURrcE4SebLfyw,ChIJhRZcnnOjfDURuMDQe5XSOa8"
                value={apiPlaceIds}
                onChange={(e) => setApiPlaceIds(e.target.value)}
                className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300"
              />
              <button
                onClick={fetchCompare}
                disabled={apiLoading || !apiPlaceIds.trim()}
                className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg px-4 py-2 disabled:opacity-40 transition-colors whitespace-nowrap"
              >
                {apiLoading ? '조회 중...' : 'API 비교'}
              </button>
            </div>
            {apiError && (
              <p className="text-xs text-red-500 mt-2">오류: {apiError}</p>
            )}
          </div>
        </div>

        {/* 차트 영역 */}
        {analyses.length >= 1 && (
          <>
            {/* 레이더 차트 */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h2 className="text-sm font-semibold text-gray-700 mb-1">
                {analyses.map((a) => a.place_name).join(' vs ')}
              </h2>
              <p className="text-xs text-gray-400 mb-4">6개 지표 레이더 차트 (1~5점)</p>

              <ResponsiveContainer width="100%" height={360}>
                <RadarChart data={radarData}>
                  <PolarGrid gridType="polygon" />
                  <PolarAngleAxis
                    dataKey="dimension"
                    tick={{ fontSize: 13, fill: '#374151' }}
                  />
                  <PolarRadiusAxis
                    angle={90}
                    domain={[0, 5]}
                    tickCount={6}
                    tick={{ fontSize: 10, fill: '#9ca3af' }}
                  />
                  {analyses.map((a, i) => (
                    <Radar
                      key={a.place_id}
                      name={a.place_name}
                      dataKey={a.place_name}
                      stroke={COLORS[i]}
                      fill={COLORS[i]}
                      fillOpacity={0.2}
                      strokeWidth={2}
                    />
                  ))}
                  <Legend
                    wrapperStyle={{ fontSize: 13 }}
                  />
                  <Tooltip
                    contentStyle={{ fontSize: 12, borderRadius: 8 }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* 막대 차트 (지표별 비교) */}
            {analyses.length >= 2 && (
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <h2 className="text-sm font-semibold text-gray-700 mb-1">지표별 비교</h2>
                <p className="text-xs text-gray-400 mb-4">각 지표의 점수를 직관적으로 비교</p>

                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={radarData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" domain={[0, 5]} tick={{ fontSize: 11 }} />
                    <YAxis
                      type="category"
                      dataKey="dimension"
                      width={60}
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    {analyses.map((a, i) => (
                      <Bar
                        key={a.place_id}
                        dataKey={a.place_name}
                        fill={COLORS[i]}
                        radius={[0, 4, 4, 0]}
                        barSize={16}
                      />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* 상세 카드 */}
            <div className={`grid gap-4 ${analyses.length >= 2 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
              {analyses.map((a, i) => (
                <div key={a.place_id} className="bg-white rounded-xl border border-gray-200 p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: COLORS[i] }}
                    />
                    <h3 className="text-sm font-semibold text-gray-800">{a.place_name}</h3>
                    {a.avg_rating && (
                      <span className="text-xs text-yellow-600 font-medium">★ {a.avg_rating}</span>
                    )}
                    {a.category && (
                      <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                        {a.category}
                      </span>
                    )}
                  </div>

                  {/* 점수 그리드 */}
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    {DIMENSIONS.map(({ key, label }) => {
                      const score = a.scores[key]
                      const color =
                        score === null || score === 0 ? 'text-gray-300'
                        : score >= 4 ? 'text-green-600'
                        : score >= 3 ? 'text-yellow-600'
                        : 'text-red-500'
                      return (
                        <div key={key} className="text-center bg-gray-50 rounded-lg py-2">
                          <div className={`text-lg font-bold ${color}`}>
                            {score ? score.toFixed(1) : '-'}
                          </div>
                          <div className="text-[11px] text-gray-500">{label}</div>
                        </div>
                      )
                    })}
                  </div>

                  {/* 요약 */}
                  {a.summary && (
                    <div className="bg-blue-50 rounded-lg p-3 mb-3">
                      <p className="text-xs text-gray-700 leading-relaxed whitespace-pre-line">
                        {a.summary}
                      </p>
                    </div>
                  )}

                  {/* 키워드 */}
                  {a.keywords && a.keywords.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {a.keywords.map((kw) => (
                        <span
                          key={kw}
                          className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full"
                        >
                          #{kw}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* 소스 */}
                  {a.source_breakdown && (
                    <div className="mt-3 pt-3 border-t border-gray-100 flex gap-3 text-xs text-gray-400">
                      {Object.entries(a.source_breakdown).map(([src, count]) => (
                        <span key={src}>
                          {src === 'google' ? 'Google' : src === 'naver' ? 'Naver' : src}: {count}건
                        </span>
                      ))}
                      <span>· 총 {a.total_reviews}건 분석</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {analyses.length === 0 && (
          <div className="bg-white rounded-xl border border-dashed border-gray-300 p-16 text-center">
            <p className="text-gray-400 text-sm">장소를 선택하세요</p>
          </div>
        )}

        {/* 파이프라인 설명 */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">파이프라인 아키텍처</h2>
          <div className="flex items-center gap-2 text-xs flex-wrap">
            {[
              { step: '1. 수집', desc: 'Google 5건 + Naver 10건', color: 'bg-blue-100 text-blue-700' },
              { step: '2. 전처리', desc: '광고/스팸 필터링', color: 'bg-yellow-100 text-yellow-700' },
              { step: '3. LLM', desc: 'Gemini 2.5 Flash → JSON', color: 'bg-purple-100 text-purple-700' },
              { step: '4. 적재', desc: 'PostgreSQL UPSERT', color: 'bg-green-100 text-green-700' },
              { step: '5. 서빙', desc: 'DB SELECT → 차트', color: 'bg-orange-100 text-orange-700' },
            ].map(({ step, desc, color }, i) => (
              <div key={step} className="flex items-center gap-2">
                {i > 0 && <span className="text-gray-300">→</span>}
                <span className={`px-2.5 py-1.5 rounded-lg font-medium ${color}`}>
                  {step}
                </span>
                <span className="text-gray-500">{desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
