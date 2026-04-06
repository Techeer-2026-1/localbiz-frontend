'use client'
import { useEffect, useRef } from 'react'
import { Menu, MapPin, Calendar, Image } from 'lucide-react'
import { useWebSocket } from '@/hooks/useWebSocket'
import { useGeolocation } from '@/hooks/useGeolocation'
import { MessageItem } from './MessageItem'
import { InputBar } from './InputBar'

interface Props {
  chatId: string
  userId?: string
}

const SUGGESTIONS = [
  '강남에서 오늘 뭐 할 수 있어?',
  '서울 전통 문화 체험 추천해줘',
  '홍대 쇼핑 코스 짜줘',
  '한강 근처 맛집 알려줘',
]

export function ChatContainer({ chatId, userId }: Props) {
  const { messages, sendMessage, isLoading, status } = useWebSocket(chatId, userId)
  const { location } = useGeolocation()
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = (text: string) => {
    sendMessage(text, location ?? undefined)
  }

  const isEmpty = messages.length === 0

  return (
    <div className="flex flex-col h-full bg-[#f0ede8]">

      {/* 헤더 */}
      <header className="flex items-center justify-between px-5 h-14 shrink-0">
        <button className="w-8 h-8 flex flex-col justify-center gap-1.5 group">
          <span className="w-5 h-px bg-gray-600 block" />
          <span className="w-5 h-px bg-gray-600 block" />
          <span className="w-5 h-px bg-gray-600 block" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-300 to-purple-500 shrink-0" />
          <div className="leading-tight">
            <div className="text-sm font-semibold text-gray-900">LocalBiz</div>
            <div className="text-[11px] text-gray-500">AI 어시스턴트</div>
          </div>
        </div>

        <div className="flex items-center gap-3 text-gray-500">
          <button><MapPin className="w-5 h-5" /></button>
          <button><Calendar className="w-5 h-5" /></button>
          <button><Image className="w-5 h-5" /></button>
        </div>
      </header>

      {/* 연결 상태 */}
      {status === 'connecting' && (
        <div className="text-xs text-center py-1 text-amber-600 bg-amber-50">연결 중...</div>
      )}
      {status === 'error' && (
        <div className="text-xs text-center py-1 text-red-600 bg-red-50">연결 오류 — 재연결 시도 중</div>
      )}

      {/* 메시지 영역 */}
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {isEmpty ? (
          <div className="flex flex-col items-center pt-12 gap-5">
            {/* 로고 */}
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-200 to-purple-400" />

            {/* 헤딩 */}
            <div className="text-center">
              <h1 className="text-2xl font-bold text-gray-900">서울을 탐색해보세요</h1>
              <p className="text-sm text-gray-500 mt-1.5 leading-relaxed">
                장소 추천, 코스 설계, 예약까지<br />무엇이든 물어보세요
              </p>
            </div>

            {/* 웰컴 메시지 */}
            <div className="flex gap-3 w-full max-w-2xl mt-2">
              <div className="w-7 h-7 rounded-full bg-gray-800 flex items-center justify-center shrink-0 mt-0.5">
                <span className="text-white text-xs font-bold">L</span>
              </div>
              <p className="text-sm text-gray-700 pt-0.5">
                안녕하세요! LocalBiz입니다. 서울의 숨겨진 매력을 찾아드릴게요. 어디를 가고 싶으세요?
              </p>
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg) => (
              <MessageItem key={msg.id} message={msg} />
            ))}
            {isLoading && (
              <div className="flex gap-3 my-3">
                <div className="w-7 h-7 rounded-full bg-gray-800 flex items-center justify-center shrink-0">
                  <span className="text-white text-xs font-bold">L</span>
                </div>
                <div className="flex items-center gap-1 py-2">
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                </div>
              </div>
            )}
          </>
        )}
        <div ref={bottomRef} />
      </div>

      {/* 하단: 제안 칩 + 입력 */}
      <div className="shrink-0 px-5 pb-5 space-y-3">
        {isEmpty && (
          <div className="flex gap-2 overflow-x-auto pb-0.5 scrollbar-hide">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => handleSend(s)}
                className="whitespace-nowrap text-sm border border-gray-300 rounded-full px-4 py-2 bg-white/70 text-gray-700 hover:bg-white transition-colors shrink-0"
              >
                {s}
              </button>
            ))}
          </div>
        )}
        <InputBar onSend={handleSend} disabled={isLoading || status !== 'open'} />
      </div>
    </div>
  )
}
