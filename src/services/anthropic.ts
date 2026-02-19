import type { AIMessage, PhaseId, Session } from '../types/session'
import { buildSystemPrompt, buildBriefGenerationPrompt } from '../constants/prompts'
import { nanoid } from '../utils/id'

const ANTHROPIC_API_URL = '/api/chat'
const MODEL = 'claude-opus-4-5'

interface StreamCallbacks {
  onToken: (token: string) => void
  onComplete: (fullText: string) => void
  onError: (error: string) => void
}

function buildMessages(messages: AIMessage[], newUserMessage: string) {
  // Use last 10 messages for context window efficiency
  const recentMessages = messages.slice(-10)
  const formatted = recentMessages.map(m => ({
    role: m.role,
    content: m.content,
  }))
  formatted.push({ role: 'user', content: newUserMessage })
  return formatted
}

export async function sendMessage(
  session: Session,
  phaseId: PhaseId,
  userMessage: string,
  existingMessages: AIMessage[],
  callbacks: StreamCallbacks
): Promise<void> {
  const systemPrompt = buildSystemPrompt(session, phaseId)
  const messages = buildMessages(existingMessages, userMessage)

  try {
    const response = await fetch(ANTHROPIC_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1024,
        system: systemPrompt,
        messages,
        stream: true,
      }),
    })

    if (!response.ok) {
      const errorBody = await response.text()
      let errorMessage = `API error ${response.status}`
      try {
        const parsed = JSON.parse(errorBody)
        errorMessage = parsed.error?.message ?? errorMessage
      } catch {
        // ignore parse error
      }
      callbacks.onError(errorMessage)
      return
    }

    const reader = response.body?.getReader()
    if (!reader) {
      callbacks.onError('No response body')
      return
    }

    const decoder = new TextDecoder()
    let fullText = ''
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue
        const data = line.slice(6).trim()
        if (data === '[DONE]') continue
        if (!data) continue

        try {
          const event = JSON.parse(data)
          if (event.type === 'content_block_delta' && event.delta?.type === 'text_delta') {
            const token = event.delta.text
            fullText += token
            callbacks.onToken(token)
          }
        } catch {
          // ignore malformed SSE lines
        }
      }
    }

    callbacks.onComplete(fullText)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    callbacks.onError(message)
  }
}

export async function generateBriefWithAI(
  session: Session,
  callbacks: StreamCallbacks
): Promise<void> {
  const userPrompt = buildBriefGenerationPrompt(session)

  try {
    const response = await fetch(ANTHROPIC_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 2048,
        messages: [{ role: 'user', content: userPrompt }],
        stream: true,
      }),
    })

    if (!response.ok) {
      const errorBody = await response.text()
      let errorMessage = `API error ${response.status}`
      try {
        const parsed = JSON.parse(errorBody)
        errorMessage = parsed.error?.message ?? errorMessage
      } catch {
        // ignore
      }
      callbacks.onError(errorMessage)
      return
    }

    const reader = response.body?.getReader()
    if (!reader) {
      callbacks.onError('No response body')
      return
    }

    const decoder = new TextDecoder()
    let fullText = ''
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue
        const data = line.slice(6).trim()
        if (data === '[DONE]' || !data) continue

        try {
          const event = JSON.parse(data)
          if (event.type === 'content_block_delta' && event.delta?.type === 'text_delta') {
            const token = event.delta.text
            fullText += token
            callbacks.onToken(token)
          }
        } catch {
          // ignore
        }
      }
    }

    callbacks.onComplete(fullText)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    callbacks.onError(message)
  }
}

export function createAIMessage(role: 'user' | 'assistant', content: string, phaseId: PhaseId): AIMessage {
  return {
    id: nanoid(),
    role,
    content,
    timestamp: new Date().toISOString(),
    phaseId,
  }
}
