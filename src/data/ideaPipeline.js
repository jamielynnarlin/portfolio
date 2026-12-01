export const initialDimensions = [
  { id: 'alignment', name: 'Strategic Alignment', description: 'Fit with current initiatives and team goals.', instructions: 'Consider evidence of alignment with team OKRs. Identify missing evidence rather than assuming it.', weight: 35 },
  { id: 'value', name: 'Business Value', description: 'Potential value through time, quality, or service improvements.', instructions: 'Use supplied evidence of value. Sample targets are assumptions, not realized results.', weight: 30 },
  { id: 'feasibility', name: 'Feasibility', description: 'Readiness of the approach, data, and dependencies.', instructions: 'Consider implementation complexity, data access, and dependencies.', weight: 25 },
  { id: 'readiness', name: 'Risk Readiness', description: 'Readiness to address privacy, access, and operational risks.', instructions: 'Higher scores mean stronger safeguards and fewer unresolved risks.', weight: 10 },
]

const examples = [
  ['Customer Support Request Routing', 'Suggest the right queue and urgency for incoming support requests.', 'Customer Experience', 'Priya Nair', [92, 88, 82, 75]],
  ['Release Readiness Checklist', 'Bring test results, defects, dependencies, and release notes into one checklist.', 'Software Delivery', 'Marcus Diallo', [88, 84, 81, 83]],
  ['Customer Feedback Theme Explorer', 'Group survey comments into searchable themes linked to original feedback.', 'Customer Experience', 'Emma Whitfield', [86, 85, 78, 70]],
  ['Meeting Action Follow-through', 'Turn agreed actions into a tracker with owners, dates, and source notes.', 'Operations', 'Sarah Chen', [80, 78, 90, 85], 'DEMO-104'],
  ['Accessible Content Preflight', 'Check draft content for missing descriptions, unclear links, and heading issues.', 'Design & UX', 'Jordan Ellis', [84, 76, 80, 88]],
  ['Invoice Exception Triage', 'Flag missing purchase orders and mismatched amounts before payment processing.', 'Finance', 'Anita Kumar', [76, 86, 68, 64]],
  ['New Hire Access Starter Kit', 'Prepare role-based access requests and onboarding tasks before a colleague starts.', 'People Operations', 'Sarah Chen', [78, 75, 74, 72], 'DEMO-107'],
  ['Internal Newsletter Personalization', 'Let colleagues choose topics for a shorter internal news digest.', 'Communications', 'Owen Brooks', [68, 73, 82, 80], 'DEMO-108'],
  ['Team Learning Path Suggestions', 'Suggest short learning paths from team goals and an approved course catalogue.', 'People Operations', 'Jordan Ellis', [75, 70, 72, 75]],
  ['Policy Answer Finder', 'Find approved guidance with links back to the source policy.', 'Operations', 'Emma Whitfield', [82, 76, 58, 52], 'DEMO-110'],
  ['Delivery Dependency Radar', 'Surface cross-team dependencies before planning commitments are made.', 'Software Delivery', 'Marcus Diallo', [78, 80, 54, 60]],
  ['Research Participant Scheduling', 'Coordinate participant availability and consent reminders for research sessions.', 'Design & UX', 'Jordan Ellis', [65, 68, 72, 64]],
  ['Service Knowledge Refresh', 'Identify outdated internal support articles for an owner to review.', 'Customer Experience', 'Priya Nair', [67, 65, 66, 70]],
  ['Project Demand Forecast', 'Explore historic requests to help teams anticipate incoming demand.', 'Operations', 'Owen Brooks', [62, 70, 48, 45], 'DEMO-114'],
  ['Supplier Document Checklist', 'Highlight missing supplier documents before a procurement review.', 'Finance', 'Anita Kumar', [58, 64, 56, 62]],
  ['Workspace Booking Insights', 'Summarize shared workspace demand without tracking individual attendance.', 'Operations', 'Sarah Chen', [45, 50, 58, 40]],
]

