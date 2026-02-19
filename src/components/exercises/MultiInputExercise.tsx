import { useRef, useCallback } from 'react'
import type { ExerciseDefinition, ExerciseAnswer } from '../../types/session'

interface Props {
  exercise: ExerciseDefinition
  answer?: ExerciseAnswer
  onChange: (answer: ExerciseAnswer) => void
  disabled?: boolean
}

export function MultiInputExercise({ exercise, answer, onChange, disabled }: Props) {
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({})
  const currentValues = useRef<Record<string, string>>(answer?.multiValues ?? {})

  const handleChange = useCallback(
    (key: string, value: string) => {
      currentValues.current = { ...currentValues.current, [key]: value }
      if (timers.current[key]) clearTimeout(timers.current[key])
      timers.current[key] = setTimeout(() => {
        onChange({
          exerciseId: exercise.id,
          multiValues: { ...currentValues.current },
          lastUpdated: new Date().toISOString(),
        })
      }, 300)
    },
    [exercise.id, onChange]
  )

  const fields = exercise.fields ?? []

  return (
    <div className="space-y-3">
      {fields.map(field => (
        <div key={field.key}>
          <label className="label">{field.label}</label>
          <textarea
            className="textarea"
            rows={2}
            placeholder={field.placeholder}
            defaultValue={answer?.multiValues?.[field.key] ?? ''}
            onChange={e => handleChange(field.key, e.target.value)}
            disabled={disabled}
          />
        </div>
      ))}
    </div>
  )
}
