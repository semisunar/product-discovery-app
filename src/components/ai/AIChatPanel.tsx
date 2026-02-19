import { useState, useRef, useEffect, useCallback } from 'react'
import { Send, X, Sparkles, Key } from 'lucide-react'
import type { Session, PhaseId } from '../../types/session'
import { PHASE_DEFINITIONS } from '../../constants/phases'
import { useAI } from '../../hooks/useAI'
import { useUIStore } from '../../store/uiStore'
import { getApiKey } from '../../services/storage'
import { AIMessage } from './AIMessage'
import { clsx } from 'clsx'

interface Props {
  session: Session
  phaseId: PhaseId
  pendingMessage?: string
  onPendingConsumed?: () => void
}

const QUICK_ACTIONS = [
  'What am I missing in this phase?',
  'Challenge my assumptions here.',
  'Summarize what we\'ve captured.',
  'What should we explore next?',
]

export function AIChatPanel({ session, phaseId, pendingMessage, onPendingConsumed }: Props) {
  const { setAIChatOpen } = useUIStore()
  const { isStreaming, streamingContent, error, send, clearError } = useAI()
  const [input, setInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const userScrolledUp = useRef(false)
  const messagesContainerRef = useRef<HTMLDivElement>(null)

  const phaseDef = PHASE_DEFINITIONS.find(p => p.id === phaseId)
  const messages = session.phases[phaseId]?.messages ?? []
  const hasApiKey = !!getApiKey()

  // Auto-scroll to bottom on new messages unless user scrolled up
  useEffect(() => {
    if (!userScrolledUp.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages.length, streamingContent])

  // Consume pending message (auto-triggered from exercise)
  useEffect(() => {
    if (pendingMessage && !isStreaming) {
      send(session, phaseId, pendingMessage)
      onPendingConsumed?.()
    }
  }, [pendingMessage]) // eslint-disable-line react-hooks/exhaustive-deps

  function handleScroll() {
    const el = messagesContainerRef.current
    if (!el) return
    const isAtBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 60
    userScrolledUp.current = !isAtBottom
  }

  const handleSend = useCallback(async () => {
    const trimmed = input.trim()
    if (!trimmed || isStreaming) return
    setInput('')
    userScrolledUp.current = false
    await send(session, phaseId, trimmed)
  }, [input, isStreaming, send, session, phaseId])

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  // Find if last message is the streaming one
  const lastMessage = messages[messages.length - 1]
  const isLastStreaming = isStreaming && lastMessage?.role === 'assistant'

  return (
    <div className="flex flex-col h-full border-l border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800 shrink-0">
        <div className="flex items-center gap-2">
          <Sparkles size={14} className="text-brand-500" />
          <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
            AI Facilitator
          </span>
          <span className="text-xs text-gray-400 dark:text-gray-500">
            · {phaseDef?.title}
          </span>
        </div>
        <button onClick={() => setAIChatOpen(false)} className="btn-ghost p-1 text-gray-400">
          <X size={16} />
        </button>
      </div>

      {/* No API key state */}
      {!hasApiKey && (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
            <Key size={18} className="text-gray-400" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">No API key</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Add your Anthropic API key to use the AI facilitator.
            </p>
          </div>
          <button
            onClick={() => useUIStore.getState().openAPIKeyModal()}
            className="btn-primary text-xs"
          >
            Add API key
          </button>
        </div>
      )}

      {/* Messages */}
      {hasApiKey && (
        <>
          <div
            ref={messagesContainerRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto p-4 space-y-4"
          >
            {messages.length === 0 && !isStreaming && (
              <div className="text-center py-8">
                <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950/40 flex items-center justify-center mx-auto mb-3">
                  <Sparkles size={18} className="text-brand-500" />
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                  AI facilitator ready
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 max-w-[200px] mx-auto">
                  Answer exercises or ask a question to get started.
                </p>
                <div className="mt-4 space-y-1.5">
                  {QUICK_ACTIONS.map(action => (
                    <button
                      key={action}
                      onClick={() => send(session, phaseId, action)}
                      className="w-full text-left text-xs px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-brand-300 dark:hover:border-brand-700 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
                    >
                      {action}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message, i) => {
              const isThisStreaming = isLastStreaming && i === messages.length - 1
              return (
                <AIMessage
                  key={message.id}
                  message={message}
                  isStreaming={isThisStreaming}
                  streamingContent={isThisStreaming ? streamingContent : undefined}
                />
              )
            })}

            {error && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900">
                <p className="text-xs text-red-600 dark:text-red-400 flex-1">{error}</p>
                <button onClick={clearError} className="text-red-400 hover:text-red-600">
                  <X size={12} />
                </button>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick actions when there are messages */}
          {messages.length > 0 && (
            <div className="px-3 py-2 flex gap-1.5 overflow-x-auto border-t border-gray-100 dark:border-gray-800 shrink-0">
              {QUICK_ACTIONS.map(action => (
                <button
                  key={action}
                  onClick={() => { setInput(action); }}
                  disabled={isStreaming}
                  className="shrink-0 text-xs px-2.5 py-1 rounded-full border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-brand-300 dark:hover:border-brand-700 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap"
                >
                  {action}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="p-3 border-t border-gray-100 dark:border-gray-800 shrink-0">
            <div className={clsx(
              'flex gap-2 rounded-xl border p-2 transition-colors',
              'border-gray-200 dark:border-gray-700',
              'focus-within:border-brand-400 dark:focus-within:border-brand-600'
            )}>
              <textarea
                className="flex-1 text-sm bg-transparent resize-none focus:outline-none text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
                placeholder="Ask a question or share a thought..."
                rows={2}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isStreaming}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isStreaming}
                className="self-end btn-primary px-2.5 py-1.5"
              >
                <Send size={14} />
              </button>
            </div>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1.5 text-center">
              Enter to send · Shift+Enter for new line
            </p>
          </div>
        </>
      )}
    </div>
  )
}
