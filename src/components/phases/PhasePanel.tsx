import { useState, useCallback } from 'react'
import { ChevronLeft, ChevronRight, CheckCircle, FileText } from 'lucide-react'
import type { Session } from '../../types/session'
import { PHASE_DEFINITIONS } from '../../constants/phases'
import { usePhase } from '../../hooks/usePhase'
import { useUIStore } from '../../store/uiStore'
import { ExerciseBlock } from '../exercises/ExerciseBlock'
import { FreeformNotes } from '../notes/FreeformNotes'
import { BriefPhase } from './BriefPhase'
import { clsx } from 'clsx'

interface Props {
  session: Session
  onAIMessage: (message: string) => void
}

export function PhasePanel({ session, onAIMessage }: Props) {
  const { openExport } = useUIStore()
  const {
    currentPhaseId,
    currentPhaseIndex,
    currentPhaseDef,
    canGoBack,
    goBack,
    markComplete,
    navigateTo,
    currentPhaseProgress,
  } = usePhase(session)

  const [completing, setCompleting] = useState(false)
  const phaseData = session.phases[currentPhaseId]
  const isComplete = phaseData?.status === 'complete'
  const isBrief = currentPhaseId === 'brief'
  const progress = currentPhaseProgress()

  async function handleComplete() {
    if (completing) return
    setCompleting(true)
    markComplete()
    setCompleting(false)
  }

  const handleAskAI = useCallback(
    (prompt: string) => {
      onAIMessage(prompt)
    },
    [onAIMessage]
  )

  if (!currentPhaseDef) return null

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Phase header */}
      <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shrink-0">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              {currentPhaseDef.title}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              {currentPhaseDef.subtitle}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {isBrief && (
              <button onClick={openExport} className="btn-primary gap-2">
                <FileText size={14} />
                Export brief
              </button>
            )}
            {!isBrief && !isComplete && (
              <button
                onClick={handleComplete}
                disabled={progress < 100 || completing}
                className={clsx(
                  'btn-primary gap-2 transition-all',
                  progress < 100 && 'opacity-60'
                )}
                title={progress < 100 ? 'Complete required exercises first' : 'Mark phase complete'}
              >
                <CheckCircle size={14} />
                Complete phase
              </button>
            )}
            {!isBrief && isComplete && (
              <div className="flex items-center gap-1.5 text-sm text-green-600 dark:text-green-400 font-medium">
                <CheckCircle size={16} />
                Phase complete
              </div>
            )}
          </div>
        </div>

        {/* Progress bar (only for active phases with required exercises) */}
        {!isBrief && !isComplete && currentPhaseDef.exercises.some(e => e.required) && (
          <div className="mt-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-gray-400 dark:text-gray-500">Required exercises</span>
              <span className="text-xs text-gray-500 dark:text-gray-400">{progress}%</span>
            </div>
            <div className="h-1 rounded-full bg-gray-100 dark:bg-gray-800">
              <div
                className="h-1 rounded-full bg-brand-500 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Phase content */}
      <div className="flex-1 overflow-y-auto">
        {isBrief ? (
          <BriefPhase session={session} />
        ) : (
          <div className="p-6 space-y-4 max-w-2xl mx-auto">
            {isComplete && (
              <div className="flex items-center gap-3 p-3 rounded-lg bg-green-50 dark:bg-green-950/30 border border-green-100 dark:border-green-900">
                <CheckCircle size={16} className="text-green-500 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-green-700 dark:text-green-400">
                    Phase completed
                  </p>
                  {phaseData?.aiSummary && (
                    <p className="text-xs text-green-600 dark:text-green-500 mt-0.5">
                      {phaseData.aiSummary}
                    </p>
                  )}
                </div>
              </div>
            )}

            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              {currentPhaseDef.description}
            </p>

            {currentPhaseDef.exercises.map(exercise => (
              <ExerciseBlock
                key={exercise.id}
                exercise={exercise}
                session={session}
                phaseId={currentPhaseId}
                onAskAI={handleAskAI}
                disabled={isComplete}
              />
            ))}

            {!isBrief && (
              <FreeformNotes session={session} phaseId={currentPhaseId} />
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-800">
              <button
                onClick={goBack}
                disabled={!canGoBack}
                className="btn-ghost gap-2 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <span className="text-xs text-gray-400 dark:text-gray-500">
                Phase {currentPhaseIndex + 1} of {PHASE_DEFINITIONS.length}
              </span>

              {isComplete ? (
                <button
                  onClick={() => {
                    const nextIndex = currentPhaseIndex + 1
                    if (nextIndex < PHASE_DEFINITIONS.length) {
                      navigateTo(PHASE_DEFINITIONS[nextIndex].id)
                    }
                  }}
                  className="btn-ghost gap-2 text-brand-600 dark:text-brand-400"
                >
                  Next phase
                  <ChevronRight size={16} />
                </button>
              ) : (
                <button
                  onClick={handleComplete}
                  disabled={progress < 100}
                  className="btn-ghost gap-2 text-brand-600 dark:text-brand-400 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  Complete & continue
                  <ChevronRight size={16} />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
