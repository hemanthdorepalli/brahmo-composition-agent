'use client'

import { useState, useRef, useEffect, KeyboardEvent } from 'react'

interface ChatMessage {
  id: number
  role: 'user' | 'assistant'
  content: string
  senderName: string
}

interface Props {
  userId: string
  patientId: string
  tokenBudget: number
  doctorName: string
  disabled: boolean
}

const SUGGESTIONS = [
  'What painkiller can I give Mr. Rajan?',
  'What is the DVT prophylaxis protocol?',
  'Is this patient on any blood thinners?',
]

function parseId(raw: string): string | number {
  const n = Number(raw)
  return isNaN(n) ? raw : n
}

export default function ChatPanel({ userId, patientId, tokenBudget, doctorName, disabled }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [unread, setUnread] = useState(0)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [streamingMsgId, setStreamingMsgId] = useState<number | null>(null)
  const [error, setError] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const idCounter = useRef(0)
  const isOpenRef = useRef(isOpen)

  const isBusy = loading || streamingMsgId !== null

  // Keep ref in sync so the streaming callback can read it without stale closure
  useEffect(() => { isOpenRef.current = isOpen }, [isOpen])

  useEffect(() => {
    if (isOpen) messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading, isOpen])

  const toggleOpen = () => {
    setIsOpen((prev) => {
      if (!prev) setUnread(0)
      return !prev
    })
  }

  const send = async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || isBusy || disabled) return

    setMessages((prev) => [
      ...prev,
      { id: ++idCounter.current, role: 'user', content: trimmed, senderName: doctorName || 'Doctor' },
    ])
    setInput('')
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: parseId(userId),
          patient_id: parseId(patientId),
          message: trimmed,
          token_budget: tokenBudget,
        }),
      })

      if (!res.ok) {
        const body = await res.text().catch(() => '')
        throw new Error(body || `HTTP ${res.status}`)
      }
      if (!res.body) throw new Error('No response body received.')

      const aiMsgId = ++idCounter.current
      setMessages((prev) => [
        ...prev,
        { id: aiMsgId, role: 'assistant', content: '', senderName: 'BRAHMO AI' },
      ])
      setLoading(false)
      setStreamingMsgId(aiMsgId)

      const reader = res.body.getReader()
      const decoder = new TextDecoder()

      try {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          const chunk = decoder.decode(value, { stream: true })
          if (chunk) {
            setMessages((prev) =>
              prev.map((m) => (m.id === aiMsgId ? { ...m, content: m.content + chunk } : m))
            )
          }
        }
        const tail = decoder.decode()
        if (tail) {
          setMessages((prev) =>
            prev.map((m) => (m.id === aiMsgId ? { ...m, content: m.content + tail } : m))
          )
        }
      } finally {
        reader.releaseLock()
      }

      setStreamingMsgId(null)
      // Badge the button if the panel is closed when the response finishes
      if (!isOpenRef.current) setUnread((n) => n + 1)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Chat request failed.')
      setStreamingMsgId(null)
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send(input)
    }
  }

  const fillSuggestion = (s: string) => {
    setInput(s)
    inputRef.current?.focus()
  }

  return (
    <>
      {/* ── Floating panel ── */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-40 w-96 max-w-[calc(100vw-3rem)] flex flex-col bg-gray-900 border border-gray-700/80 rounded-2xl shadow-2xl shadow-black/60 overflow-hidden">

          {/* Header */}
          <div className="px-5 py-3.5 border-b border-gray-800 flex items-center justify-between flex-shrink-0 bg-gray-900">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm font-semibold text-gray-200">AI Assistant</h2>
                <span className="px-2 py-0.5 bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 rounded text-xs font-mono">
                  llama-3.3-70b-versatile
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">Powered by composed context</p>
            </div>
            <div className="flex items-center gap-3">
              {messages.length > 0 && !isBusy && (
                <button
                  onClick={() => { setMessages([]); setError('') }}
                  className="text-xs text-gray-600 hover:text-gray-400 transition-colors"
                >
                  Clear
                </button>
              )}
              <button
                onClick={toggleOpen}
                className="w-7 h-7 flex items-center justify-center text-gray-500 hover:text-gray-200 hover:bg-gray-800 rounded-lg transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="h-72 overflow-y-auto p-4 space-y-4 bg-gray-950/40">
            {messages.length === 0 && !loading && (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-600 text-xs text-center leading-relaxed">
                  {disabled
                    ? 'Compose context first, then ask the AI.'
                    : 'Ask the AI assistant about this patient.'}
                </p>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col gap-1 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <span className="text-xs text-gray-500 px-1 font-medium">{msg.senderName}</span>
                <div
                  className={`max-w-[85%] px-3.5 py-2 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap break-words ${
                    msg.role === 'user'
                      ? 'bg-indigo-600 text-white rounded-tr-sm'
                      : 'bg-gray-800 text-gray-100 border border-gray-700/80 rounded-tl-sm'
                  }`}
                >
                  {msg.content}
                  {streamingMsgId === msg.id && (
                    <span className="inline-block w-[2px] h-[1em] bg-gray-300 animate-pulse ml-0.5 align-[-0.1em] rounded-full" />
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex flex-col gap-1 items-start">
                <span className="text-xs text-gray-500 px-1 font-medium">BRAHMO AI</span>
                <div className="bg-gray-800 border border-gray-700/80 px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0ms]" />
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:150ms]" />
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:300ms]" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input area */}
          <div className="px-4 py-3 border-t border-gray-800 space-y-2.5 flex-shrink-0 bg-gray-900">
            {/* Note */}
            <div className="flex items-start gap-2 px-2.5 py-2 bg-amber-500/10 border border-amber-500/25 rounded-lg">
              <svg className="w-3 h-3 text-amber-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-xs text-amber-300/70 leading-relaxed">
                Chat uses the composed context above. Select doctor + patient and compose context first.
              </p>
            </div>

            {/* Suggestion chips */}
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => fillSuggestion(s)}
                  disabled={disabled || isBusy}
                  className="px-2.5 py-1 bg-gray-800 hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed text-gray-300 text-xs rounded-full border border-gray-700 hover:border-gray-600 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>

            {error && (
              <p className="text-xs text-red-400 flex items-center gap-1.5">
                <svg className="w-3 h-3 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                {error}
              </p>
            )}

            {/* Input row */}
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder={disabled ? 'Compose context first…' : 'Ask about this patient…'}
                disabled={disabled || isBusy}
                className="flex-1 bg-gray-800 border border-gray-700 text-gray-100 placeholder-gray-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              />
              <button
                onClick={() => send(input)}
                disabled={disabled || isBusy || !input.trim()}
                className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-800 disabled:text-gray-600 disabled:cursor-not-allowed text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 flex-shrink-0"
              >
                {isBusy ? (
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                )}
                Send
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Floating toggle button ── */}
      <button
        onClick={toggleOpen}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full shadow-lg shadow-indigo-600/40 flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95"
        aria-label={isOpen ? 'Close chat' : 'Open AI chat'}
      >
        {isOpen ? (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
          </svg>
        ) : (
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
        )}

        {/* Unread badge */}
        {!isOpen && unread > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[1.25rem] h-5 px-1 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
    </>
  )
}
