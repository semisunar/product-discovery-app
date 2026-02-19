import type { Session } from '../../types/session'
import { PHASE_DEFINITIONS } from '../../constants/phases'
import { clsx } from 'clsx'

interface Props {
  session: Session
  isActive: boolean
  onClick: () => void
}

const PRODUCT_TYPE_LABELS: Record<string, string> = {
  'new-product': 'New product',
  'new-feature': 'New feature',
  'improvement': 'Improvement',
  'exploration': 'Exploration',
}

export function SessionCard({ session, isActive, onClick }: Props) {
  const completedCount = Object.values(session.phases).filter(
    p => p.status === 'complete'
  ).length
  const totalPhases = PHASE_DEFINITIONS.length
  const currentPhaseDef = PHASE_DEFINITIONS.find(p => p.id === session.currentPhaseId)
  const date = new Date(session.updatedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })

  return (
    <button
      onClick={onClick}
      className={clsx(
        'w-full text-left px-3 py-2.5 rounded-lg transition-colors group',
        isActive
          ? 'bg-brand-50 dark:bg-brand-950/40'
          : 'hover:bg-gray-100 dark:hover:bg-gray-800/60'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span
          className={clsx(
            'text-sm font-medium leading-snug truncate',
            isActive
              ? 'text-brand-700 dark:text-brand-300'
              : 'text-gray-800 dark:text-gray-200'
          )}
        >
          {session.title}
        </span>
        <span className="text-xs text-gray-400 dark:text-gray-500 shrink-0 mt-0.5">{date}</span>
      </div>
      <div className="flex items-center gap-2 mt-1">
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {PRODUCT_TYPE_LABELS[session.productType]}
        </span>
        <span className="text-gray-300 dark:text-gray-600">·</span>
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {session.status === 'archived'
            ? 'Archived'
            : `${currentPhaseDef?.title ?? 'Phase 1'}`}
        </span>
      </div>
      {/* Progress dots */}
      <div className="flex gap-1 mt-2">
        {PHASE_DEFINITIONS.map((phase, i) => {
          const phaseData = session.phases[phase.id]
          const isComplete = phaseData?.status === 'complete'
          const isCurrent = phase.id === session.currentPhaseId
          return (
            <div
              key={phase.id}
              className={clsx(
                'h-1 rounded-full transition-all',
                i < completedCount ? 'flex-1' : 'w-1',
                isComplete
                  ? 'bg-green-400 dark:bg-green-500'
                  : isCurrent
                  ? 'bg-brand-400 dark:bg-brand-500'
                  : 'bg-gray-200 dark:bg-gray-700'
              )}
            />
          )
        })}
        <div className="text-xs text-gray-400 dark:text-gray-500 ml-1">
          {completedCount}/{totalPhases}
        </div>
      </div>
    </button>
  )
}
