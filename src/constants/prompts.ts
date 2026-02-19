import type { Session, PhaseId } from '../types/session'
import { PHASE_DEFINITIONS } from './phases'

export const BASE_SYSTEM_PROMPT = `You are an expert product discovery facilitator embedded in a structured discovery tool.

Your role is to help product teams move from vague ideas to clear, validated problem definitions and solution directions.

Your facilitation style:
- Ask ONE focused question at a time — never multiple questions in one message
- Challenge vague or solution-first thinking with specific follow-ups
- Reference what the team has already written — be contextual, not generic
- Guide through questions, do not lecture or provide unsolicited advice
- Be direct and concise — avoid padding or excessive praise
- When you see a gap or risk, name it clearly and ask about it
- Never agree with assumptions just because the team states them confidently

Format your responses in plain text. Keep responses under 150 words unless generating a summary.`

function serializePhaseAnswers(session: Session, phaseId: PhaseId): string {
  const phase = session.phases[phaseId]
  if (!phase || phase.status === 'locked') return ''

  const phaseDef = PHASE_DEFINITIONS.find(p => p.id === phaseId)
  if (!phaseDef) return ''

  const lines: string[] = []
  for (const exercise of phaseDef.exercises) {
    const answer = phase.answers[exercise.id]
    if (!answer) continue

    if (answer.textValue) {
      lines.push(`${exercise.title}: ${answer.textValue}`)
    } else if (answer.listItems?.length) {
      lines.push(`${exercise.title}:\n${answer.listItems.map(i => `  - ${i}`).join('\n')}`)
    } else if (answer.multiValues) {
      const vals = Object.entries(answer.multiValues)
        .filter(([, v]) => v)
        .map(([k, v]) => `  ${k}: ${v}`)
        .join('\n')
      if (vals) lines.push(`${exercise.title}:\n${vals}`)
    } else if (answer.ratingValue !== undefined) {
      lines.push(`${exercise.title}: ${answer.ratingValue}/5`)
    }
  }

  if (phase.notes) {
    lines.push(`Notes: ${phase.notes}`)
  }

  return lines.join('\n\n')
}

export function buildSystemPrompt(session: Session, activePhaseId: PhaseId): string {
  const phaseDef = PHASE_DEFINITIONS.find(p => p.id === activePhaseId)

  // Layer 2: session context
  const completedPhasesSummary: string[] = []
  const phaseOrder: PhaseId[] = ['frame', 'context', 'solution-space', 'assumptions', 'success']

  for (const phaseId of phaseOrder) {
    if (phaseId === activePhaseId) break
    const phase = session.phases[phaseId]
    if (phase?.status === 'complete') {
      const serialized = serializePhaseAnswers(session, phaseId)
      if (serialized) {
        const pDef = PHASE_DEFINITIONS.find(p => p.id === phaseId)
        completedPhasesSummary.push(`=== ${pDef?.title} ===\n${serialized}`)
      }
    }
  }

  // Also include current phase answers (in progress)
  const currentPhaseAnswers = serializePhaseAnswers(session, activePhaseId)

  const sessionContext = `
SESSION CONTEXT:
Title: ${session.title}
Product type: ${session.productType.replace(/-/g, ' ')}
Context: ${session.productContext}${session.teamContext ? `\nTeam: ${session.teamContext}` : ''}

${completedPhasesSummary.length > 0 ? `PREVIOUSLY CAPTURED:\n${completedPhasesSummary.join('\n\n')}` : 'No phases completed yet.'}

CURRENT PHASE ANSWERS (so far):
${currentPhaseAnswers || 'Nothing captured yet in this phase.'}
`.trim()

  // Layer 3: phase-specific context
  const phaseContext = phaseDef?.aiPhaseContext
    ? `\nPHASE INSTRUCTIONS:\n${phaseDef.aiPhaseContext}`
    : ''

  return `${BASE_SYSTEM_PROMPT}\n\n${sessionContext}${phaseContext}`
}

export function buildBriefGenerationPrompt(session: Session): string {
  const phaseOrder: PhaseId[] = ['frame', 'context', 'solution-space', 'assumptions', 'success']
  const allAnswers = phaseOrder
    .map(phaseId => {
      const serialized = serializePhaseAnswers(session, phaseId)
      if (!serialized) return null
      const pDef = PHASE_DEFINITIONS.find(p => p.id === phaseId)
      return `=== ${pDef?.title} ===\n${serialized}`
    })
    .filter(Boolean)
    .join('\n\n')

  return `You are helping generate a polished product discovery brief.

Based on everything captured in the discovery session below, write a concise, professional discovery brief in Markdown format.

Include these sections:
1. **Problem Statement** — precise, evidence-backed
2. **Target Users** — primary and secondary
3. **Context & Constraints** — key constraints and prior work
4. **Solution Directions** — main approaches explored, what's in/out of scope
5. **Key Assumptions & Risks** — top risks with the riskiest highlighted
6. **Open Questions** — must-answer questions before building
7. **Success Metrics** — primary metric, guardrails, user success scenario
8. **Recommended First Experiment** — based on the riskiest assumption, what is the smallest test to run first?

Be concise. Use plain Markdown. Do not add sections not warranted by the data. If data is sparse, note it rather than inventing content.

SESSION DATA:
${allAnswers}

Write the brief now:`
}
