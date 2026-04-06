'use client'
import { useEffect, useState } from 'react'
import { ChatContainer } from '@/components/chat/ChatContainer'

interface Props {
  params: { chatId: string }
}

export default function ChatPage({ params }: Props) {
  const { chatId } = params
  const [userId, setUserId] = useState<string | undefined>()

  useEffect(() => {
    let uid = localStorage.getItem('localbiz_user_id')
    if (!uid) {
      uid = crypto.randomUUID()
      localStorage.setItem('localbiz_user_id', uid)
    }
    setUserId(uid)
  }, [])

  return (
    <div className="h-screen overflow-hidden bg-[#f0ede8]">
      <ChatContainer chatId={chatId} userId={userId} />
    </div>
  )
}
