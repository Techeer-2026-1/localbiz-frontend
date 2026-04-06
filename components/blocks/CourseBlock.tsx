'use client'
import dynamic from 'next/dynamic'
import { CourseStop } from '@/lib/types'
import { MapPin, Clock, Star, Navigation } from 'lucide-react'

const CourseMapView = dynamic(
  () => import('./CourseMapView').then(m => m.CourseMapView),
  { ssr: false }
)

interface Props {
  date: string
  area: string
  stops: CourseStop[]
}

const CATEGORY_COLOR: Record<string, string> = {
  카페: 'bg-amber-100 text-amber-700 border-amber-200',
  커피: 'bg-amber-100 text-amber-700 border-amber-200',
  브런치: 'bg-orange-100 text-orange-700 border-orange-200',
  식당: 'bg-red-100 text-red-700 border-red-200',
  레스토랑: 'bg-red-100 text-red-700 border-red-200',
  점심: 'bg-red-100 text-red-700 border-red-200',
  저녁: 'bg-rose-100 text-rose-700 border-rose-200',
  전시: 'bg-purple-100 text-purple-700 border-purple-200',
  미술관: 'bg-purple-100 text-purple-700 border-purple-200',
  박물관: 'bg-violet-100 text-violet-700 border-violet-200',
  공원: 'bg-green-100 text-green-700 border-green-200',
  산책: 'bg-green-100 text-green-700 border-green-200',
  쇼핑: 'bg-blue-100 text-blue-700 border-blue-200',
}

function categoryColor(cat: string) {
  for (const key of Object.keys(CATEGORY_COLOR)) {
    if (cat.includes(key)) return CATEGORY_COLOR[key]
  }
  return 'bg-gray-100 text-gray-600 border-gray-200'
}

export function CourseBlock({ date, area, stops }: Props) {
  if (!stops.length) return null

  const totalMin = stops.reduce((acc, s) => acc + s.duration_min + s.walk_to_next_min, 0)
  const totalH = Math.floor(totalMin / 60)
  const totalM = totalMin % 60

  return (
    <div className="my-2 rounded-xl border border-gray-200 bg-white overflow-hidden">
      {/* 헤더 */}
      <div className="px-4 py-3 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
        <div>
          <span className="font-semibold text-gray-800 text-sm">{area} 코스</span>
          {date && <span className="ml-2 text-xs text-gray-400">{date}</span>}
        </div>
        <span className="text-xs text-gray-400">
          {stops[0].time_start} ~ {stops[stops.length - 1].time_end}
          &nbsp;·&nbsp;총 {totalH > 0 ? `${totalH}시간 ` : ''}{totalM > 0 ? `${totalM}분` : ''}
        </span>
      </div>

      {/* 지도 */}
      <div className="px-4 pt-3 pb-1">
        <CourseMapView stops={stops} />
      </div>

      {/* 타임라인 */}
      <div className="px-4 py-3 space-y-0">
        {stops.map((stop, i) => (
          <div key={stop.order}>
            {/* 정류장 카드 */}
            <div className="flex gap-3">
              {/* 왼쪽: 번호 + 선 */}
              <div className="flex flex-col items-center">
                <div className="w-7 h-7 rounded-full bg-gray-800 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {stop.order}
                </div>
                {i < stops.length - 1 && (
                  <div className="w-px flex-1 bg-gray-200 my-1" style={{ minHeight: 24 }} />
                )}
              </div>

              {/* 오른쪽: 내용 */}
              <div className="flex-1 pb-3">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div>
                    <span className="font-medium text-gray-900 text-sm">{stop.place.name}</span>
                    <span className={`ml-2 text-[10px] px-1.5 py-0.5 rounded border ${categoryColor(stop.category_label)}`}>
                      {stop.category_label}
                    </span>
                  </div>
                  <div className="text-xs text-gray-400 shrink-0">
                    {stop.time_start}~{stop.time_end}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-gray-500">
                  {stop.place.address && (
                    <span className="flex items-center gap-0.5">
                      <MapPin className="w-3 h-3" />
                      <span className="truncate max-w-[200px]">{stop.place.address}</span>
                    </span>
                  )}
                  {stop.place.rating && (
                    <span className="flex items-center gap-0.5">
                      <Star className="w-3 h-3 text-yellow-400" />
                      {stop.place.rating}
                    </span>
                  )}
                  <span className="flex items-center gap-0.5">
                    <Clock className="w-3 h-3" />
                    {stop.duration_min}분
                  </span>
                  {stop.place.google_maps_url && (
                    <a
                      href={stop.place.google_maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500 hover:underline"
                    >
                      지도
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* 이동 시간 표시 */}
            {i < stops.length - 1 && stop.walk_to_next_min > 0 && (
              <div className="flex gap-3 mb-0">
                <div className="flex flex-col items-center w-7">
                  <div className="w-px flex-1 bg-gray-200" style={{ minHeight: 8 }} />
                </div>
                <div className="flex items-center gap-1 text-[10px] text-gray-400 pb-1">
                  <Navigation className="w-3 h-3" />
                  도보 약 {stop.walk_to_next_min}분
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
