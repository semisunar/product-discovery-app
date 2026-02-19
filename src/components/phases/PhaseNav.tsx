import {
  Target, Map, Lightbulb, AlertTriangle, BarChart2, FileText, Check,
} from 'lucide-react'
import type { PhaseId } from '../../types/session'
import { PHASE_DEFINITIONS } from '../../constants/phases'
import { clsx } from 'clsx'

const ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  Target, Map, Lightbulb, AlertTriangle, BarChart2, FileText,
}

interface Props {
  currentPhaseId: PhaseId
  phaseStatuses: Record<PhaseId, 'locked' | 'active' | 'complete'>
  onNavigate: (phaseId: PhaseId) => void
}

export function PhaseNav({ currentPhaseId, phaseStatuses, onNavigate }: Props) {
  return (
    <nav className="flex items-center gap-1 px-6 py-3 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-x-auto">
      {PHASE_DEFINITIONS.map((phase, index) => {
        const status = phaseStatuses[phase.id] ?? 'locked'
        const isCurrent = phase.id === currentPhaseId
        const isComplete = status === 'complete'
        const isLocked = status === 'locked'
        const Icon = ICONS[phase.icon] ?? Target

        return (
          <div key={phase.id} className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => !isLocked && onNavigate(phase.id)}
              disabled={isLocked}
              className={clsx(
                'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                isCurrent
                  ? 'bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-brand-300'
                  : isComplete
                  ? 'text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-950/30'
                  : isLocked
                  ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              )}
            >
              <span className="relative flex items-center">
                {isComplete ? (
                  <Check size={14} className="text-green-500 dark:text-green-400" />
                ) : (
                  <Icon
                    size={14}
                    className={clsx(
                      isCurrent ? 'text-brand-600 dark:text-brand-400' : ''
                    )}
                  />
                )}
                {isCurrent && (
                  <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse" />
                )}
              </span>
              <span className="hidden sm:inline">{phase.title}</span>
              <span className="sm:hidden">{index + 1}</span>
            </button>

            {index < PHASE_DEFINITIONS.length - 1 && (
              <div
                className={clsx(
                  'w-4 h-px',
                  isComplete ? 'bg-green-300 dark:bg-green-700' : 'bg-gray-200 dark:bg-gray-700'
                )}
              />
            )}
          </div>
        )
      })}
    </nav>
  )
}
