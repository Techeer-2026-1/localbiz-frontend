import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'LocalBiz Intelligence',
  description: '서울 로컬 생활 정보 AI 어시스턴트',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="h-screen overflow-hidden">{children}</body>
    </html>
  )
}
