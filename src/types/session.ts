export type ProductType = 'new-product' | 'new-feature' | 'improvement' | 'exploration'

export type ExerciseType = 'text' | 'multi-input' | 'list-builder' | 'matrix' | 'rating'

export type PhaseId = 'frame' | 'context' | 'solution-space' | 'assumptions' | 'success' | 'brief'

export type MessageRole = 'user' | 'assistant'

export type PhaseStatus = 'locked' | 'active' | 'complete'

// --- Exercise definitions (static, from constants/phases.ts) ---

export interface ExerciseField {
  key: string
  label: string
  placeholder: string
}

export interface ExerciseDefinition {
  id: string
  title: string
  description: string
  type: ExerciseType
  placeholder?: string        // for text type
  fields?: ExerciseField[]   // for multi-input
  seedItems?: string[]        // for list-builder
  required: boolean
  aiAutoTrigger?: boolean     // triggers AI follow-up on completion
}

export interface PhaseDefinition {
  id: PhaseId
  title: string
  subtitle: string
  description: string
  icon: string               // Lucide icon name
  exercises: ExerciseDefinition[]
  aiPhaseContext: string     // injected into AI system prompt for this phase
}

// --- Session runtime data (stored in IndexedDB) ---

export interface ExerciseAnswer {
  exerciseId: string
  textValue?: string
  multiValues?: Record<string, string>
  listItems?: string[]
  ratingValue?: number
  lastUpdated: string
}

export interface AIMessage {
  id: string
  role: MessageRole
  content: string
  timestamp: string
  phaseId: PhaseId
}

export interface PhaseData {
  phaseId: PhaseId
  status: PhaseStatus
  answers: Record<string, ExerciseAnswer>
  notes: string
  messages: AIMessage[]
  startedAt?: string
  completedAt?: string
  aiSummary?: string
}

export interface Session {
  id: string
  title: string
  productType: ProductType
  productContext: string
  teamContext?: string
  currentPhaseId: PhaseId
  phases: Record<PhaseId, PhaseData>
  createdAt: string
  updatedAt: string
  archivedAt?: string
  status: 'active' | 'archived'
  exportedBrief?: string
}

export interface CreateSessionParams {
  title: string
  productType: ProductType
  productContext: string
  teamContext?: string
}
