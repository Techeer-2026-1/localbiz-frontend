'use client'
import { useEffect, useRef } from 'react'
import type { MapMarker, RouteStop } from '@/lib/types'

interface MapMarkersProps {
  center: { lat: number; lng: number }
  zoom: number
  markers: MapMarker[]
}

interface MapRouteProps {
  stops: RouteStop[]
  polyline?: [number, number][]
}

type Props = MapMarkersProps | (MapRouteProps & { center?: never })

const CATEGORY_COLORS: Record<string, string> = {
  restaurant: '#ef4444',
  cafe: '#f97316',
  gym: '#3b82f6',
  beauty: '#ec4899',
  park: '#22c55e',
  library: '#8b5cf6',
  pharmacy: '#06b6d4',
  default: '#6b7280',
}

export function MapBlock(props: Props) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstance = useRef<unknown>(null)

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return
    if ((mapRef.current as unknown as { _leaflet_id?: number })._leaflet_id) return

    // Leaflet은 SSR 비호환 → dynamic import
    import('leaflet').then((L) => {
      // CSS 로드
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
      document.head.appendChild(link)

      const isMarkersProps = 'markers' in props

      const center = isMarkersProps
        ? [props.center.lat, props.center.lng]
        : props.stops?.length
          ? [props.stops[0].lat, props.stops[0].lng]
          : [37.5665, 126.978]

      const map = L.map(mapRef.current!, {
        center: center as [number, number],
        zoom: isMarkersProps ? props.zoom : 14,
      })

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
      }).addTo(map)

      mapInstance.current = map

      if (isMarkersProps) {
        // 장소 마커
        props.markers.forEach((marker) => {
          const color = CATEGORY_COLORS[marker.category] || CATEGORY_COLORS.default
          const icon = L.divIcon({
            html: `<div style="background:${color};width:24px;height:24px;border-radius:50%;border:3px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3)"></div>`,
            iconSize: [24, 24],
            iconAnchor: [12, 12],
            className: '',
          })
          L.marker([marker.lat, marker.lng], { icon })
            .bindPopup(`<b>${marker.name}</b><br>${marker.category}`)
            .addTo(map)
        })

        // 전체 마커 보이도록 fitBounds
        if (props.markers.length > 1) {
          const bounds = L.latLngBounds(props.markers.map(m => [m.lat, m.lng]))
          map.fitBounds(bounds, { padding: [20, 20] })
        }
      } else {
        // 코스 경로
        const routeProps = props as MapRouteProps
        routeProps.stops?.forEach((stop, idx) => {
          const icon = L.divIcon({
            html: `<div style="background:#3b82f6;color:white;width:28px;height:28px;border-radius:50%;border:3px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;font-weight:bold;font-size:12px">${idx + 1}</div>`,
            iconSize: [28, 28],
            iconAnchor: [14, 14],
            className: '',
          })
          L.marker([stop.lat, stop.lng], { icon })
            .bindPopup(`<b>${idx + 1}. ${stop.name}</b>${stop.time ? `<br>${stop.time}` : ''}`)
            .addTo(map)
        })

        if (routeProps.polyline?.length) {
          L.polyline(routeProps.polyline, { color: '#3b82f6', weight: 3, dashArray: '6, 4' }).addTo(map)
        }

        if (routeProps.stops?.length > 1) {
          const bounds = L.latLngBounds(routeProps.stops.map(s => [s.lat, s.lng]))
          map.fitBounds(bounds, { padding: [30, 30] })
        }
      }
    })

    return () => {
      if (mapInstance.current) {
        ;(mapInstance.current as { remove: () => void }).remove()
        mapInstance.current = null
      }
    }
  }, [])

  return (
    <div
      ref={mapRef}
      className="w-full h-64 rounded-xl overflow-hidden border border-gray-200 my-2"
    />
  )
}
