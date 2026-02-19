import { useRef, useCallback } from 'react'
import { StickyNote } from 'lucide-react'
import type { PhaseId, Session } from '../../types/session'
import { useSessionStore } from '../../store/sessionStore'

interface Props {
  session: Session
  phaseId: PhaseId
}

export function FreeformNotes({ session, phaseId }: Props) {
  const { updateNotes } = useSessionStore()
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const notes = session.phases[phaseId]?.notes ?? ''

  const handleChange = useCallback(
    (value: string) => {
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => {
        updateNotes(session.id, phaseId, value)
      }, 400)
    },
    [session.id, phaseId, updateNotes]
  )

  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-3">
        <StickyNote size={14} className="text-gray-400" />
        <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">
          Raw notes
        </h3>
        <span className="text-xs text-gray-400 dark:text-gray-500">
          — anything that doesn't fit the exercises above
        </span>
      </div>
      <textarea
        className="textarea"
        rows={5}
        placeholder="Parking lot, tangents, open questions, quotes from teammates, links, anything..."
        defaultValue={notes}
        onChange={e => handleChange(e.target.value)}
      />
    </div>
  )
}
