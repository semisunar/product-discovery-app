import { useState } from 'react'
import { FileText, Sparkles, Copy, Download, Check } from 'lucide-react'
import type { Session } from '../../types/session'
import { useSessionStore } from '../../store/sessionStore'
import { generateTemplateBrief, copyToClipboard, downloadMarkdown } from '../../services/export'
import { generateBriefWithAI } from '../../services/anthropic'
import { getApiKey } from '../../services/storage'
import { useUIStore } from '../../store/uiStore'
import { marked } from 'marked'

interface Props {
  session: Session
}

export function BriefPhase({ session }: Props) {
  const { saveExportedBrief } = useSessionStore()
  const { openExport } = useUIStore()
  const [brief, setBrief] = useState<string>(session.exportedBrief ?? '')
  const [isGenerating, setIsGenerating] = useState(false)
  const [streamContent, setStreamContent] = useState('')
  const [copied, setCopied] = useState(false)
  const hasApiKey = !!getApiKey()

  function handleGenerateTemplate() {
    const text = generateTemplateBrief(session)
    setBrief(text)
    saveExportedBrief(session.id, text)
  }

  async function handleGenerateAI() {
    setIsGenerating(true)
    setStreamContent('')
    let fullText = ''

    await generateBriefWithAI(session, {
      onToken: (token) => {
        fullText += token
        setStreamContent(fullText)
      },
      onComplete: (text) => {
        setBrief(text)
        saveExportedBrief(session.id, text)
        setIsGenerating(false)
        setStreamContent('')
      },
      onError: () => {
        setIsGenerating(false)
        setStreamContent('')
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

  const displayContent = isGenerating ? streamContent : brief
  const htmlContent = displayContent ? marked.parse(displayContent) as string : ''

  if (!brief && !isGenerating) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center gap-6">
        <div className="w-16 h-16 rounded-2xl bg-brand-50 dark:bg-brand-950/40 flex items-center justify-center">
          <FileText size={28} className="text-brand-500" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Generate your discovery brief
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 max-w-sm">
            Synthesize everything you've captured into a shareable document.
            Use the template or let AI write a polished version.
          </p>
        </div>
        <div className="flex flex-col gap-3 w-full max-w-xs">
          {hasApiKey && (
            <button onClick={handleGenerateAI} className="btn-primary gap-2 justify-center">
              <Sparkles size={15} />
              Generate with AI
            </button>
          )}
          <button onClick={handleGenerateTemplate} className="btn-secondary gap-2 justify-center">
            <FileText size={15} />
            Use template
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Actions */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shrink-0">
        <div className="flex gap-2">
          {hasApiKey && (
            <button
              onClick={handleGenerateAI}
              disabled={isGenerating}
              className="btn-secondary text-xs gap-1.5"
            >
              <Sparkles size={12} className="text-brand-500" />
              {isGenerating ? 'Generating...' : 'Regenerate with AI'}
            </button>
          )}
          <button onClick={handleGenerateTemplate} disabled={isGenerating} className="btn-secondary text-xs gap-1.5">
            <FileText size={12} />
            Regenerate template
          </button>
        </div>
        <div className="flex gap-2">
          <button onClick={handleCopy} className="btn-secondary text-xs gap-1.5">
            {copied ? <Check size={12} className="text-green-500" /> : <Copy size={12} />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
          <button onClick={handleDownload} className="btn-secondary text-xs gap-1.5">
            <Download size={12} />
            Download .md
          </button>
          <button onClick={openExport} className="btn-primary text-xs gap-1.5">
            Full view
          </button>
        </div>
      </div>

      {/* Brief content */}
      <div className="flex-1 overflow-y-auto p-6">
        <div
          className="prose prose-sm dark:prose-invert max-w-2xl mx-auto"
          dangerouslySetInnerHTML={{
            __html: htmlContent + (isGenerating ? '<span class="streaming-cursor"></span>' : ''),
          }}
        />
      </div>
    </div>
  )
}
