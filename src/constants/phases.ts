import type { PhaseDefinition } from '../types/session'

export const PHASE_DEFINITIONS: PhaseDefinition[] = [
  {
    id: 'frame',
    title: 'Frame the Problem',
    subtitle: 'Define what you are solving and for whom',
    description:
      'Create a precise, shared problem statement before thinking about solutions. This phase anchors everything that follows.',
    icon: 'Target',
    aiPhaseContext: `You are facilitating the "Frame the Problem" phase.
Your goal: Help the team write a precise, evidence-backed problem statement.
Focus on:
- Challenging any solution-first thinking ("we should build X" → redirect to the problem)
- Pushing for specificity about who has the problem and when it occurs
- Asking for evidence — user research, support tickets, data, observations
- Ensuring the problem is actually a problem (a gap or pain), not a feature request
- Asking "who does NOT have this problem?" to sharpen the user definition
Ask one focused question at a time. Be direct but curious, not lecturing.`,
    exercises: [
      {
        id: 'problem-statement',
        title: 'Problem Statement',
        description:
          'In 1-2 sentences, describe the problem you are solving. Focus on the pain or gap — avoid mentioning solutions.',
        type: 'text',
        placeholder:
          'Example: "Freelance designers lose hours each week reconciling client feedback from emails, Slack, and comments — leading to missed revisions and delayed projects."',
        required: true,
        aiAutoTrigger: true,
      },
      {
        id: 'who-has-problem',
        title: 'Who Has This Problem',
        description:
          'Define your users precisely. Who is the primary person experiencing this pain?',
        type: 'multi-input',
        fields: [
          {
            key: 'primary',
            label: 'Primary user',
            placeholder: 'Who experiences this most acutely?',
          },
          {
            key: 'secondary',
            label: 'Secondary users',
            placeholder: 'Who else is affected or involved?',
          },
          {
            key: 'not',
            label: 'Explicitly NOT our user',
            placeholder: 'Who are we not building for?',
          },
        ],
        required: true,
        aiAutoTrigger: false,
      },
      {
        id: 'problem-evidence',
        title: 'Evidence of the Problem',
        description:
          'List the signals that confirm this problem exists. Include user quotes, data points, support tickets, research findings.',
        type: 'list-builder',
        seedItems: [],
        required: false,
        aiAutoTrigger: false,
      },
      {
        id: 'why-now',
        title: 'Why Now?',
        description:
          'What has changed that makes this the right time to solve this? What is the cost of not solving it?',
        type: 'text',
        placeholder:
          'What changed recently? Market shift, user growth, new regulation, competitor move, internal capability?',
        required: false,
        aiAutoTrigger: false,
      },
      {
        id: 'problem-confidence',
        title: 'Problem Confidence',
        description: 'How well does the team actually understand this problem right now?',
        type: 'rating',
        required: false,
        aiAutoTrigger: false,
      },
    ],
  },
  {
    id: 'context',
    title: 'Understand the Context',
    subtitle: 'Map constraints, stakeholders, and the existing landscape',
    description:
      'Before exploring solutions, understand what you are working within — existing product state, business goals, and who cares about the outcome.',
    icon: 'Map',
    aiPhaseContext: `You are facilitating the "Understand the Context" phase.
Your goal: Help the team map constraints, stakeholders, and business context before ideating.
Focus on:
- Surfacing unstated assumptions about the business (e.g., "revenue growth" assumed when retention is actually the goal)
- Asking what users do today instead (current workarounds reveal opportunity size)
- Identifying who could block or derail this work (political constraints matter)
- Asking what a new team member would need to know that hasn't been written down
- Flagging contradictions between stated business goals and known constraints
Stay grounded in what IS, not what SHOULD be. Solutions come later.`,
    exercises: [
      {
        id: 'existing-context',
        title: 'Existing Product Context',
        description:
          'Is this new or part of an existing product? What do users do today instead? What is the current experience?',
        type: 'text',
        placeholder:
          'Describe the current state: existing workflows, tools users rely on, related features, and known gaps.',
        required: true,
        aiAutoTrigger: true,
      },
      {
        id: 'stakeholders',
        title: 'Key Stakeholders',
        description:
          'Who cares about the outcome of this work? Who can help, who needs to be informed, who could block it?',
        type: 'list-builder',
        seedItems: [],
        required: false,
        aiAutoTrigger: false,
      },
      {
        id: 'business-goals',
        title: 'Business Goals',
        description: 'What business outcomes does solving this problem contribute to?',
        type: 'multi-input',
        fields: [
          { key: 'revenue', label: 'Revenue / growth goal', placeholder: 'e.g., increase trial-to-paid conversion' },
          { key: 'efficiency', label: 'Efficiency / cost goal', placeholder: 'e.g., reduce support volume' },
          { key: 'strategic', label: 'Strategic goal', placeholder: 'e.g., expand into enterprise segment' },
        ],
        required: false,
        aiAutoTrigger: false,
      },
      {
        id: 'constraints',
        title: 'Known Constraints',
        description:
          'List technical, legal, timeline, resource, or product constraints that will shape what is possible.',
        type: 'list-builder',
        seedItems: [],
        required: false,
        aiAutoTrigger: false,
      },
      {
        id: 'prior-work',
        title: 'Related Prior Work',
        description:
          'Has this been tried before internally or externally? What was learned? What should not be repeated?',
        type: 'text',
        placeholder:
          'Previous attempts, research, prototypes, or analogous work elsewhere. What worked and what did not?',
        required: false,
        aiAutoTrigger: false,
      },
    ],
  },
  {
    id: 'solution-space',
    title: 'Explore Solutions',
    subtitle: 'Map approaches without committing to one yet',
    description:
      'Generate multiple directions before narrowing. This phase is about breadth and creativity — avoid locking in too early.',
    icon: 'Lightbulb',
    aiPhaseContext: `You are facilitating the "Explore the Solution Space" phase.
Your goal: Help the team generate multiple solution directions without premature commitment.
Focus on:
- Challenging "we should just..." answers — push for at least 2-3 contrasting approaches
- Reframing scope: "Could this be solved with a smaller change? Could it be solved without building anything?"
- Generating analogies from other industries ("how does X handle this?")
- Flagging when scope seems inconsistent with stated appetite
- Encouraging "How Might We" framing to keep options open
- Asking what the simplest possible version would look like
Avoid encouraging premature commitment to one approach. Keep the space wide.`,
    exercises: [
      {
        id: 'how-might-we',
        title: 'How Might We...',
        description:
          'Write at least 3 HMW statements — reframe the problem as opportunity questions. Start each with "How might we..."',
        type: 'list-builder',
        seedItems: ['How might we...'],
        required: true,
        aiAutoTrigger: false,
      },
      {
        id: 'approaches',
        title: 'Approaches to Consider',
        description:
          'List the main solution directions. Include contrasting ones — do not filter yet.',
        type: 'list-builder',
        seedItems: [],
        required: false,
        aiAutoTrigger: true,
      },
      {
        id: 'in-out-scope',
        title: 'In Scope / Out of Scope',
        description: 'Draw a clear boundary. What are you committing to explore? What are you explicitly parking?',
        type: 'multi-input',
        fields: [
          { key: 'in', label: 'In scope', placeholder: 'What will be explored and built in this cycle' },
          { key: 'out', label: 'Out of scope', placeholder: 'What is deliberately excluded from this effort' },
        ],
        required: false,
        aiAutoTrigger: false,
      },
      {
        id: 'analogous',
        title: 'Analogous Solutions',
        description:
          'How do other products, industries, or domains solve a similar problem? What can you learn or borrow?',
        type: 'text',
        placeholder: 'Look across industries. A logistics pattern might inspire a content problem solution.',
        required: false,
        aiAutoTrigger: false,
      },
      {
        id: 'appetite',
        title: 'Investment Appetite',
        description: 'How much is the right amount to invest in this, given its priority and uncertainty?',
        type: 'rating',
        required: false,
        aiAutoTrigger: false,
      },
    ],
  },
  {
    id: 'assumptions',
    title: 'Surface Assumptions',
    subtitle: 'Make implicit beliefs explicit and find the riskiest ones',
    description:
      'Everything the team believes to be true but has not verified is an assumption. Surface them all, then find the ones that could sink the effort.',
    icon: 'AlertTriangle',
    aiPhaseContext: `You are facilitating the "Surface Assumptions" phase.
This is the most critical phase for rigorous challenge. Your goal: make hidden beliefs visible and identify risks.
Focus on:
- Flagging anything stated as fact that is actually an assumption ("users want X" → "how do you know?")
- Generating additional assumptions the team hasn't listed (common ones: pricing sensitivity, adoption rate, technical feasibility, stakeholder buy-in)
- Helping distinguish between knowable facts and genuine unknowns
- Asking "what would have to be true for this to work?"
- Identifying which open questions must be answered before building begins
- Challenging the team to name the single assumption that, if wrong, would invalidate the entire effort
Be rigorous and skeptical here. This phase prevents expensive mistakes.`,
    exercises: [
      {
        id: 'assumption-dump',
        title: 'Assumption Dump',
        description:
          'List everything the team is assuming to be true. No filter — quantity over quality. Include obvious ones.',
        type: 'list-builder',
        seedItems: [],
        required: true,
        aiAutoTrigger: true,
      },
      {
        id: 'known-vs-assumed',
        title: 'Known vs. Assumed',
        description: 'Separate what you have evidence for from what you are guessing.',
        type: 'multi-input',
        fields: [
          { key: 'known', label: 'What we know (with evidence)', placeholder: 'Facts backed by data, research, or direct observation' },
          { key: 'assumed', label: 'What we assume (no evidence yet)', placeholder: 'Beliefs we are treating as true without verification' },
        ],
        required: false,
        aiAutoTrigger: false,
      },
      {
        id: 'riskiest-assumptions',
        title: 'Riskiest Assumptions',
        description:
          'Pull out the top 3 assumptions that, if wrong, would invalidate the most effort. These need to be tested first.',
        type: 'list-builder',
        seedItems: [],
        required: false,
        aiAutoTrigger: false,
      },
      {
        id: 'open-questions',
        title: 'Open Questions',
        description:
          'What does the team not know and must find out before building? List every unresolved question.',
        type: 'list-builder',
        seedItems: [],
        required: false,
        aiAutoTrigger: false,
      },
    ],
  },
  {
    id: 'success',
    title: 'Define Success',
    subtitle: 'Agree on what winning looks like before building',
    description:
      'Align on a clear, measurable definition of success. If you cannot agree on this now, you will not agree when evaluating results later.',
    icon: 'BarChart2',
    aiPhaseContext: `You are facilitating the "Define Success" phase.
Your goal: Help the team commit to clear, measurable success criteria.
Focus on:
- Challenging vanity metrics ("engagement", "awareness") — push for specific, measurable outcomes
- Asking who owns measuring each metric and whether current instrumentation can track it
- Flagging metrics that are lagging (only visible months later) vs. leading (visible quickly)
- Ensuring guardrails are set — what MUST NOT get worse?
- Pushing for a concrete user success scenario, not abstract outcomes
- Asking: "If you hit this metric, will leadership agree the initiative succeeded?"
Be specific and concrete. Vague success criteria are a planning failure.`,
    exercises: [
      {
        id: 'primary-metric',
        title: 'Primary Outcome Metric',
        description:
          'The single most important number that moves if this works. Be specific — not "engagement" but exactly what you will measure.',
        type: 'text',
        placeholder:
          'e.g., "% of activated users who complete at least one end-to-end workflow within 7 days of signing up"',
        required: true,
        aiAutoTrigger: true,
      },
      {
        id: 'supporting-metrics',
        title: 'Supporting Metrics',
        description: '2-4 secondary signals that give additional confidence the primary metric moved for the right reasons.',
        type: 'list-builder',
        seedItems: [],
        required: false,
        aiAutoTrigger: false,
      },
      {
        id: 'counter-metrics',
        title: 'Guardrail Metrics',
        description: 'What must NOT get worse as a result of this work? List metrics you will monitor for degradation.',
        type: 'list-builder',
        seedItems: [],
        required: false,
        aiAutoTrigger: false,
      },
      {
        id: 'user-success',
        title: 'User Success Scenario',
        description:
          'Describe a concrete scenario: a real user comes to the product, does something specific, and leaves with a specific outcome.',
        type: 'text',
        placeholder:
          'e.g., "A first-time user opens the app, connects their calendar, and sets up their first automated summary in under 5 minutes — without needing to read any documentation."',
        required: false,
        aiAutoTrigger: false,
      },
      {
        id: 'mvs',
        title: 'Minimum Viable Success',
        description:
          'What is the least amount of success that would justify continuing to invest? The floor, not the ceiling.',
        type: 'text',
        placeholder:
          'e.g., "If at least 20% of users who try the feature complete the core action, we consider this a signal worth continuing."',
        required: false,
        aiAutoTrigger: false,
      },
    ],
  },
  {
    id: 'brief',
    title: 'Discovery Brief',
    subtitle: 'Synthesize everything into a shareable artifact',
    description:
      'Generate a concise discovery brief from everything captured. Edit it, then export it to share with your team.',
    icon: 'FileText',
    aiPhaseContext: '',
    exercises: [],
  },
]

export const PHASE_IDS: Array<import('../types/session').PhaseId> = [
  'frame',
  'context',
  'solution-space',
  'assumptions',
  'success',
  'brief',
]
