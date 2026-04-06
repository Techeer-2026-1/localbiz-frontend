'use client'
import { useEffect, useRef } from 'react'
import { CourseStop } from '@/lib/types'

interface Props {
  stops: CourseStop[]
}

export function CourseMapView({ stops }: Props) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstance = useRef<unknown>(null)

  const validStops = stops.filter(s => s.place.lat && s.place.lng)

  useEffect(() => {
    if (!mapRef.current || mapInstance.current || validStops.length === 0) return
    if ((mapRef.current as unknown as { _leaflet_id?: number })._leaflet_id) return

    import('leaflet').then((L) => {
      if (!mapRef.current) return

      // CSS
      if (!document.querySelector('link[href*="leaflet"]')) {
        const link = document.createElement('link')
        link.rel = 'stylesheet'
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
        document.head.appendChild(link)
      }

      const first = validStops[0]
      const map = L.map(mapRef.current, {
        center: [first.place.lat!, first.place.lng!],
        zoom: 14,
        zoomControl: true,
        scrollWheelZoom: false,
      })

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
      }).addTo(map)

      mapInstance.current = map

      // 번호 마커
      validStops.forEach((stop) => {
        const icon = L.divIcon({
          html: `<div style="
            background:#1f2937;
            color:white;
            width:28px;height:28px;
            border-radius:50%;
            border:3px solid white;
            box-shadow:0 2px 6px rgba(0,0,0,0.35);
            display:flex;align-items:center;justify-content:center;
            font-weight:700;font-size:12px;
            font-family:sans-serif;
          ">${stop.order}</div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
          className: '',
        })

        L.marker([stop.place.lat!, stop.place.lng!], { icon })
          .bindPopup(
            `<div style="font-size:13px;min-width:160px">
              <b>${stop.order}. ${stop.place.name}</b><br/>
              <span style="color:#6b7280">${stop.category_label}</span><br/>
              <span style="color:#374151">${stop.time_start} ~ ${stop.time_end}</span>
              ${stop.place.address ? `<br/><span style="font-size:11px;color:#9ca3af">${stop.place.address}</span>` : ''}
            </div>`,
            { maxWidth: 220 }
          )
          .addTo(map)
      })

      // fitBounds 먼저 (경로 로딩 전에도 마커 보이게)
      if (validStops.length > 1) {
        const allLatLngs: [number, number][] = validStops.map(s => [s.place.lat!, s.place.lng!])
        map.fitBounds(L.latLngBounds(allLatLngs), { padding: [32, 32] })
      }

      // OSRM 도보 경로 (구간별 순서대로 fetch)
      if (validStops.length > 1) {
        const fetchSegment = async (a: CourseStop, b: CourseStop) => {
          const coords = `${a.place.lng},${a.place.lat};${b.place.lng},${b.place.lat}`
          const url = `https://router.project-osrm.org/route/v1/foot/${coords}?overview=full&geometries=geojson`
          const res = await fetch(url)
          const data = await res.json()
          return data?.routes?.[0]?.geometry?.coordinates as [number, number][] | undefined
        }

        for (let i = 0; i < validStops.length - 1; i++) {
          fetchSegment(validStops[i], validStops[i + 1])
            .then(coords => {
              if (!coords) return
              // OSRM은 [lng, lat] 순서 → Leaflet은 [lat, lng]
              const latlngs: [number, number][] = coords.map(([lng, lat]) => [lat, lng])
              L.polyline(latlngs, {
                color: '#4f46e5',
                weight: 4,
                opacity: 0.8,
              }).addTo(map)
            })
            .catch(() => {
              // 실패 시 직선 fallback
              L.polyline(
                [validStops[i], validStops[i + 1]].map(s => [s.place.lat!, s.place.lng!] as [number, number]),
                { color: '#4f46e5', weight: 3, dashArray: '8, 6', opacity: 0.6 }
              ).addTo(map)
            })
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

  if (validStops.length === 0) return null

  return (
    <div
      ref={mapRef}
      className="w-full rounded-xl overflow-hidden border border-gray-200"
      style={{ height: 260 }}
    />
  )
}
