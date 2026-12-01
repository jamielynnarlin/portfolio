export const reviewDocuments = [
  { id: 'NEXUS000234', title: 'RE: Q4 Revenue Discussion', type: 'Email', from: 'J. Martinez, CFO', relevance: 96, finding: 'Revenue recognition timing, executive communication', rationale: 'Discusses revised recognition schedule and Q4 cutoff with CFO', excerpt: 'The revised recognition schedule moves the contract revenue into Q4. Please review the cutoff with the finance team.', tags: ['Revenue', 'Q4'], classification: 'Responsive', hot: true, urgent: true },
  { id: 'NEXUS000456', title: 'Audit Committee Brief - Q3/Q4', type: 'Memo', from: 'S. Chen, Gen. Counsel', relevance: 91, finding: 'Audit committee communications, quarterly review', rationale: 'Committee briefing on financial statement preparation concerns', excerpt: 'The audit committee should review the Q4 financial statement preparation and the questions raised by the auditors.', tags: ['Audit', 'Committee', 'Q4'], classification: 'Responsive' },
  { id: 'NEXUS000789', title: 'FW: Auditor Concerns on Recognition', type: 'Email', from: 'External Auditor', relevance: 94, finding: 'External auditor communications, timing concerns', rationale: 'Direct discussion of auditor concerns about revenue recognition', excerpt: 'We have concerns about the timing of revenue recognition and need the supporting contract documentation.', tags: ['Auditor', 'Revenue'], classification: 'Responsive', hot: true, urgent: true },
  { id: 'NEXUS001012', title: 'Board Meeting Minutes - Nov 2024', type: 'Minutes', from: 'Board Secretary', relevance: 92, finding: 'Board-level financial oversight, audit committee', rationale: 'References audit committee review of Q4 revenue projections', excerpt: 'The board discussed Q4 revenue projections and requested an audit committee review.', tags: ['Board', 'Audit', 'Revenue', 'Q4'], classification: 'Responsive' },
  { id: 'NEXUS001234', title: 'CEO-CFO Exchange: Forward Guidance', type: 'Email', from: 'CEO to CFO', relevance: 95, finding: 'Executive financial communications', rationale: 'Forward guidance discussion before the earnings announcement', excerpt: 'Please confirm the Q4 revenue guidance before we discuss it with the board.', tags: ['Executive', 'Revenue', 'Q4'], classification: 'Responsive', hot: true, urgent: true },
  { id: 'NEXUS001567', title: 'Draft: Year-End Financial Summary', type: 'Report', from: 'Finance Team', relevance: 87, finding: 'Q4 financial results compilation', rationale: 'Comprehensive Q4 financial data, primarily operational metrics', excerpt: 'The year-end summary combines Q4 revenue and operating results for review.', tags: ['Financial', 'Revenue', 'Q4'], classification: 'Responsive' },
  { id: 'NEXUS001890', title: 'Legal Hold Notice - SEC Inquiry', type: 'Memo', from: 'S. Chen, Gen. Counsel', relevance: 88, finding: 'Legal counsel directive', rationale: 'Preservation notice from General Counsel regarding SEC document requests', excerpt: 'Counsel directs the team to preserve records relevant to the SEC inquiry.', tags: ['Legal', 'Privileged'], classification: 'Privileged', privileged: true },
  { id: 'NEXUS002123', title: 'Merger Discussion: Acme Subsidiary', type: 'Email', from: 'VP Corp Dev', relevance: 76, finding: 'Potential M&A activity', rationale: 'Early-stage acquisition discussion with potential financial reporting implications', excerpt: 'The subsidiary acquisition is an early discussion and the financial reporting implications are not yet clear.', tags: ['Merger'], classification: 'Needs Review' },
  { id: 'NEXUS002456', title: 'RE: Engagement Letter - Outside Counsel', type: 'Email', from: 'Legal Dept', relevance: 89, finding: 'Legal counsel communication', rationale: 'Attorney-client privileged communication regarding SEC inquiry', excerpt: 'Outside counsel will advise the team on the SEC inquiry under the attached engagement letter.', tags: ['Privileged', 'Legal'], classification: 'Privileged', privileged: true },
]

