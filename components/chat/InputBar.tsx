'use client'
import { useState, useRef, KeyboardEvent } from 'react'
import { ArrowUp } from 'lucide-react'

interface Props {
  onSend: (message: string) => void
  disabled?: boolean
}

export function InputBar({ onSend, disabled = false }: Props) {
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleSend = () => {
    const trimmed = value.trim()
    if (!trimmed || disabled) return
    onSend(trimmed)
    setValue('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleInput = () => {
    const el = textareaRef.current
    if (el) {
      el.style.height = 'auto'
      el.style.height = `${Math.min(el.scrollHeight, 160)}px`
    }
  }

  const hasText = value.trim().length > 0

  return (
    <div className="flex items-end gap-3 bg-white rounded-3xl border border-gray-200 px-5 py-3.5 shadow-sm focus-within:border-gray-300 transition-colors">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onInput={handleInput}
        placeholder="서울에서 무엇을 하고 싶으세요?"
        disabled={disabled}
        rows={1}
        className="flex-1 bg-transparent resize-none outline-none text-sm text-gray-800 placeholder-gray-400 leading-relaxed py-0 max-h-40 disabled:opacity-50"
      />
      <button
        onClick={handleSend}
        disabled={disabled || !hasText}
        className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors
          disabled:bg-gray-200 disabled:text-gray-400
          enabled:bg-gray-900 enabled:text-white enabled:hover:bg-gray-700"
      >
        <ArrowUp className="w-4 h-4" />
      </button>
    </div>
  )
}
