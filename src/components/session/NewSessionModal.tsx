import { useState } from 'react'
import { X } from 'lucide-react'
import type { ProductType, CreateSessionParams } from '../../types/session'
import { useSessionStore } from '../../store/sessionStore'
import { useUIStore } from '../../store/uiStore'
import { clsx } from 'clsx'

const PRODUCT_TYPES: { value: ProductType; label: string; description: string }[] = [
  { value: 'new-product', label: 'New product', description: 'Building something from scratch' },
  { value: 'new-feature', label: 'New feature', description: 'Adding to an existing product' },
  { value: 'improvement', label: 'Improvement', description: 'Enhancing something that exists' },
  { value: 'exploration', label: 'Exploration', description: 'Open-ended research or spike' },
]

export function NewSessionModal() {
  const { createSession } = useSessionStore()
  const { closeNewSession } = useUIStore()

  const [title, setTitle] = useState('')
  const [productType, setProductType] = useState<ProductType>('new-feature')
  const [productContext, setProductContext] = useState('')
  const [teamContext, setTeamContext] = useState('')

  const isValid = title.trim().length > 0 && productContext.trim().length > 0

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!isValid) return

    const params: CreateSessionParams = {
      title: title.trim(),
      productType,
      productContext: productContext.trim(),
      teamContext: teamContext.trim() || undefined,
    }
    createSession(params)
    closeNewSession()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={closeNewSession} />
      <div className="relative card w-full max-w-lg p-6 z-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Start discovery session
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              Name it, set the context, and begin.
            </p>
          </div>
          <button onClick={closeNewSession} className="btn-ghost p-1.5">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Title */}
          <div>
            <label className="label">Session name *</label>
            <input
              className="input"
              placeholder="e.g., Onboarding redesign, Mobile notifications, Team billing"
              value={title}
              onChange={e => setTitle(e.target.value)}
              autoFocus
            />
          </div>

          {/* Product type */}
          <div>
            <label className="label">What kind of work is this?</label>
            <div className="grid grid-cols-2 gap-2">
              {PRODUCT_TYPES.map(pt => (
                <button
                  key={pt.value}
                  type="button"
                  onClick={() => setProductType(pt.value)}
                  className={clsx(
                    'text-left px-3 py-2.5 rounded-lg border text-sm transition-colors',
                    productType === pt.value
                      ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-brand-300'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 text-gray-700 dark:text-gray-300'
                  )}
                >
                  <div className="font-medium">{pt.label}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{pt.description}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Product context */}
          <div>
            <label className="label">What are you working on? *</label>
            <textarea
              className="textarea"
              rows={3}
              placeholder="Briefly describe what this session is about. What's the product, who are the users, what's the rough problem space? This helps the AI give you better questions."
              value={productContext}
              onChange={e => setProductContext(e.target.value)}
            />
          </div>

          {/* Team context */}
          <div>
            <label className="label">Who's in the room? <span className="font-normal text-gray-400">(optional)</span></label>
            <input
              className="input"
              placeholder="e.g., PM, design lead, 2 engineers — B2B SaaS, 50-person company"
              value={teamContext}
              onChange={e => setTeamContext(e.target.value)}
            />
          </div>

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={closeNewSession} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" disabled={!isValid} className="btn-primary flex-1">
              Start session
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