const subsetIds = ['NEXUS000234', 'NEXUS001012', 'NEXUS000789', 'NEXUS001567', 'NEXUS000456', 'NEXUS002456']
const corpusIds = [
  'NEXUS000234',
  'NEXUS000456',
  'NEXUS000789',
  'NEXUS001012',
  'NEXUS001234',
  'NEXUS001567',
  'NEXUS001890',
  'NEXUS002456',
]

export function documentsForScope(scope) {
  if (scope !== 'subset' && scope !== 'corpus') throw new Error(`Unknown review scope: ${scope}`)
  const ids = scope === 'subset' ? subsetIds : corpusIds
  return ids.map(id => reviewDocuments.find(doc => doc.id === id))
}

export const reviewPrompts = [
  'Find all emails mentioning Q4 revenue',
  'Show privileged communications',
  'Flag documents with high urgency',
]

export const qualityControlMetrics = [
  { label: 'Labeled documents', value: '50' },
  { label: 'Agreement with reviewers', value: '46' },
  { label: 'Missed relevant documents', value: '3' },
  { label: 'False positives', value: '1' },
]

export const evidenceChronology = [
  { id: 'E1', date: '2024-09-18', dateLabel: 'Sep 18, 2024', title: 'Revenue recognition concern raised', description: 'The finance team identifies a potential Q4 cutoff issue.', documentId: 'NEXUS001567', documentTitle: 'Draft: Year-End Financial Summary', conflict: false },
  { id: 'E2', date: '2024-10-02', dateLabel: 'Oct 2, 2024', title: 'External auditor review requested', description: 'An auditor asks for supporting contract documentation.', documentId: 'NEXUS000789', documentTitle: 'FW: Auditor Concerns on Recognition', conflict: false },
  { id: 'E3', date: '2024-10-15', dateLabel: 'Oct 15, 2024', title: 'Executive guidance discussed', description: 'The CEO and CFO discuss the planned Q4 revenue guidance.', documentId: 'NEXUS001234', documentTitle: 'CEO-CFO Exchange: Forward Guidance', conflict: true },
  { id: 'E4', date: '2024-11-08', dateLabel: 'Nov 8, 2024', title: 'Revised recognition schedule proposed', description: 'The CFO proposes moving contract revenue into Q4.', documentId: 'NEXUS000234', documentTitle: 'RE: Q4 Revenue Discussion', conflict: true },
  { id: 'E5', date: '2024-11-12', dateLabel: 'Nov 12, 2024', title: 'Audit committee review requested', description: 'The board requests an audit committee review of Q4 projections.', documentId: 'NEXUS001012', documentTitle: 'Board Meeting Minutes - Nov 2024', conflict: false },
]

export function answerReviewPrompt(input, documents) {
  const words = input.toLowerCase().replace(/attorney-client/g, 'attorney client').match(/[a-z0-9]+/g) || []
  const has = (...terms) => words.some(word => terms.includes(word))
  const common = ['find', 'show', 'list', 'get', 'me', 'all', 'the', 'a', 'an', 'please', 'of', 'that', 'with', 'in', 'on', 'about', 'mention', 'mentioning', 'mentions', 'containing', 'contain', 'related', 'to', 'are', 'is']
  const allowed = terms => words.every(word => common.includes(word) || terms.includes(word))

  if (has('email', 'emails') && (has('q4') || (has('fourth') && has('quarter'))) && has('revenue') && allowed(['email', 'emails', 'q4', 'fourth', 'quarter', 'revenue'])) {
    return { kind: 'filter', label: 'Q4 revenue emails', documents: documents.filter(doc => doc.type === 'Email' && doc.tags.includes('Q4') && doc.tags.includes('Revenue')) }
  }
  if (has('privileged', 'privilege') && allowed(['privileged', 'privilege', 'communication', 'communications', 'document', 'documents', 'doc', 'docs', 'email', 'emails', 'attorney', 'client'])) {
    return { kind: 'filter', label: 'Privileged communications', documents: documents.filter(doc => doc.privileged && (!has('email', 'emails') || doc.type === 'Email')) }
  }
  if (has('flag', 'mark') && has('urgent', 'urgency', 'hot') && allowed(['flag', 'mark', 'document', 'documents', 'doc', 'docs', 'urgent', 'urgency', 'high', 'hot', 'priority', 'for', 'review'])) {
    return { kind: 'proposal', label: 'High-urgency documents', documents: documents.filter(doc => doc.urgent) }
  }
  return { kind: 'unsupported', label: '', documents: [] }
}
