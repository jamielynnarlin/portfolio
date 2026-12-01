import { aiIntake } from './po-case-studies/aiIntake.js'

export const portfolioReferences = [
  { label: aiIntake.title, aliases: ['AI-Powered Idea Intake and Prioritization Tool', 'Idea Pipeline'], path: '/projects/ai-intake-prioritization', pattern: /AI Idea Pipeline|Idea Pipeline|AI[- ]Powered Idea Intake and Prioritization Tool|AI Intake Application|intake and prioritization/i },
  { label: 'Mobile Task Tracker', path: '/projects/mobile-task-tracker', pattern: /Mobile Task Tracker|Event Staffing App|BookedOut Event Staff App|AI Powered Development Workflow/i },
  { label: 'AI Investigation Search', aliases: ['AI Investigation Platform'], path: '/projects/enterprise-designops-transformation', pattern: /AI Investigation Search|AI Investigation Platform|DesignOps Transformation/i },
  { label: 'AI Document Review', aliases: ['Conversational Document Review'], path: '/projects/llm-integration-strategy', pattern: /AI Document Review|Conversational Document Review/i },
  { label: 'Restaurant Owner Portal', path: '/projects/restaurant-portal-redesign', pattern: /Restaurant Owner Portal|Restaurant Portal Redesign/i },
  { label: 'Rewards Network Earn Page', path: '/projects/rewards-network-marketing-website', pattern: /Rewards Network Earn Page|Rewards Network (?:Marketing )?(?:Website )?Redesign/i },
  { label: 'Resume', path: '/resume', pattern: /\bresume\b/i },
  { label: 'Skills', path: '/skills', pattern: /\bskills\b/i },
  { label: 'Projects', path: '/projects', pattern: /\bprojects\b/i },
  { label: 'Contact', path: '/contact', pattern: /\bcontact\b/i },
]

export function getPortfolioReferences(text) {
  const sources = []
  const body = text.split('\n').filter(line => {
    const match = /^Sources:\s*(.+)$/i.exec(line.trim())
    if (!match) return true

    const references = match[1].split(';').map(label =>
      portfolioReferences.find(reference => [reference.label, ...(reference.aliases || [])].some(name => name.toLowerCase() === label.trim().toLowerCase()))
    )
    // Keep unrecognized citations visible rather than silently treating them as valid.
    if (references.some(reference => !reference)) return true
    for (const reference of references) {
      if (!sources.includes(reference)) sources.push(reference)
    }
    return false
  }).join('\n')

  const related = portfolioReferences.filter(reference =>
    !sources.includes(reference) && reference.pattern.test(body)
  )

  return { body, sources, related }
}
