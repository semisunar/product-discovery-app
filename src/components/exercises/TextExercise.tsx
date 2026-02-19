import { useRef, useCallback } from 'react'
import type { ExerciseDefinition, ExerciseAnswer } from '../../types/session'

interface Props {
  exercise: ExerciseDefinition
  answer?: ExerciseAnswer
  onChange: (answer: ExerciseAnswer) => void
  disabled?: boolean
}

export function TextExercise({ exercise, answer, onChange, disabled }: Props) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleChange = useCallback(
    (value: string) => {
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => {
        onChange({
          exerciseId: exercise.id,
          textValue: value,
          lastUpdated: new Date().toISOString(),
        })
      }, 300)
    },
    [exercise.id, onChange]
  )

  return (
    <textarea
      className="textarea"
      rows={4}
      placeholder={exercise.placeholder ?? 'Write your answer here...'}
      defaultValue={answer?.textValue ?? ''}
      onChange={e => handleChange(e.target.value)}
      disabled={disabled}
    />
  )
}
