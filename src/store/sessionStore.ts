import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { get, set, del } from 'idb-keyval'
import type {
  Session,
  PhaseData,
  PhaseId,
  ExerciseAnswer,
  AIMessage,
  CreateSessionParams,
} from '../types/session'
import { PHASE_IDS } from '../constants/phases'
import { nanoid } from '../utils/id'

function createEmptyPhaseData(phaseId: PhaseId, index: number): PhaseData {
  return {
    phaseId,
    status: index === 0 ? 'active' : 'locked',
    answers: {},
    notes: '',
    messages: [],
    startedAt: index === 0 ? new Date().toISOString() : undefined,
  }
}

function createEmptySession(params: CreateSessionParams): Session {
  const now = new Date().toISOString()
  const phases = {} as Record<PhaseId, PhaseData>
  PHASE_IDS.forEach((id, index) => {
    phases[id] = createEmptyPhaseData(id, index)
  })

  return {
    id: nanoid(),
    title: params.title,
    productType: params.productType,
    productContext: params.productContext,
    teamContext: params.teamContext,
    currentPhaseId: 'frame',
    phases,
    createdAt: now,
    updatedAt: now,
    status: 'active',
  }
}

// IndexedDB storage adapter for Zustand persist
const idbStorage = {
  getItem: async (name: string): Promise<string | null> => {
    const value = await get<string>(name)
    return value ?? null
  },
  setItem: async (name: string, value: string): Promise<void> => {
    await set(name, value)
  },
  removeItem: async (name: string): Promise<void> => {
    await del(name)
  },
}

interface SessionState {
  sessions: Session[]
  activeSessionId: string | null
  _hasHydrated: boolean

  // Derived
  activeSession: () => Session | null

  // Session lifecycle
  createSession: (params: CreateSessionParams) => string
  setActiveSession: (id: string | null) => void
  archiveSession: (id: string) => void
  deleteSession: (id: string) => void
  setHasHydrated: (value: boolean) => void

  // Phase actions
  setActivePhase: (sessionId: string, phaseId: PhaseId) => void
  completePhase: (sessionId: string, phaseId: PhaseId) => void
  setPhaseAISummary: (sessionId: string, phaseId: PhaseId, summary: string) => void

  // Exercise actions
  updateAnswer: (sessionId: string, phaseId: PhaseId, answer: ExerciseAnswer) => void
  updateNotes: (sessionId: string, phaseId: PhaseId, notes: string) => void

  // AI message actions
  addMessage: (sessionId: string, phaseId: PhaseId, message: AIMessage) => void
  updateLastMessage: (sessionId: string, phaseId: PhaseId, content: string) => void

  // Export
  saveExportedBrief: (sessionId: string, brief: string) => void
}

function updateSession(sessions: Session[], id: string, updater: (s: Session) => Session): Session[] {
  return sessions.map(s => (s.id === id ? updater({ ...s, updatedAt: new Date().toISOString() }) : s))
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      sessions: [],
      activeSessionId: null,
      _hasHydrated: false,

      activeSession: () => {
        const { sessions, activeSessionId } = get()
        return sessions.find(s => s.id === activeSessionId) ?? null
      },

      setHasHydrated: (value) => set({ _hasHydrated: value }),

      createSession: (params) => {
        const session = createEmptySession(params)
        set(state => ({
          sessions: [session, ...state.sessions],
          activeSessionId: session.id,
        }))
        return session.id
      },

      setActiveSession: (id) => set({ activeSessionId: id }),

      archiveSession: (id) => {
        set(state => ({
          sessions: updateSession(state.sessions, id, s => ({
            ...s,
            status: 'archived',
            archivedAt: new Date().toISOString(),
          })),
          activeSessionId: state.activeSessionId === id ? null : state.activeSessionId,
        }))
      },

      deleteSession: (id) => {
        set(state => ({
          sessions: state.sessions.filter(s => s.id !== id),
          activeSessionId: state.activeSessionId === id ? null : state.activeSessionId,
        }))
      },

      setActivePhase: (sessionId, phaseId) => {
        set(state => ({
          sessions: updateSession(state.sessions, sessionId, s => ({
            ...s,
            currentPhaseId: phaseId,
          })),
        }))
      },

      completePhase: (sessionId, phaseId) => {
        const phaseIndex = PHASE_IDS.indexOf(phaseId)
        const nextPhaseId = PHASE_IDS[phaseIndex + 1] ?? null

        set(state => ({
          sessions: updateSession(state.sessions, sessionId, s => {
            const updatedPhases = { ...s.phases }
            updatedPhases[phaseId] = {
              ...updatedPhases[phaseId],
              status: 'complete',
              completedAt: new Date().toISOString(),
            }
            if (nextPhaseId) {
              updatedPhases[nextPhaseId] = {
                ...updatedPhases[nextPhaseId],
                status: 'active',
                startedAt: new Date().toISOString(),
              }
            }
            return {
              ...s,
              phases: updatedPhases,
              currentPhaseId: nextPhaseId ?? phaseId,
            }
          }),
        }))
      },

      setPhaseAISummary: (sessionId, phaseId, summary) => {
        set(state => ({
          sessions: updateSession(state.sessions, sessionId, s => ({
            ...s,
            phases: {
              ...s.phases,
              [phaseId]: { ...s.phases[phaseId], aiSummary: summary },
            },
          })),
        }))
      },

      updateAnswer: (sessionId, phaseId, answer) => {
        set(state => ({
          sessions: updateSession(state.sessions, sessionId, s => ({
            ...s,
            phases: {
              ...s.phases,
              [phaseId]: {
                ...s.phases[phaseId],
                answers: {
                  ...s.phases[phaseId].answers,
                  [answer.exerciseId]: answer,
                },
              },
            },
          })),
        }))
      },

      updateNotes: (sessionId, phaseId, notes) => {
        set(state => ({
          sessions: updateSession(state.sessions, sessionId, s => ({
            ...s,
            phases: {
              ...s.phases,
              [phaseId]: { ...s.phases[phaseId], notes },
            },
          })),
        }))
      },

      addMessage: (sessionId, phaseId, message) => {
        set(state => ({
          sessions: updateSession(state.sessions, sessionId, s => ({
            ...s,
            phases: {
              ...s.phases,
              [phaseId]: {
                ...s.phases[phaseId],
                messages: [...s.phases[phaseId].messages, message],
              },
            },
          })),
        }))
      },

      updateLastMessage: (sessionId, phaseId, content) => {
        set(state => ({
          sessions: updateSession(state.sessions, sessionId, s => {
            const messages = [...s.phases[phaseId].messages]
            if (messages.length === 0) return s
            messages[messages.length - 1] = { ...messages[messages.length - 1], content }
            return {
              ...s,
              phases: {
                ...s.phases,
                [phaseId]: { ...s.phases[phaseId], messages },
              },
            }
          }),
        }))
      },

      saveExportedBrief: (sessionId, brief) => {
        set(state => ({
          sessions: updateSession(state.sessions, sessionId, s => ({
            ...s,
            exportedBrief: brief,
          })),
        }))
      },
    }),
    {
      name: 'pd-sessions',
      storage: createJSONStorage(() => idbStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      },
    }
  )
)
