'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Plus, MessageSquare, Trash2 } from 'lucide-react'
import { listChats, createChat, deleteChat } from '@/lib/api'
import { ChatSession } from '@/lib/types'

interface Props {
  currentChatId?: string
  userId?: string
}

export function Sidebar({ currentChatId, userId }: Props) {
  const router = useRouter()
  const [chats, setChats] = useState<ChatSession[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (!userId) return
    listChats(userId).then(setChats).catch(() => {})
  }, [userId])

  const handleNewChat = async () => {
    setIsLoading(true)
    try {
      const { chat_id } = await createChat(userId)
      router.push(`/chat/${chat_id}`)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (e: React.MouseEvent, chatId: string) => {
    e.preventDefault()
    await deleteChat(chatId)
    setChats((prev) => prev.filter((c) => c.chat_id !== chatId))
    if (currentChatId === chatId) router.push('/')
  }

  return (
    <aside className="w-64 bg-gray-50 border-r border-gray-200 flex flex-col h-full">
      {/* 헤더 */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <span className="text-white text-xs font-bold">L</span>
          </div>
          <span className="font-semibold text-gray-800 text-sm">LocalBiz</span>
        </div>
        <button
          onClick={handleNewChat}
          disabled={isLoading}
          className="w-full flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-3 py-2 text-sm font-medium transition-colors disabled:opacity-50"
        >
          <Plus className="w-4 h-4" />
          새 채팅
        </button>
      </div>

      {/* 채팅 목록 */}
      <div className="flex-1 overflow-y-auto py-2">
        {chats.length === 0 ? (
          <p className="text-xs text-gray-400 text-center mt-4 px-4">이전 채팅이 없습니다</p>
        ) : (
          chats.map((chat) => (
            <Link
              key={chat.chat_id}
              href={`/chat/${chat.chat_id}`}
              className={`group flex items-start gap-2 px-3 py-2 mx-2 rounded-lg text-sm transition-colors ${
                currentChatId === chat.chat_id
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <MessageSquare className="w-4 h-4 mt-0.5 shrink-0 opacity-60" />
              <span className="flex-1 truncate leading-tight">
                {chat.title || chat.last_message || '새 채팅'}
              </span>
              <button
                onClick={(e) => handleDelete(e, chat.chat_id)}
                className="opacity-0 group-hover:opacity-100 p-0.5 hover:text-red-500 transition-all shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </Link>
          ))
        )}
      </div>
    </aside>
  )
}
