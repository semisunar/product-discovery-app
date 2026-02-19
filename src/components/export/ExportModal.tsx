import { useState, useEffect } from 'react'
import { X, Copy, Download, Sparkles, Check, Loader } from 'lucide-react'
import type { Session } from '../../types/session'
import { useUIStore } from '../../store/uiStore'
import { useSessionStore } from '../../store/sessionStore'
import { generateTemplateBrief, copyToClipboard, downloadMarkdown } from '../../services/export'
import { generateBriefWithAI } from '../../services/anthropic'
import { getApiKey } from '../../services/storage'
import { marked } from 'marked'

interface Props {
  session: Session
}

export function ExportModal({ session }: Props) {
  const { closeExport } = useUIStore()
  const { saveExportedBrief } = useSessionStore()
  const [brief, setBrief] = useState<string>('')
  const [isGeneratingAI, setIsGeneratingAI] = useState(false)
  const [aiStreamContent, setAIStreamContent] = useState('')
  const [copied, setCopied] = useState(false)
  const [tab, setTab] = useState<'preview' | 'raw'>('preview')
  const hasApiKey = !!getApiKey()

  // Generate template brief on mount
  useEffect(() => {
    const template = generateTemplateBrief(session)
    setBrief(session.exportedBrief ?? template)
  }, [])

  async function handleAIEnhance() {
    setIsGeneratingAI(true)
    setAIStreamContent('')
    let fullText = ''

    await generateBriefWithAI(session, {
      onToken: (token) => {
        fullText += token
        setAIStreamContent(fullText)
      },
      onComplete: (text) => {
        setBrief(text)
        saveExportedBrief(session.id, text)
        setIsGeneratingAI(false)
        setAIStreamContent('')
      },
      onError: (err) => {
        console.error('Brief generation error:', err)
        setIsGeneratingAI(false)
        setAIStreamContent('')
      },
    })
  }

  async function handleCopy() {
    const success = await copyToClipboard(brief)
    if (success) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  function handleDownload() {
    const filename = session.title.toLowerCase().replace(/\s+/g, '-') + '-discovery-brief'
    downloadMarkdown(brief, filename)
  }

  const displayContent = isGeneratingAI ? aiStreamContent : brief
  const htmlContent = displayContent ? marked.parse(displayContent) as string : ''

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={closeExport} />
      <div className="relative card w-full max-w-3xl h-[80vh] flex flex-col z-10">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800 shrink-0">
          <div>
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
              Discovery Brief
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              {session.title}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {hasApiKey && (
              <button
                onClick={handleAIEnhance}
                disabled={isGeneratingAI}
                className="btn-secondary text-xs gap-1.5"
              >
                {isGeneratingAI ? (
                  <Loader size={13} className="animate-spin" />
                ) : (
                  <Sparkles size={13} className="text-brand-500" />
                )}
                {isGeneratingAI ? 'Generating...' : 'AI enhance'}
              </button>
            )}
            <button onClick={handleCopy} className="btn-secondary text-xs gap-1.5">
              {copied ? <Check size={13} className="text-green-500" /> : <Copy size={13} />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
            <button onClick={handleDownload} className="btn-secondary text-xs gap-1.5">
              <Download size={13} />
              Download .md
            </button>
            <button onClick={closeExport} className="btn-ghost p-1.5 ml-1">
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Tab bar */}
        <div className="flex border-b border-gray-100 dark:border-gray-800 shrink-0 px-6">
          {(['preview', 'raw'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3 py-2 text-xs font-medium border-b-2 transition-colors capitalize ${
                tab === t
                  ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {tab === 'preview' ? (
            <div
              className="prose prose-sm dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: htmlContent + (isGeneratingAI ? '<span class="streaming-cursor"></span>' : '') }}
            />
          ) : (
            <pre className="text-xs font-mono text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
              {displayContent}
              {isGeneratingAI && <span className="streaming-cursor" />}
            </pre>
          )}
        </div>
      </div>
    </div>
  )
}
