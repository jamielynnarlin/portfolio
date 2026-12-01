export const intakeScenarios = [
  {
    id: 'efficiency',
    name: 'Recover time',
    audience: 'Operations lead',
    title: 'Route service requests',
    description: 'Help a small service team categorize incoming requests and suggest the right queue.',
    question: 'What volume and handling time should we use to estimate the opportunity?',
    evidence: 'Fictional assumption: 1,200 requests per month; handling time falls from 8 to 3 minutes.',
    response: '1,200 requests each month. About 8 minutes today, with a target of 3 minutes.',
    benefit: 'Test whether less manual triage frees capacity for customer work.',
    confidence: 'Medium',
    assessment: 'A narrow routing pilot is a plausible next step. Validate the time estimate against a sample before making a funding decision.',
    scores: [4, 4, 3, 3],
    steps: ['Describe the repetitive task.', 'Add volume and time assumptions.', 'Review a scripted assessment.', 'Approve a small validation pilot.'],
    guardrail: 'Capacity value is not cash savings. Do not promise headcount reductions or realized ROI.',
  },
  {
    id: 'reuse',
    name: 'Avoid duplicate effort',
    audience: 'Product manager',
    title: 'Find policy answers',
    description: 'Help employees find approved guidance without opening a new support request.',
    question: 'A related concept already exists. What makes this proposal different?',
    evidence: 'Fictional related idea: Policy search pilot. Similar audience and source documents; no validated similarity score.',
    response: 'The existing pilot covers the same audience. Link my idea so we can evaluate it together.',
    benefit: 'Explore reuse before funding another build.',
    confidence: 'Medium',
    assessment: 'Review the existing policy search pilot before creating a separate initiative. A person should confirm whether the scope overlaps.',
    scores: [4, 3, 4, 3],
    steps: ['Describe the proposed capability.', 'Inspect a related idea.', 'Confirm a link instead of automatic merging.', 'Send the combined opportunity to review.'],
    guardrail: 'A semantic match is a suggestion, not proof of duplication. Only a person confirms the relationship.',
  },
  {
    id: 'uncertain',
    name: 'Resolve uncertainty',
    audience: 'Product leader',
    title: 'Forecast project demand',
    description: 'Explore whether historic request patterns could help teams anticipate upcoming demand.',
    question: 'What evidence supports the expected value, and can the source data be used?',
    evidence: 'No baseline, data-access approval, or expected benefit has been supplied in this fictional scenario.',
    response: "I don't know yet. We need a baseline and a data-access review.",
    benefit: 'Identify the next evidence-gathering step before committing delivery capacity.',
    confidence: 'Low',
    assessment: 'Do not interpret the provisional scores as an investment recommendation. Request a baseline and a data-access review first.',
    scores: [2, 2, 3, 2],
    steps: ['Capture the hypothesis.', 'Mark missing evidence honestly.', 'Keep the assessment provisional.', 'Request clarification rather than approve.'],
    guardrail: 'Unknown values remain unknown. Low confidence is a reason for review, not a reason to invent a business case.',
  },
]

export const demoDimensions = ['Feasibility', 'Business value', 'Alignment', 'Risk readiness']

export function estimateCapacity({ volume, before, after, rate, cost }) {
  const values = [volume, before, after, rate, cost]
  if (values.some(value => !Number.isFinite(value) || value < 0) || cost === 0 || after > before) {
    throw new RangeError('Use non-negative assumptions, a positive monthly cost, and a target time no greater than the baseline.')
  }
  const hours = volume * (before - after) / 60
  const capacityValue = hours * rate
  return { hours, capacityValue, netValue: capacityValue - cost, roi: (capacityValue - cost) / cost * 100 }
}
