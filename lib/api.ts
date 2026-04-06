import axios from 'axios'
import type { ChatSession } from './types'

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
export const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000'

const api = axios.create({ baseURL: BASE_URL })

export async function createChat(userId?: string): Promise<{ chat_id: string; user_id: string }> {
  const res = await api.post('/api/v1/chats', {}, {
    headers: userId ? { 'X-User-Id': userId } : {},
  })
  return res.data
}

export async function listChats(userId: string): Promise<ChatSession[]> {
  const res = await api.get('/api/v1/chats', {
    headers: { 'X-User-Id': userId },
  })
  return res.data.chats
}

export async function deleteChat(chatId: string): Promise<void> {
  await api.delete(`/api/v1/chats/${chatId}`)
}

export async function getFavorites(userId: string) {
  const res = await api.get('/api/v1/users/me/favorites', {
    headers: { 'X-User-Id': userId },
  })
  return res.data.favorites
}

export async function removeFavorite(userId: string, placeId: string) {
  await api.delete(`/api/v1/users/me/favorites/${placeId}`, {
    headers: { 'X-User-Id': userId },
  })
}
