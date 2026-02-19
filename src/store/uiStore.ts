import { create } from 'zustand'

interface UIState {
  isAIChatOpen: boolean
  isNewSessionModalOpen: boolean
  isExportModalOpen: boolean
  isAPIKeyModalOpen: boolean
  sidebarCollapsed: boolean
  darkMode: boolean

  toggleAIChat: () => void
  setAIChatOpen: (open: boolean) => void
  openNewSession: () => void
  closeNewSession: () => void
  openExport: () => void
  closeExport: () => void
  openAPIKeyModal: () => void
  closeAPIKeyModal: () => void
  toggleSidebar: () => void
  toggleDarkMode: () => void
  setDarkMode: (dark: boolean) => void
}

export const useUIStore = create<UIState>((set) => ({
  isAIChatOpen: true,
  isNewSessionModalOpen: false,
  isExportModalOpen: false,
  isAPIKeyModalOpen: false,
  sidebarCollapsed: false,
  darkMode: window.matchMedia('(prefers-color-scheme: dark)').matches,

  toggleAIChat: () => set(s => ({ isAIChatOpen: !s.isAIChatOpen })),
  setAIChatOpen: (open) => set({ isAIChatOpen: open }),
  openNewSession: () => set({ isNewSessionModalOpen: true }),
  closeNewSession: () => set({ isNewSessionModalOpen: false }),
  openExport: () => set({ isExportModalOpen: true }),
  closeExport: () => set({ isExportModalOpen: false }),
  openAPIKeyModal: () => set({ isAPIKeyModalOpen: true }),
  closeAPIKeyModal: () => set({ isAPIKeyModalOpen: false }),
  toggleSidebar: () => set(s => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  toggleDarkMode: () => set(s => {
    const dark = !s.darkMode
    if (dark) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
    return { darkMode: dark }
  }),
  setDarkMode: (dark) => {
    if (dark) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
    set({ darkMode: dark })
  },
}))
