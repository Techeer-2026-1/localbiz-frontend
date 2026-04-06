'use client'
import { useRef, useState, useCallback, useEffect } from 'react'
import { ResponseBlock, ChatMessage } from '@/lib/types'
import { WS_URL } from '@/lib/api'

type WsStatus = 'connecting' | 'open' | 'closed' | 'error'

export function useWebSocket(chatId: string, userId?: string) {
  const wsRef = useRef<WebSocket | null>(null)
  const [status, setStatus] = useState<WsStatus>('closed')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const reconnectAttempts = useRef(0)

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return

    setStatus('connecting')
    const ws = new WebSocket(`${WS_URL}/ws/chat/${chatId}`)
    wsRef.current = ws

    ws.onopen = () => {
      setStatus('open')
      reconnectAttempts.current = 0
    }

    ws.onclose = () => {
      setStatus('closed')
      // Exponential backoff 재연결 (최대 30초)
      const delay = Math.min(1000 * 2 ** reconnectAttempts.current, 30000)
      reconnectAttempts.current++
      reconnectTimer.current = setTimeout(connect, delay)
    }

    ws.onerror = () => setStatus('error')

    ws.onmessage = (event) => {
      try {
        const block: ResponseBlock = JSON.parse(event.data)

        if (block.type === 'done') {
          setIsLoading(false)
          return
        }

        if (block.type === 'error') {
          setIsLoading(false)
          return
        }

        setMessages((prev) => {
          const last = prev[prev.length - 1]

          // text 블록: 마지막 assistant 메시지에 append (타이핑 효과)
          if (block.type === 'text' && last?.role === 'assistant') {
            const updated = [...prev]
            const lastBlocks = last.blocks || []
            const lastBlock = lastBlocks[lastBlocks.length - 1]

            if (lastBlock?.type === 'text') {
              // 기존 text 블록에 누적
              const newBlocks = [...lastBlocks.slice(0, -1), {
                ...lastBlock,
                content: lastBlock.content + block.content,
              }]
              updated[updated.length - 1] = { ...last, blocks: newBlocks }
            } else {
              updated[updated.length - 1] = {
                ...last,
                blocks: [...lastBlocks, block],
              }
            }
            return updated
          }

          // 다른 블록 타입: 마지막 assistant 메시지에 추가
          if (last?.role === 'assistant') {
            const updated = [...prev]
            updated[updated.length - 1] = {
              ...last,
              blocks: [...(last.blocks || []), block],
            }
            return updated
          }

          // 새 assistant 메시지 시작
          return [...prev, {
            id: `assistant-${Date.now()}`,
            role: 'assistant',
            blocks: [block],
            timestamp: new Date(),
          }]
        })
      } catch {
        // JSON 파싱 오류 무시
      }
    }
  }, [chatId])

  useEffect(() => {
    connect()
    return () => {
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current)
      wsRef.current?.close()
    }
  }, [connect])

  const sendMessage = useCallback((text: string, location?: { lat: number; lng: number }) => {
    if (wsRef.current?.readyState !== WebSocket.OPEN) return

    // 사용자 메시지 UI에 즉시 추가
    setMessages((prev) => [
      ...prev,
      {
        id: `user-${Date.now()}`,
        role: 'user',
        content: text,
        timestamp: new Date(),
      },
    ])

    setIsLoading(true)

    wsRef.current.send(JSON.stringify({
      message: text,
      user_id: userId,
      location,
    }))
  }, [userId])

  return { messages, sendMessage, isLoading, status }
}
