import type { AIMessage as AIMessageType } from '../../types/session'
import { clsx } from 'clsx'

interface Props {
  message: AIMessageType
  isStreaming?: boolean
  streamingContent?: string
}


export function AIMessage({ message, isStreaming, streamingContent }: Props) {
  const isAssistant = message.role === 'assistant'
  const displayContent = isStreaming && isAssistant && streamingContent
    ? streamingContent
    : message.content

  if (!displayContent && !isStreaming) return null

  return (
    <div
      className={clsx(
        'flex gap-3',
        isAssistant ? 'items-start' : 'items-start flex-row-reverse'
      )}
    >
      {isAssistant && (
        <div className="shrink-0 w-6 h-6 rounded-full bg-brand-600 flex items-center justify-center mt-0.5">
          <span className="text-white text-xs font-bold">AI</span>
        </div>
      )}

      <div
        className={clsx(
          'max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed',
          isAssistant
            ? 'bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-gray-800 dark:text-gray-200'
            : 'bg-brand-600 text-white'
        )}
      >
        <p
          className={clsx(
            'whitespace-pre-wrap',
            isStreaming && isAssistant && !streamingContent && 'streaming-cursor'
          )}
        >
          {displayContent || (isStreaming ? '' : '')}
          {isStreaming && isAssistant && !displayContent && (
            <span className="streaming-cursor" />
          )}
        </p>
      </div>
    </div>
  )
}
