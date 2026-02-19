import { useState } from 'react'
import { X, ExternalLink, Key } from 'lucide-react'
import { setApiKey, getApiKey, clearApiKey } from '../../services/storage'
import { useUIStore } from '../../store/uiStore'

export function APIKeyModal() {
  const { closeAPIKeyModal } = useUIStore()
  const existing = getApiKey()
  const [key, setKey] = useState(existing ?? '')
  const [saved, setSaved] = useState(false)

  function handleSave() {
    const trimmed = key.trim()
    if (!trimmed) return
    setApiKey(trimmed)
    setSaved(true)
    setTimeout(closeAPIKeyModal, 800)
  }

  function handleClear() {
    clearApiKey()
    setKey('')
    setSaved(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={closeAPIKeyModal} />
      <div className="relative card w-full max-w-md p-6 z-10">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-100 dark:bg-brand-950/60 flex items-center justify-center">
              <Key size={16} className="text-brand-600 dark:text-brand-400" />
            </div>
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
              Anthropic API key
            </h2>
          </div>
          <button onClick={closeAPIKeyModal} className="btn-ghost p-1.5">
            <X size={18} />
          </button>
        </div>

        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">
          The AI facilitator uses Claude. Your key is stored locally in your browser and never sent to any server other than Anthropic.
        </p>

        <div className="mb-4">
          <label className="label">API key</label>
          <input
            type="password"
            className="input font-mono"
            placeholder="sk-ant-..."
            value={key}
            onChange={e => { setKey(e.target.value); setSaved(false) }}
            autoFocus
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <a
            href="https://console.anthropic.com/settings/keys"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost text-xs gap-1"
          >
            Get a key
            <ExternalLink size={12} />
          </a>
          <div className="flex gap-2">
            {existing && (
              <button onClick={handleClear} className="btn-secondary text-red-500 dark:text-red-400 border-red-200 dark:border-red-800">
                Remove
              </button>
            )}
            <button
              onClick={handleSave}
              disabled={!key.trim() || saved}
              className="btn-primary"
            >
              {saved ? 'Saved!' : 'Save key'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
