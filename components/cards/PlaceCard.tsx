import { Place } from '@/lib/types'
import { MapPin, Star, ExternalLink } from 'lucide-react'

interface Props {
  place: Place
}

export function PlaceCard({ place }: Props) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow w-64 shrink-0">
      {/* 이미지 */}
      {place.image_url ? (
        <div className="relative h-40 bg-gray-100 overflow-hidden">
          <img
            src={place.image_url}
            alt={place.name}
            className="w-full h-full object-cover"
            loading="lazy"
            onError={(e) => {
              const el = e.target as HTMLImageElement
              el.parentElement!.style.display = 'none'
            }}
          />
          {place.is_open !== undefined && (
            <span className={`absolute top-2 right-2 text-xs font-medium px-2 py-0.5 rounded-full ${
              place.is_open ? 'bg-green-500 text-white' : 'bg-gray-500 text-white'
            }`}>
              {place.is_open ? '영업중' : '영업종료'}
            </span>
          )}
        </div>
      ) : (
        <div className="h-40 bg-gray-100 flex items-center justify-center text-gray-300 text-sm">
          이미지 없음
        </div>
      )}

      {/* 텍스트 정보 */}
      <div className="p-3 space-y-1.5">
        {/* 이름 + 카테고리 */}
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-gray-900 text-sm leading-tight">{place.name}</h3>
          {(place.sub_category || place.category) && (
            <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
              {place.sub_category || place.category}
            </span>
          )}
        </div>

        {/* 평점 */}
        {place.rating && (
          <div className="flex items-center gap-2 text-xs">
            <span className="text-amber-500 flex items-center gap-0.5">
              <Star className="w-3 h-3 fill-amber-400 stroke-amber-400" />
              <span className="font-medium">{place.rating.toFixed(1)}</span>
            </span>
            {place.user_ratings_total && (
              <span className="text-gray-400">({place.user_ratings_total.toLocaleString()}개 리뷰)</span>
            )}
            {place.price_level && (
              <span className="text-gray-500">{'₩'.repeat(place.price_level)}</span>
            )}
          </div>
        )}

        {/* 주소 */}
        {place.address && (
          <div className="flex items-start gap-1 text-xs text-gray-500">
            <MapPin className="w-3 h-3 mt-0.5 shrink-0" />
            <span className="leading-tight">{place.address}</span>
          </div>
        )}

        {/* 추천 이유 */}
        {place.recommendation_reason && (
          <p className="text-xs text-blue-600 bg-blue-50 rounded px-2 py-1">
            💡 {place.recommendation_reason}
          </p>
        )}

        {/* 출처 링크 */}
        <div className="flex gap-2 pt-1">
          {place.google_maps_url && (
            <a
              href={place.google_maps_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              Google Maps
            </a>
          )}
          {place.naver_map_url && (
            <a
              href={place.naver_map_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs font-medium text-green-600 hover:text-green-800 transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              네이버
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
