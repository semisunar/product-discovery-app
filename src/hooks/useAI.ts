import { useState, useCallback, useRef } from 'react'
import type { PhaseId, Session } from '../types/session'
import { useSessionStore } from '../store/sessionStore'
import { sendMessage, createAIMessage } from '../services/anthropic'

interface UseAIReturn {
  isStreaming: boolean
  streamingContent: string
  error: string | null
  send: (session: Session, phaseId: PhaseId, userMessage: string) => Promise<void>
  clearError: () => void
}

export function useAI(): UseAIReturn {
  const [isStreaming, setIsStreaming] = useState(false)
  const [streamingContent, setStreamingContent] = useState('')
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef(false)

  const { addMessage, updateLastMessage } = useSessionStore()

  const send = useCallback(
    async (session: Session, phaseId: PhaseId, userMessage: string) => {
      if (isStreaming) return
      setError(null)
      abortRef.current = false

      const userMsg = createAIMessage('user', userMessage, phaseId)
      addMessage(session.id, phaseId, userMsg)

      // Add placeholder assistant message
      const assistantMsg = createAIMessage('assistant', '', phaseId)
      addMessage(session.id, phaseId, assistantMsg)

      setIsStreaming(true)
      setStreamingContent('')

      const existingMessages = session.phases[phaseId]?.messages ?? []

      await sendMessage(
        session,
        phaseId,
        userMessage,
        existingMessages,
        {
          onToken: (token) => {
            if (abortRef.current) return
            setStreamingContent(prev => prev + token)
            updateLastMessage(session.id, phaseId, '')
          },
          onComplete: (fullText) => {
            updateLastMessage(session.id, phaseId, fullText)
            setIsStreaming(false)
            setStreamingContent('')
          },
          onError: (err) => {
            setError(err)
            updateLastMessage(session.id, phaseId, `_Error: ${err}_`)
            setIsStreaming(false)
            setStreamingContent('')
          },
        }
      )
    },
    [isStreaming, addMessage, updateLastMessage]
  )

  const clearError = useCallback(() => setError(null), [])

  return { isStreaming, streamingContent, error, send, clearError }
}
