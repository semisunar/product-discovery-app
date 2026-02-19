import { useState, useEffect, useCallback } from 'react'
import { MessageSquare } from 'lucide-react'
import { useSessionStore } from './store/sessionStore'
import { useUIStore } from './store/uiStore'
import { Sidebar } from './components/layout/Sidebar'
import { PhaseNav } from './components/phases/PhaseNav'
import { PhasePanel } from './components/phases/PhasePanel'
import { AIChatPanel } from './components/ai/AIChatPanel'
import { NewSessionModal } from './components/session/NewSessionModal'
import { ExportModal } from './components/export/ExportModal'
import type { PhaseId } from './types/session'
import { PHASE_IDS } from './constants/phases'
import { clsx } from 'clsx'

function App() {
  const { activeSession, _hasHydrated } = useSessionStore()
  const {
    isAIChatOpen,
    toggleAIChat,
    isNewSessionModalOpen,
    isExportModalOpen,
    darkMode,
  } = useUIStore()

  const [pendingAIMessage, setPendingAIMessage] = useState<string | undefined>()

  const session = activeSession()

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  const handleNavigate = useCallback(
    (phaseId: PhaseId) => {
      if (!session) return
      useSessionStore.getState().setActivePhase(session.id, phaseId)
    },
    [session]
  )

  const handleAIMessage = useCallback((message: string) => {
    setPendingAIMessage(message)
    if (!isAIChatOpen) {
      useUIStore.getState().setAIChatOpen(true)
    }
  }, [isAIChatOpen])

  const handlePendingConsumed = useCallback(() => {
    setPendingAIMessage(undefined)
  }, [])

  if (!_hasHydrated) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50 dark:bg-gray-950">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-brand-600 animate-pulse" />
          <p className="text-sm text-gray-400">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        {session ? (
          <>
            <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shrink-0">
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                  {session.title}
                </h2>
                <p className="text-xs text-gray-400 dark:text-gray-500 capitalize">
                  {session.productType.replace('-', ' ')}
                </p>
              </div>
              <button
                onClick={toggleAIChat}
                className={clsx(
                  'btn-ghost gap-1.5 text-xs shrink-0',
                  isAIChatOpen && 'bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400'
                )}
              >
                <MessageSquare size={14} />
                AI
              </button>
            </div>

            <PhaseNav
              currentPhaseId={session.currentPhaseId}
              phaseStatuses={
                Object.fromEntries(
                  PHASE_IDS.map(id => [id, session.phases[id]?.status ?? 'locked'])
                ) as Record<PhaseId, 'locked' | 'active' | 'complete'>
              }
              onNavigate={handleNavigate}
            />

            <div className="flex-1 flex min-h-0">
              <div className="flex-1 min-w-0">
                <PhasePanel session={session} onAIMessage={handleAIMessage} />
              </div>

              {isAIChatOpen && (
                <div className="w-[380px] shrink-0">
                  <AIChatPanel
                    session={session}
                    phaseId={session.currentPhaseId}
                    pendingMessage={pendingAIMessage}
                    onPendingConsumed={handlePendingConsumed}
                  />
                </div>
              )}
            </div>
          </>
        ) : (
          <EmptyState />
        )}
      </div>

      {isNewSessionModalOpen && <NewSessionModal />}
      {isExportModalOpen && session && <ExportModal session={session} />}
    </div>
  )
}

function EmptyState() {
  const { openNewSession } = useUIStore()

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
      <div className="w-16 h-16 rounded-2xl bg-brand-50 dark:bg-brand-950/40 flex items-center justify-center mb-4">
        <span className="text-3xl">🔍</span>
      </div>
      <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
        Product Discovery
      </h2>
      <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm leading-relaxed mb-6">
        A structured AI-assisted framework for exploring new products and features.
        Frame the problem, surface assumptions, and align your team before writing a line of code.
      </p>
      <div className="flex flex-col items-center gap-3">
        <button onClick={openNewSession} className="btn-primary gap-2">
          Start a discovery session
        </button>
        <div className="flex items-center gap-4 text-xs text-gray-400 dark:text-gray-500 mt-2">
          <span>✓ 6 guided phases</span>
          <span>✓ AI facilitator</span>
          <span>✓ Auto-saved locally</span>
        </div>
      </div>
    </div>
  )
}

export default App