export function createInitialIdeas() {
  return examples.map(([title, description, department, owner, scores, jira = null], index) => ({
    id: `sample-${index + 1}`, title, description, department, owner,
    problem: `Teams need a more consistent way to handle ${title.toLowerCase()} without losing supporting context.`,
    solution: description,
    context: 'Benefits and scores are assumptions for evaluation.',
    ratings: Object.fromEntries(initialDimensions.map((dimension, i) => [dimension.id, scores[i]])),
    assessmentVersion: 1, jira,
  }))
}

const matchStopWords = new Set(['about', 'and', 'are', 'for', 'from', 'have', 'idea', 'into', 'need', 'our', 'that', 'the', 'their', 'these', 'this', 'through', 'with', 'your'])

function matchTerms(text) {
  return new Set((text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).filter(term => term.length >= 3 && !matchStopWords.has(term)))
}

export function findPossibleDuplicates(submission, ideas) {
  const terms = matchTerms(`${submission.title} ${submission.description}`)
  const title = submission.title.trim().toLowerCase()
  return ideas.map(idea => {
    const ideaTerms = matchTerms(`${idea.title} ${idea.description}`)
    const shared = [...terms].filter(term => ideaTerms.has(term)).length
    const exactTitle = title !== '' && title === idea.title.trim().toLowerCase()
    return { idea, shared, exactTitle }
  }).filter(match => match.exactTitle || match.shared >= 2)
    .sort((a, b) => Number(b.exactTitle) - Number(a.exactTitle) || b.shared - a.shared || a.idea.title.localeCompare(b.idea.title))
    .map(match => match.idea)
}

export function classifyIdea(submission) {
  const text = `${submission.title} ${submission.description} ${submission.problem} ${submission.solution}`.toLowerCase()
  if (/\b(automat(?:e|ed|es|ing|ion)|automatically)\b/.test(text)) return 'Automation'
  if (/\b(report|reporting|analytics|insights|dashboard)\b/.test(text)) return 'Reporting and insights'
  if (/\b(process|workflow|handoff|routing)\b/.test(text)) return 'Process improvement'
  return 'Needs review'
}

export function validateDimensions(dimensions) {
  if (dimensions.length < 2) return 'Keep at least two scoring dimensions.'
  if (dimensions.some(d => !d.name.trim() || !d.description.trim() || !d.instructions.trim())) return 'Give every dimension a name, description, and scoring instructions.'
  if (new Set(dimensions.map(d => d.name.trim().toLowerCase())).size !== dimensions.length) return 'Use a different name for each dimension.'
  if (dimensions.some(d => !Number.isFinite(d.weight) || d.weight < 0 || d.weight > 100)) return 'Weights must be between 0 and 100.'
  if (Math.abs(dimensions.reduce((sum, d) => sum + d.weight, 0) - 100) > 0.001) return 'Weights must total 100%.'
  return ''
}

export function weightedScore(ratings, dimensions) {
  return Math.round(dimensions.reduce((sum, d) => sum + (ratings[d.id] ?? 50) * d.weight / 100, 0))
}

export function rankIdeas(ideas) {
  return [...ideas].sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
}

export function scoreTone(score) {
  return score >= 80 ? 'green' : score >= 70 ? 'yellow' : 'maroon'
}

export function createSampleRatings(dimensions) {
  // Fixed illustrative inputs keep the simulation reproducible, not text-dependent AI.
  return Object.fromEntries(dimensions.map((dimension, index) => [dimension.id, [78, 74, 68, 62][index % 4]]))
}

export const sampleSubmission = {
  title: 'Support Handoff Summary',
  description: 'Prepare a concise case summary when a support request moves to another team.',
  problem: 'Support agents repeat context gathering whenever a case changes queues.',
  solution: 'Draft a handoff summary with source links for an agent to check before sharing.',
  context: 'Start with one queue and preserve existing access controls.',
}
