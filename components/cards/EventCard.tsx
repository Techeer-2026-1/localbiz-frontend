import { Event } from '@/lib/types'
import { Calendar, MapPin, Ticket } from 'lucide-react'

interface Props {
  event: Event
}

function formatDateRange(start?: string, end?: string): string {
  if (!start) return ''
  if (!end || start === end) return start
  return `${start} ~ ${end}`
}

function daysUntil(dateStr?: string): number | null {
  if (!dateStr) return null
  const diff = new Date(dateStr).getTime() - Date.now()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

export function EventCard({ event }: Props) {
  const days = daysUntil(event.date_start)
  const isUrgent = days !== null && days >= 0 && days <= 7

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
      {/* 포스터 이미지 */}
      {event.poster_url && (
        <div className="h-40 bg-gray-100 overflow-hidden">
          <img
            src={event.poster_url}
            alt={event.title}
            className="w-full h-full object-cover"
            loading="lazy"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
          />
        </div>
      )}

      <div className="p-3 space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-gray-900 text-sm leading-tight">{event.title}</h3>
          <div className="flex flex-col items-end gap-1 shrink-0">
            <span className="text-xs bg-purple-50 text-purple-600 px-2 py-0.5 rounded-full">
              {event.category}
            </span>
            {isUrgent && days === 0 && (
              <span className="text-xs bg-red-50 text-red-600 px-2 py-0.5 rounded-full">D-Day</span>
            )}
            {isUrgent && days !== null && days > 0 && (
              <span className="text-xs bg-orange-50 text-orange-600 px-2 py-0.5 rounded-full">D-{days}</span>
            )}
          </div>
        </div>

        {/* 날짜 */}
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <Calendar className="w-3 h-3" />
          <span>{formatDateRange(event.date_start, event.date_end)}</span>
        </div>

        {/* 장소 */}
        {event.place_name && (
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <MapPin className="w-3 h-3" />
            <span>{event.place_name}</span>
          </div>
        )}

        {/* 한 줄 소개 */}
        {event.summary && (
          <p className="text-xs text-gray-500 leading-snug">{event.summary}</p>
        )}

        {/* 요금 */}
        {event.price && (
          <div className="flex items-center gap-1 text-xs text-gray-600">
            <Ticket className="w-3 h-3" />
            <span>{event.price}</span>
          </div>
        )}

        {event.detail_url && (
          <a
            href={event.detail_url}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-center text-xs bg-purple-50 text-purple-700 border border-purple-200 rounded px-2 py-1 hover:bg-purple-100 transition-colors mt-1"
          >
            {/naver\.com|n\.news|blog\.naver/i.test(event.detail_url)
              ? '관련 기사 / 블로그 보기'
              : '상세보기 / 예매'}
          </a>
        )}
      </div>
    </div>
  )
}
