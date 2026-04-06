'use client'
import { useState } from 'react'
import type { AnalysisSourcePlace } from '@/lib/types'

interface Props {
  places: AnalysisSourcePlace[]
  criteria: Record<string, string>
  methodology: string
}

const COLORS = ['#3b82f6', '#ef4444', '#22c55e', '#f97316', '#8b5cf6']

function ScoreBadge({ score }: { score: number }) {
  const color =
    score === 0 ? 'bg-gray-100 text-gray-400'
    : score >= 4 ? 'bg-green-100 text-green-700'
    : score >= 3 ? 'bg-yellow-100 text-yellow-700'
    : 'bg-red-100 text-red-600'
  return (
    <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${color}`}>
      {score > 0 ? score.toFixed(1) : '-'}
    </span>
  )
}

function formatDate(dateStr: string) {
  if (!dateStr) return '-'
  try {
    const d = new Date(dateStr)
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  } catch {
    return dateStr
  }
}

export function AnalysisSourcesBlock({ places, criteria, methodology }: Props) {
  const [expanded, setExpanded] = useState(false)
  const [showCriteria, setShowCriteria] = useState(false)

  return (
    <div className="bg-gray-50 rounded-xl border border-gray-200 my-2 overflow-hidden">
      {/* 헤더 — 토글 */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-gray-100 transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">📋</span>
          <span className="text-xs font-medium text-gray-600">분석 기준 및 출처</span>
          <span className="text-[10px] text-gray-400">
            {places.reduce((s, p) => s + (p.total_reviews || 0), 0)}건 리뷰 분석
          </span>
        </div>
        <span className="text-gray-400 text-xs">{expanded ? '▲' : '▼'}</span>
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-3">
          {/* 분석 방법론 */}
          <div className="bg-white rounded-lg border border-gray-100 p-3">
            <p className="text-[11px] font-medium text-gray-500 mb-1">분석 방법</p>
            <p className="text-xs text-gray-700 leading-relaxed">{methodology}</p>
          </div>

          {/* 채점 기준 토글 */}
          <button
            onClick={() => setShowCriteria(!showCriteria)}
            className="text-[11px] text-blue-600 hover:text-blue-700 font-medium"
          >
            {showCriteria ? '▼ 지표별 채점 기준 접기' : '▶ 지표별 채점 기준 보기'}
          </button>
          {showCriteria && (
            <div className="bg-white rounded-lg border border-gray-100 p-3 space-y-1.5">
              {Object.entries(criteria).map(([dim, desc]) => (
                <div key={dim} className="flex gap-2 text-xs">
                  <span className="font-medium text-gray-700 w-12 shrink-0">{dim}</span>
                  <span className="text-gray-500">{desc}</span>
                </div>
              ))}
              <div className="pt-1.5 border-t border-gray-100 mt-1.5">
                <p className="text-[10px] text-gray-400">
                  * 각 지표는 수집된 리뷰 텍스트를 기반으로 LLM이 1.0~5.0 범위로 채점합니다.
                  해당 지표에 대한 언급이 없는 경우 0(미평가)으로 표시됩니다.
                </p>
              </div>
            </div>
          )}

          {/* 장소별 출처 상세 */}
          {places.map((place, i) => (
            <div key={place.place_name} className="bg-white rounded-lg border border-gray-100 p-3">
              <div className="flex items-center gap-2 mb-2">
                <div
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: COLORS[i] }}
                />
                <span className="text-xs font-semibold text-gray-800">{place.place_name}</span>
                {place.avg_rating && (
                  <span className="text-[11px] text-yellow-600">★ {place.avg_rating}</span>
                )}
              </div>

              {/* 출처 건수 */}
              <div className="flex gap-3 mb-2">
                {Object.entries(place.source_breakdown).map(([src, count]) => (
                  <div key={src} className="flex items-center gap-1.5">
                    <div className={`w-4 h-4 rounded flex items-center justify-center text-[9px] font-bold text-white ${
                      src === 'google' ? 'bg-blue-500' : 'bg-green-500'
                    }`}>
                      {src === 'google' ? 'G' : 'N'}
                    </div>
                    <span className="text-xs text-gray-600">
                      {src === 'google' ? 'Google 리뷰' : '네이버 블로그'} <b>{count}</b>건
                    </span>
                  </div>
                ))}
                <span className="text-[10px] text-gray-400 ml-auto">
                  분석일: {formatDate(place.analyzed_at)}
                </span>
              </div>

              {/* 점수 그리드 */}
              <div className="grid grid-cols-6 gap-1 mb-2">
                {Object.entries(place.scores).map(([dim, score]) => (
                  <div key={dim} className="text-center">
                    <ScoreBadge score={score} />
                    <div className="text-[9px] text-gray-400 mt-0.5">{dim}</div>
                  </div>
                ))}
              </div>

              {/* 키워드 */}
              {place.keywords && place.keywords.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-2">
                  {place.keywords.map((kw) => (
                    <span key={kw} className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">
                      #{kw}
                    </span>
                  ))}
                </div>
              )}

              {/* 원본 리뷰 샘플 */}
              <div className="space-y-1">
                <p className="text-[10px] font-medium text-gray-400">원본 리뷰 샘플</p>
                {place.sample_reviews.google.map((rv, j) => (
                  <div key={`g-${j}`} className="flex gap-1.5 text-[11px]">
                    <span className="shrink-0 text-blue-500 font-mono">G</span>
                    {rv.rating && <span className="shrink-0 text-yellow-500">★{rv.rating}</span>}
                    <span className="text-gray-600 line-clamp-2">&ldquo;{rv.text}&rdquo;</span>
                  </div>
                ))}
                {place.sample_reviews.naver.map((rv, j) => (
                  <div key={`n-${j}`} className="flex gap-1.5 text-[11px]">
                    <span className="shrink-0 text-green-500 font-mono">N</span>
                    <span className="text-gray-600 line-clamp-2">&ldquo;{rv.text}&rdquo;</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
