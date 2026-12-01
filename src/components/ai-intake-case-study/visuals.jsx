import { ClipboardList, Search, Sparkles, UserCheck } from 'lucide-react'

const panel = 'rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 p-5 md:p-8'

export function IntakeFlow() {
  const workflowSteps = [
    { title: 'Structured input', detail: 'Idea, problem, solution, and context', icon: ClipboardList },
    { title: 'Review matches', detail: 'Check possible duplicates', icon: Search },
    { title: 'AI evaluation', detail: 'Check duplicates, classify, and score', icon: Sparkles },
    { title: 'Human decision', detail: 'Admin pushes to Jira or keeps it listed', icon: UserCheck },
  ]

  return (
    <figure className={panel} aria-label="AI workflow from structured submission through human delivery decision">
      <figcaption className="font-semibold text-navy-900 dark:text-white mb-5">How the AI workflow supports the user</figcaption>
      <ol className="grid items-stretch gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr]">
        {workflowSteps.flatMap((step, index) => [
          ...(index > 0
            ? [<li key={`${step.title}-arrow`} aria-hidden="true" className="hidden items-center justify-center text-xl font-semibold text-primary-500 md:flex">→</li>]
            : []),
          <li key={step.title} className="rounded-xl border border-primary-200 dark:border-primary-800 bg-white dark:bg-gray-900 p-4 text-gray-800 dark:text-gray-100">
            <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 text-primary-700 dark:bg-primary-900/50 dark:text-primary-300">
              <step.icon aria-hidden="true" className="h-5 w-5" />
            </span>
            <p className="font-semibold text-navy-900 dark:text-white">{step.title}</p>
            <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">{step.detail}</p>
          </li>,
        ])}
      </ol>
    </figure>
  )
}

const bubbles = [
  { name: 'A', x: 120, y: 210, strength: 'Weak' },
  { name: 'B', x: 210, y: 120, strength: 'Moderate' },
  { name: 'C', x: 315, y: 210, strength: 'Strong' },
  { name: 'D', x: 425, y: 100, strength: 'Strong' },
  { name: 'E', x: 525, y: 200, strength: 'Moderate' },
  { name: 'F', x: 165, y: 300, strength: 'Weak' },
  { name: 'G', x: 280, y: 315, strength: 'Moderate' },
  { name: 'H', x: 410, y: 290, strength: 'Strong' },
]
const strengths = {
  Strong: { fill: '#115e59', code: 'S' },
  Moderate: { fill: '#1e40af', code: 'M' },
  Weak: { fill: '#4b5563', code: 'W' },
}

export function IntakeMatrix() {
  return (
    <figure className={panel}>
      <figcaption className="font-semibold text-navy-900 dark:text-white mb-3">Bubble matrix concept</figcaption>
      <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">Fictional ideas and illustrative positions, not application results.</p>
      <svg viewBox="0 0 640 410" role="img" aria-label="Illustrative bubble matrix of eight fictional ideas. Strong matches: C, D, H. Moderate matches: B, E, G. Weak matches: A, F. Axes show fit to parameters and effort." className="w-full rounded-xl bg-white">
        <path d="M65 45V355H610" fill="none" stroke="#4b5563" strokeWidth="2" />
        {[135, 245].map(y => <path key={y} d={`M65 ${y}H610`} stroke="#e5e7eb" />)}
        <text x="335" y="395" textAnchor="middle" fill="#374151" fontSize="16">Fit to parameters →</text>
        <text transform="translate(24 205) rotate(-90)" textAnchor="middle" fill="#374151" fontSize="16">Effort →</text>
        {bubbles.map(({ name, x, y, strength }) => (
          <g key={name}>
            <circle cx={x} cy={y} r="37" fill={strengths[strength].fill} />
            <text x={x} y={y - 3} textAnchor="middle" fill="white" fontSize="14" fontWeight="600">Idea {name}</text>
            <text x={x} y={y + 17} textAnchor="middle" fill="white" fontSize="13">{strengths[strength].code}</text>
          </g>
        ))}
      </svg>
      <ul className="flex flex-wrap gap-4 mt-4 text-sm text-gray-800 dark:text-gray-100" aria-label="Match strength legend">
        {Object.entries(strengths).map(([name, { fill, code }]) => (
          <li key={name} className="flex items-center gap-2">
            <span aria-hidden="true" className="h-4 w-4 rounded-full" style={{ backgroundColor: fill }} />
            {code} = {name} match
          </li>
        ))}
      </ul>
    </figure>
  )
}

export function IntakeRoleOverview({ role }) {
  const [delivery, userExperience, frontEnd] = role.areas

  return (
    <figure className="space-y-4" aria-label="My delivery, user experience, and front-end responsibilities with the engineering team's contribution">
      <div className="grid gap-3 sm:grid-cols-2">
        {[delivery, userExperience].map(area => (
          <div key={area.title} className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
            <h3 className="font-semibold text-navy-900 dark:text-white">{area.title}</h3>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-gray-600 dark:text-gray-300">
              {area.bullets.map(bullet => (
                <li key={bullet} className="flex gap-2">
                  <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary-500" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
        <h3 className="font-semibold text-navy-900 dark:text-white">{frontEnd.title}</h3>
        <dl className="mt-4 grid gap-3 sm:grid-cols-3">
          {frontEnd.bullets.map(item => (
            <div key={item.title} className="rounded-xl bg-gray-50 p-4 dark:bg-gray-900/50">
              <dt className="text-sm font-semibold text-primary-700 dark:text-primary-300">{item.title}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">{item.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="rounded-2xl border border-primary-200 bg-primary-50 p-5 dark:border-primary-800 dark:bg-primary-950">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-700 dark:text-primary-300">Engineering partnership</p>
        <p className="mt-2 text-sm leading-6 text-gray-700 dark:text-gray-200">{role.engineering}</p>
      </div>
    </figure>
  )
}
