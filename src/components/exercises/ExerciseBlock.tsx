import { MessageSquare } from 'lucide-react'
import type { ExerciseDefinition, ExerciseAnswer, PhaseId, Session } from '../../types/session'
import { TextExercise } from './TextExercise'
import { MultiInputExercise } from './MultiInputExercise'
import { ListBuilderExercise } from './ListBuilderExercise'
import { RatingExercise } from './RatingExercise'
import { useSessionStore } from '../../store/sessionStore'
import { clsx } from 'clsx'

interface Props {
  exercise: ExerciseDefinition
  session: Session
  phaseId: PhaseId
  onAskAI?: (prompt: string) => void
  disabled?: boolean
}

export function ExerciseBlock({ exercise, session, phaseId, onAskAI, disabled }: Props) {
  const { updateAnswer } = useSessionStore()
  const answer = session.phases[phaseId]?.answers[exercise.id]

  function handleChange(newAnswer: ExerciseAnswer) {
    updateAnswer(session.id, phaseId, newAnswer)
  }

  function handleAskAI() {
    if (!onAskAI) return
    const answerText = getAnswerSummary(answer)
    const prompt = answerText
      ? `I just answered "${exercise.title}": ${answerText}. What follow-up question should I consider?`
      : `I haven't answered "${exercise.title}" yet. Can you help me think through it?`
    onAskAI(prompt)
  }

  return (
    <div className="card p-5 space-y-3 phase-enter">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              {exercise.title}
            </h3>
            {exercise.required && (
              <span className="text-xs text-brand-500 font-medium">required</span>
            )}
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
            {exercise.description}
          </p>
        </div>
        {onAskAI && (
          <button
            onClick={handleAskAI}
            className={clsx(
              'btn-ghost shrink-0 text-xs gap-1.5 py-1 px-2',
              'text-brand-600 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-950/30'
            )}
            title="Ask AI about this exercise"
          >
            <MessageSquare size={13} />
            <span className="hidden md:inline">Ask AI</span>
          </button>
        )}
      </div>

      <div>
        {exercise.type === 'text' && (
          <TextExercise exercise={exercise} answer={answer} onChange={handleChange} disabled={disabled} />
        )}
        {exercise.type === 'multi-input' && (
          <MultiInputExercise exercise={exercise} answer={answer} onChange={handleChange} disabled={disabled} />
        )}
        {exercise.type === 'list-builder' && (
          <ListBuilderExercise exercise={exercise} answer={answer} onChange={handleChange} disabled={disabled} />
        )}
        {exercise.type === 'rating' && (
          <RatingExercise exercise={exercise} answer={answer} onChange={handleChange} disabled={disabled} />
        )}
      </div>
    </div>
  )
}

function getAnswerSummary(answer?: ExerciseAnswer): string {
  if (!answer) return ''
  if (answer.textValue) return answer.textValue.slice(0, 200)
  if (answer.listItems?.length) return answer.listItems.join(', ').slice(0, 200)
  if (answer.multiValues) return Object.values(answer.multiValues).filter(Boolean).join(', ').slice(0, 200)
  if (answer.ratingValue) return `${answer.ratingValue}/5`
  return ''
}
