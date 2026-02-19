import { Plus, Archive, ChevronLeft, ChevronRight, Moon, Sun } from 'lucide-react'
import { useSessionStore } from '../../store/sessionStore'
import { useUIStore } from '../../store/uiStore'
import { SessionCard } from '../session/SessionCard'
import { clsx } from 'clsx'

export function Sidebar() {
  const { sessions, activeSessionId, setActiveSession } = useSessionStore()
  const { openNewSession, toggleSidebar, sidebarCollapsed, toggleDarkMode, darkMode } = useUIStore()

  const activeSessions = sessions.filter(s => s.status === 'active')
  const archivedSessions = sessions.filter(s => s.status === 'archived')

  if (sidebarCollapsed) {
    return (
      <aside className="flex flex-col items-center py-4 px-2 gap-3 border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 w-12 shrink-0">
        <button onClick={toggleSidebar} className="btn-ghost p-1.5 w-8 h-8 flex items-center justify-center">
          <ChevronRight size={16} />
        </button>
        <button onClick={openNewSession} className="btn-ghost p-1.5 w-8 h-8 flex items-center justify-center text-brand-600">
          <Plus size={16} />
        </button>
      </aside>
    )
  }

  return (
    <aside className="flex flex-col border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 w-60 shrink-0">
      {/* Header */}
      <div className="flex items-center justify-between px-3 pt-4 pb-2">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-brand-600 flex items-center justify-center">
            <span className="text-white text-xs font-bold">D</span>
          </div>
          <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">Discovery</span>
        </div>
        <button onClick={toggleSidebar} className="btn-ghost p-1 text-gray-400">
          <ChevronLeft size={16} />
        </button>
      </div>

      {/* New session button */}
      <div className="px-3 py-2">
        <button
          onClick={openNewSession}
          className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950/30 rounded-lg hover:bg-brand-100 dark:hover:bg-brand-950/50 transition-colors"
        >
          <Plus size={15} />
          New session
        </button>
      </div>

      {/* Session list */}
      <div className="flex-1 overflow-y-auto px-2 pb-2">
        {activeSessions.length === 0 && archivedSessions.length === 0 && (
          <div className="px-3 py-8 text-center">
            <p className="text-sm text-gray-400 dark:text-gray-500">No sessions yet.</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Start one above.</p>
          </div>
        )}

        {activeSessions.length > 0 && (
          <div>
            <div className="px-3 pt-3 pb-1">
              <span className="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                Active
              </span>
            </div>
            {activeSessions.map(session => (
              <SessionCard
                key={session.id}
                session={session}
                isActive={session.id === activeSessionId}
                onClick={() => setActiveSession(session.id)}
              />
            ))}
          </div>
        )}

        {archivedSessions.length > 0 && (
          <div>
            <div className="px-3 pt-3 pb-1 flex items-center gap-1.5">
              <Archive size={11} className="text-gray-400" />
              <span className="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                Archived
              </span>
            </div>
            {archivedSessions.map(session => (
              <SessionCard
                key={session.id}
                session={session}
                isActive={session.id === activeSessionId}
                onClick={() => setActiveSession(session.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className={clsx('px-3 py-3 border-t border-gray-100 dark:border-gray-800 flex items-center gap-1')}>
        <button onClick={toggleDarkMode} className="btn-ghost p-1.5 text-gray-400">
          {darkMode ? <Sun size={15} /> : <Moon size={15} />}
        </button>
      </div>
    </aside>
  )
}
