import { useState } from 'react'
import type { ExerciseDefinition, ExerciseAnswer } from '../../types/session'
import { clsx } from 'clsx'

interface Props {
  exercise: ExerciseDefinition
  answer?: ExerciseAnswer
  onChange: (answer: ExerciseAnswer) => void
  disabled?: boolean
}

const RATING_LABELS: Record<string, string[]> = {
  'problem-confidence': [
    'Guessing',
    'Some signals',
    'Moderate evidence',
    'Strong evidence',
    'Validated thoroughly',
  ],
  'appetite': [
    'Tiny bet (< 1 week)',
    'Small (1-2 weeks)',
    'Medium (1 month)',
    'Large (1 quarter)',
    'Major initiative',
  ],
}

const DEFAULT_LABELS = ['1', '2', '3', '4', '5']

export function RatingExercise({ exercise, answer, onChange, disabled }: Props) {
  const [selected, setSelected] = useState<number>(answer?.ratingValue ?? 0)
  const labels = RATING_LABELS[exercise.id] ?? DEFAULT_LABELS

  function handleSelect(value: number) {
    if (disabled) return
    setSelected(value)
    onChange({
      exerciseId: exercise.id,
      ratingValue: value,
      lastUpdated: new Date().toISOString(),
    })
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        {labels.map((label, index) => {
          const value = index + 1
          const isSelected = selected === value
          return (
            <button
              key={value}
              onClick={() => handleSelect(value)}
              disabled={disabled}
              className={clsx(
                'flex-1 py-3 rounded-lg border text-xs font-medium transition-colors text-center',
                isSelected
                  ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-brand-300'
                  : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600'
              )}
            >
              <div className="text-lg font-semibold mb-0.5">{value}</div>
              <div className="hidden sm:block text-xs leading-tight">{label}</div>
            </button>
          )
        })}
      </div>
      {selected > 0 && (
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Selected: <span className="font-medium">{selected}/5 — {labels[selected - 1]}</span>
        </p>
      )}
    </div>
  )
}
