import { useCallback } from 'react'
import type { PhaseId, Session } from '../types/session'
import { PHASE_IDS, PHASE_DEFINITIONS } from '../constants/phases'
import { useSessionStore } from '../store/sessionStore'

export function usePhase(session: Session | null) {
  const { setActivePhase, completePhase } = useSessionStore()

  const currentPhaseId = session?.currentPhaseId ?? 'frame'
  const currentPhaseIndex = PHASE_IDS.indexOf(currentPhaseId)
  const currentPhaseDef = PHASE_DEFINITIONS.find(p => p.id === currentPhaseId)

  const canGoBack = currentPhaseIndex > 0
  const canGoForward = session
    ? session.phases[currentPhaseId]?.status === 'complete' &&
      currentPhaseIndex < PHASE_IDS.length - 1
    : false

  const goBack = useCallback(() => {
    if (!session || !canGoBack) return
    const prevPhaseId = PHASE_IDS[currentPhaseIndex - 1]
    setActivePhase(session.id, prevPhaseId)
  }, [session, canGoBack, currentPhaseIndex, setActivePhase])

  const goForward = useCallback(() => {
    if (!session || !canGoForward) return
    const nextPhaseId = PHASE_IDS[currentPhaseIndex + 1]
    setActivePhase(session.id, nextPhaseId)
  }, [session, canGoForward, currentPhaseIndex, setActivePhase])

  const navigateTo = useCallback(
    (phaseId: PhaseId) => {
      if (!session) return
      const targetPhase = session.phases[phaseId]
      if (targetPhase?.status === 'locked') return
      setActivePhase(session.id, phaseId)
    },
    [session, setActivePhase]
  )

  const markComplete = useCallback(() => {
    if (!session) return
    completePhase(session.id, currentPhaseId)
  }, [session, currentPhaseId, completePhase])

  const isPhaseComplete = (phaseId: PhaseId) =>
    session?.phases[phaseId]?.status === 'complete'

  const isPhaseActive = (phaseId: PhaseId) =>
    session?.phases[phaseId]?.status === 'active'

  const isPhaseAccessible = (phaseId: PhaseId) => {
    if (!session) return false
    const status = session.phases[phaseId]?.status
    return status === 'active' || status === 'complete'
  }

  const currentPhaseProgress = useCallback(() => {
    if (!session || !currentPhaseDef) return 0
    const exercises = currentPhaseDef.exercises.filter(e => e.required)
    if (exercises.length === 0) return 100
    const answered = exercises.filter(e => {
      const answer = session.phases[currentPhaseId]?.answers[e.id]
      if (!answer) return false
      if (answer.textValue) return answer.textValue.trim().length > 0
      if (answer.listItems) return answer.listItems.length > 0
      if (answer.multiValues) return Object.values(answer.multiValues).some(v => v.trim())
      return false
    })
    return Math.round((answered.length / exercises.length) * 100)
  }, [session, currentPhaseDef, currentPhaseId])

  return {
    currentPhaseId,
    currentPhaseIndex,
    currentPhaseDef,
    canGoBack,
    canGoForward,
    goBack,
    goForward,
    navigateTo,
    markComplete,
    isPhaseComplete,
    isPhaseActive,
    isPhaseAccessible,
    currentPhaseProgress,
  }
}
