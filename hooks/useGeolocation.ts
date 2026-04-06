'use client'
import { useState, useEffect } from 'react'

interface Location {
  lat: number
  lng: number
}

export function useGeolocation() {
  const [location, setLocation] = useState<Location | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!navigator.geolocation) {
      setError('Geolocation 미지원')
      return
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude })
      },
      () => {
        // 권한 거부 시 서울 중심 기본값
        setLocation({ lat: 37.5665, lng: 126.978 })
      },
    )
  }, [])

  return { location, error }
}
