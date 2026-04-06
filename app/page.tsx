'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    // userId 생성 (localStorage 지속)
    let userId = localStorage.getItem('localbiz_user_id')
    if (!userId) {
      userId = crypto.randomUUID()
      localStorage.setItem('localbiz_user_id', userId)
    }
    // chatId는 로컬에서 생성 — 백엔드 API 불필요
    const chatId = crypto.randomUUID()
    router.replace(`/chat/${chatId}`)
  }, [router])

  return (
    <div className="flex h-screen items-center justify-center bg-[#f0ede8]">
      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-300 to-purple-500 animate-pulse" />
    </div>
  )
}
