import type { Session } from '../types/session'
import { PHASE_DEFINITIONS } from '../constants/phases'

function getAnswer(session: Session, phaseId: string, exerciseId: string): string {
  const phase = session.phases[phaseId as keyof typeof session.phases]
  if (!phase) return '_Not answered_'
  const answer = phase.answers[exerciseId]
  if (!answer) return '_Not answered_'
  if (answer.textValue) return answer.textValue
  if (answer.listItems && answer.listItems.length > 0) {
    return answer.listItems.map(item => `- ${item}`).join('\n')
  }
  if (answer.multiValues) {
    return Object.entries(answer.multiValues)
      .filter(([, v]) => v)
      .map(([k, v]) => `**${k}**: ${v}`)
      .join('\n')
  }
  if (answer.ratingValue !== undefined) return `${answer.ratingValue}/5`
  return '_Not answered_'
}

export function generateBriefMarkdown(session: Session): string {
  const date = new Date(session.createdAt).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  })

  const framePhase = session.phases['frame']
  const contextPhase = session.phases['context']
  const solutionPhase = session.phases['solution-space']
  const assumptionsPhase = session.phases['assumptions']
  const successPhase = session.phases['success']

  const sections: string[] = []

  sections.push(`# Discovery Brief: ${session.title}`)
  sections.push(`**Date:** ${date}  \n**Product type:** ${session.productType.replace('-', ' ')}`)
  if (session.productContext) {
    sections.push(`**Context:** ${session.productContext}`)
  }

  sections.push('---')

  // Phase 1 - Frame
  sections.push('## Problem Statement')
  sections.push(getAnswer(session, 'frame', 'problem-statement'))

  sections.push('### Target Users')
  sections.push(getAnswer(session, 'frame', 'who-has-problem'))

  const evidence = framePhase?.answers['problem-evidence']
  if (evidence?.listItems?.length) {
    sections.push('### Evidence')
    sections.push(evidence.listItems.map(i => `- ${i}`).join('\n'))
  }

  sections.push('### Why Now')
  sections.push(getAnswer(session, 'frame', 'why-now'))

  // Phase 2 - Context
  sections.push('---')
  sections.push('## Context & Constraints')
  sections.push(getAnswer(session, 'context', 'existing-context'))

  const stakeholders = contextPhase?.answers['stakeholders']
  if (stakeholders?.listItems?.length) {
    sections.push('### Key Stakeholders')
    sections.push(stakeholders.listItems.map(i => `- ${i}`).join('\n'))
  }

  const constraints = contextPhase?.answers['constraints']
  if (constraints?.listItems?.length) {
    sections.push('### Known Constraints')
    sections.push(constraints.listItems.map(i => `- ${i}`).join('\n'))
  }

  // Phase 3 - Solution Space
  sections.push('---')
  sections.push('## Solution Space')

  const hmw = solutionPhase?.answers['how-might-we']
  if (hmw?.listItems?.length) {
    sections.push('### How Might We...')
    sections.push(hmw.listItems.map(i => `- ${i}`).join('\n'))
  }

  sections.push(getAnswer(session, 'solution-space', 'in-out-scope'))

  // Phase 4 - Assumptions
  sections.push('---')
  sections.push('## Key Assumptions & Risks')

  const riskiest = assumptionsPhase?.answers['riskiest-assumptions']
  if (riskiest?.listItems?.length) {
    sections.push('### Riskiest Assumptions')
    sections.push(riskiest.listItems.map(i => `- ⚠️ ${i}`).join('\n'))
  }

  const openQs = assumptionsPhase?.answers['open-questions']
  if (openQs?.listItems?.length) {
    sections.push('### Open Questions')
    sections.push(openQs.listItems.map(i => `- ❓ ${i}`).join('\n'))
  }

  // Phase 5 - Success
  sections.push('---')
  sections.push('## Success Metrics')
  sections.push('### Primary Outcome Metric')
  sections.push(getAnswer(session, 'success', 'primary-metric'))

  const guardrails = successPhase?.answers['counter-metrics']
  if (guardrails?.listItems?.length) {
    sections.push('### Guardrails (must not worsen)')
    sections.push(guardrails.listItems.map(i => `- ${i}`).join('\n'))
  }

  sections.push('### User Success Scenario')
  sections.push(getAnswer(session, 'success', 'user-success'))

  sections.push('### Minimum Viable Success')
  sections.push(getAnswer(session, 'success', 'mvs'))

  sections.push('---')
  sections.push('## Notes')

  PHASE_DEFINITIONS.slice(0, 5).forEach(phase => {
    const phaseData = session.phases[phase.id]
    if (phaseData?.notes) {
      sections.push(`### ${phase.title} Notes`)
      sections.push(phaseData.notes)
    }
  })

  sections.push('---')
  sections.push(`_Generated with Product Discovery App on ${date}_`)

  return sections.join('\n\n')
}
