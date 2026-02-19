import { useState, useRef, useCallback } from 'react'
import { Plus, X } from 'lucide-react'
import type { ExerciseDefinition, ExerciseAnswer } from '../../types/session'

interface Props {
  exercise: ExerciseDefinition
  answer?: ExerciseAnswer
  onChange: (answer: ExerciseAnswer) => void
  disabled?: boolean
}

export function ListBuilderExercise({ exercise, answer, onChange, disabled }: Props) {
  const initialItems = answer?.listItems ?? exercise.seedItems ?? []
  const [items, setItems] = useState<string[]>(initialItems)
  const [draft, setDraft] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const commit = useCallback(
    (newItems: string[]) => {
      onChange({
        exerciseId: exercise.id,
        listItems: newItems,
        lastUpdated: new Date().toISOString(),
      })
    },
    [exercise.id, onChange]
  )

  function addItem() {
    const trimmed = draft.trim()
    if (!trimmed) return
    const newItems = [...items, trimmed]
    setItems(newItems)
    setDraft('')
    commit(newItems)
    inputRef.current?.focus()
  }

  function removeItem(index: number) {
    const newItems = items.filter((_, i) => i !== index)
    setItems(newItems)
    commit(newItems)
  }

  function updateItem(index: number, value: string) {
    const newItems = items.map((item, i) => (i === index ? value : item))
    setItems(newItems)
    commit(newItems)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      addItem()
    }
  }

  return (
    <div className="space-y-2">
      {items.map((item, index) => (
        <div key={index} className="flex items-start gap-2 group">
          <div className="w-1 h-1 rounded-full bg-gray-400 dark:bg-gray-500 mt-3 shrink-0" />
          <input
            className="input flex-1 py-1.5"
            value={item}
            onChange={e => updateItem(index, e.target.value)}
            disabled={disabled}
          />
          <button
            onClick={() => removeItem(index)}
            className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-red-400 transition-opacity mt-0.5"
            disabled={disabled}
          >
            <X size={14} />
          </button>
        </div>
      ))}

      <div className="flex gap-2">
        <div className="w-1 shrink-0" />
        <input
          ref={inputRef}
          className="input flex-1 py-1.5"
          placeholder="Add item and press Enter..."
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
        />
        <button
          onClick={addItem}
          disabled={!draft.trim() || disabled}
          className="btn-secondary px-3 py-1.5"
        >
          <Plus size={14} />
        </button>
      </div>
    </div>
  )
}
