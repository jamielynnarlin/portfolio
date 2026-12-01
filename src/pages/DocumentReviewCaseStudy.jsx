import { CalendarDays, Clock, Eye, FileText, LockKeyhole, Scale, Search, ShieldCheck, Tags, TrendingUp, Users, Workflow } from 'lucide-react'
import { Link } from 'react-router-dom'
import POCaseStudy from './POCaseStudy'
import { poCaseStudies } from '../data/poCaseStudies'
import { caseStudies } from '../data/caseStudies'
import { HeroPhoto } from '../components/po-case-study/HeroPhoto'
import { Scorecard, QuotePairs, decisionId } from '../components/po-case-study/blocks'
import {
  PainPointGrid,
  PrototypeCTA,
  TechnicalChallenges,
  CaseAssessmentDesign,
  ProtocolBuilderDesign,
  ReviewParametersDesign,
  SubsetValidationSpotlight,
  DefensibilityAuditSpotlight,
} from '../components/llm-case-study/visuals'

const decisionVisuals = {
  caseAssessment: <CaseAssessmentDesign />,
  protocolBuilder: <ProtocolBuilderDesign />,
  sampleValidation: <SubsetValidationSpotlight />,
  reviewParameters: <ReviewParametersDesign />,
  auditTrail: <DefensibilityAuditSpotlight />,
}

const study = poCaseStudies['llm-integration-strategy']
const [, { userStoriesSection: { stories: painPointStories } }] = caseStudies['llm-integration-strategy'].process
const panelStyle = 'rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
const challengeIcons = { users: Users, document: FileText, trend: TrendingUp }
const stakeholderIcons = { 'Partners and lead counsel': Scale, 'Project managers': Clock, 'Litigation support': FileText }
const discoveryIcons = { observe: Eye, users: Users, data: TrendingUp }

function DocumentReviewHero() {
  return (
    <header className="relative overflow-hidden border-b border-navy-800 bg-navy-900">
      <HeroPhoto photo={study.heroImage} />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-navy-900/95 via-navy-900/85 to-navy-900/60" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 pb-16 pt-28 lg:grid-cols-[14rem_1fr]">
        <div className="max-w-3xl lg:col-start-2">
          <Link to="/projects" className="text-sm font-medium text-primary-200 hover:underline">
            &larr; All projects
          </Link>
          <p className="mt-10 w-fit rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium text-white ring-1 ring-white/20">
            eDiscovery &middot; LLM Integration
          </p>
          <h1 className="mt-6 font-sans text-4xl font-semibold leading-tight tracking-normal text-white sm:text-5xl md:text-6xl lg:text-7xl">
            {study.title}
          </h1>
          <p className="mt-6 text-base leading-relaxed text-gray-200 sm:text-lg xl:text-xl">
            {study.subtitle}
          </p>
          <dl className="mt-8 grid max-w-2xl gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <div className="flex items-start gap-3 rounded-xl border border-white/20 bg-navy-900/60 p-4">
              <Users aria-hidden="true" className="h-5 w-5 shrink-0 text-primary-300" />
              <div>
                <dt className="text-sm font-semibold text-primary-200">Team</dt>
                <dd className="mt-1 text-sm leading-relaxed text-white">{study.meta.team}</dd>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-white/20 bg-navy-900/60 p-4">
              <CalendarDays aria-hidden="true" className="h-5 w-5 shrink-0 text-primary-300" />
              <div>
                <dt className="text-sm font-semibold text-primary-200">Project duration</dt>
                <dd className="mt-1 text-sm leading-relaxed text-white">{study.meta.timeframe}</dd>
              </div>
            </div>
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            {study.links.map(link => (
              <Link key={link.to} to={link.to} className="btn-primary">
                {link.label} &rarr;
              </Link>
            ))}
          </div>
        </div>
      </div>
    </header>
  )
}

function InfoPanel({ title, children }) {
  return (
    <div className={panelStyle}>
      <h3 className="p-4 font-semibold text-gray-900 dark:text-white">{title}</h3>
      <div className="border-t border-gray-200 dark:border-gray-700 p-4 text-sm leading-relaxed text-gray-700 dark:text-gray-300 [&>div:first-child]:mt-0">{children}</div>
    </div>
  )
}

function ChallengeOverview() {
  const { summary, statement, metrics, constraints } = study.businessProblem

  return (
    <div>
      <div className="overflow-hidden rounded-2xl bg-navy-900 p-6 text-white md:p-8">
        <p className="max-w-2xl text-2xl font-semibold leading-snug md:text-3xl">{statement}</p>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-gray-200">{summary}</p>
      </div>

      <dl className="mt-4 grid gap-3 sm:grid-cols-3">
        {metrics.map(metric => {
          const Icon = challengeIcons[metric.icon]
          return (
            <div key={metric.label} className={`${panelStyle} p-5`}>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-700 dark:bg-primary-900/50 dark:text-primary-300">
                <Icon aria-hidden="true" className="h-5 w-5" />
              </span>
              <dd className="mt-5 text-3xl font-semibold tracking-normal text-navy-900 dark:text-white">{metric.value}</dd>
              <dt className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">{metric.label}</dt>
            </div>
          )
        })}
      </dl>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-300">Constraints</span>
        {constraints.map(item => (
          <span key={item} className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-sm text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">{item}</span>
        ))}
      </div>
      <dl className="mt-6 grid gap-3 sm:grid-cols-3">
        {study.whyItMattered.stakes.map(item => (
          <div key={item.title} className="rounded-xl border-2 border-navy-800 bg-navy-900 p-5 text-white dark:border-primary-400 dark:bg-navy-800">
            <dt className="font-semibold text-primary-300">{item.title}</dt>
            <dd className="mt-3 text-sm leading-relaxed text-gray-100">{item.detail}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 grid gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-5 dark:border-gray-700 dark:bg-gray-800/60 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-primary-700 dark:text-primary-300">Initial request</p>
          <p className="mt-2 font-semibold text-navy-900 dark:text-white">{study.initialRequest.request}</p>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">Requested by {study.initialRequest.requestedBy}</p>
        </div>
        <div className="border-t border-gray-200 pt-4 dark:border-gray-700 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Hypothesis to test</p>
          <p className="mt-2 text-sm leading-relaxed text-gray-700 dark:text-gray-300">{study.initialRequest.assumption}</p>
        </div>
      </div>
    </div>
  )
}

function ReviewerWorkflow() {
  const checks = [
    { title: 'Responsive?', detail: 'Does it match the request?', icon: Search },
    { title: 'Privileged?', detail: 'Could it contain protected legal material?', icon: ShieldCheck },
    { title: 'Sensitive?', detail: 'Does it contain private or confidential information?', icon: LockKeyhole },
    { title: 'Which issues?', detail: 'What case issues does it relate to?', icon: Tags },
  ]

  return (
    <figure className="mt-4 rounded-xl border border-navy-800 bg-navy-900 p-4 sm:p-5" aria-labelledby="review-workflow-title">
      <figcaption id="review-workflow-title" className="text-sm font-semibold text-white">A typical reviewer&apos;s decision points</figcaption>
      <p className="mt-1 text-xs leading-relaxed text-gray-300">Illustrative industry checks, not a reconstruction of this project&apos;s map. Checks can overlap or repeat.</p>
      <div className="mt-4 flex items-center gap-2 text-sm font-medium text-primary-200">
        <FileText aria-hidden="true" className="h-4 w-4" />
        Document under review
      </div>
      <div aria-hidden="true" className="ml-2 h-4 border-l border-primary-400/60" />
      <ul className="grid gap-2 sm:grid-cols-2">
        {checks.map(({ title, detail, icon: Icon }) => (
          <li key={title} className="flex items-start gap-3 rounded-lg border border-white/10 bg-white/5 p-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-400/15 text-primary-200">
              <Icon aria-hidden="true" className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-white">{title}</p>
              <p className="mt-1 text-xs leading-relaxed text-gray-300">{detail}</p>
            </div>
          </li>
        ))}
      </ul>
    </figure>
  )
}

function DiscoveryFindings() {
  const processMapping = study.discovery.activities.find(item => item.method === 'Process mapping')

  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
        <div className="bg-navy-900 p-6 text-white sm:p-8">
          <h3 className="text-xl font-semibold">Research at a glance</h3>
          <div className="mt-5 grid auto-rows-fr gap-3 md:grid-cols-3">
            {study.discovery.activities.filter(item => item.stat).map(item => {
              const Icon = discoveryIcons[item.icon]
              return (
                <div key={item.method} className="rounded-xl border border-white/10 bg-white/5 p-3 sm:p-4">
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-primary-200">
                      <Icon aria-hidden="true" className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm leading-snug text-gray-200"><span className="text-2xl font-semibold text-white">{item.stat}</span>{' '}{item.statLabel}</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
          {study.discovery.activities.filter(item => item.stat && item.detail).map(item => (
            <p key={item.method} className="mt-4 border-l-2 border-primary-400/60 pl-3 text-sm leading-relaxed text-gray-300">{item.detail}</p>
          ))}
        </div>
        <section aria-labelledby="critical-review-steps" className="border-b border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-900/40 sm:p-8">
          <h3 id="critical-review-steps" className="flex items-center gap-3 text-xl font-semibold text-navy-900 dark:text-white">
            <Workflow aria-hidden="true" className="h-5 w-5 shrink-0 text-primary-700 dark:text-primary-300" />
            {processMapping.statLabel}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">{processMapping.detail}</p>
          <ReviewerWorkflow />
        </section>
        <div className="p-4 sm:p-8">
          <h3 className="text-xl font-semibold text-navy-900 dark:text-white">Pain points</h3>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">Challenges surfaced during discovery.</p>
          <div className="mt-5">
            <PainPointGrid compact />
          </div>
        </div>
      </div>
      <div className="space-y-6">
        <div>
          <h3 className="text-xl font-semibold text-navy-900 dark:text-white">Stakeholder needs</h3>
          <div className="mt-4 grid auto-rows-fr gap-3 md:grid-cols-2 xl:grid-cols-3">
            {study.discovery.stakeholders.map(item => {
              const Icon = stakeholderIcons[item.group] || Users
              return (
                <article key={item.group} className="rounded-2xl border border-navy-800 bg-navy-900 p-5 text-white">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-200 text-primary-900">
                    <Icon aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <h4 className="mt-4 text-sm font-semibold">{item.group}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-gray-100">{item.need}</p>
                </article>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

function DecisionShowcase() {
  return (
    <div className="space-y-6">
      {study.decisions.map((card, index) => {
        const painPoints = painPointStories.filter(story =>
          story.relatedDesigns.some(({ solution }) => card.decisions.some(decision => decision.solution === solution))
        )
        return (
          <article key={card.title} className={`${panelStyle} overflow-hidden`}>
            <div className="p-5 md:p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-700 dark:text-primary-300">
                {String(index + 1).padStart(2, '0')} · {card.title}
              </p>

              <div className="mt-3 rounded-xl border-l-4 border-primary-500 bg-navy-900 p-5 text-white">
                <p className="text-xs font-semibold uppercase tracking-wide text-primary-300">Product decision</p>
                {card.decisions.map(item => (
                  <h3
                    key={item.solution}
                    id={decisionId(item.solution)}
                    tabIndex={-1}
                    className="scroll-mt-28 mt-2 text-lg font-semibold md:text-xl"
                  >
                    {item.solution}
                  </h3>
                ))}
              </div>

              <div className="mt-5 grid gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-900/40">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">What we found</p>
                  <ul className="mt-3 space-y-2 text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                    {card.decisions.map(item => <li key={item.solution}>{item.discovery}</li>)}
                  </ul>
                </div>
                <div className="rounded-xl border border-primary-200 bg-primary-50 p-4 dark:border-primary-800 dark:bg-primary-900/20">
                  <p className="text-xs font-semibold uppercase tracking-wide text-primary-700 dark:text-primary-300">How it helps</p>
                  <p className="mt-3 text-sm leading-relaxed text-gray-700 dark:text-gray-200">{card.caption}</p>
                  {painPoints.length > 0 && (
                    <p className="mt-3 text-sm text-gray-700 dark:text-gray-200">
                      <span className="font-semibold">Stakeholders:</span>{' '}
                      {painPoints.map(story => story.role).join(', ')}
                    </p>
                  )}
                </div>
              </div>

              {card.tradeoff && (
                <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-gray-700 dark:border-amber-700/60 dark:bg-amber-900/20 dark:text-gray-200">
                  <strong>Trade-off:</strong> {card.tradeoff}
                </p>
              )}

              <figure className="mt-5 min-w-0" aria-label={`${card.title} in the application`}>
                {decisionVisuals[card.design]}
              </figure>
            </div>
          </article>
        )
      })}
    </div>
  )
}

function DocumentReviewSections() {
  const sectionContent = {
    'business-problem': <ChallengeOverview />,
    discovery: <DiscoveryFindings />,
    'actual-problem': <div>
      <div className="overflow-hidden rounded-2xl border-2 border-primary-400 bg-navy-900 shadow-lg shadow-navy-900/10">
        <div className="border-b border-white/15 px-6 py-4 md:px-8">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary-300">Reframed problem</p>
        </div>
        <p className="px-6 py-7 text-xl font-semibold leading-relaxed text-white md:px-8 md:text-2xl">
          {study.actualProblem.reframe}
        </p>
      </div>
    </div>,
    decisions: <div className="space-y-8">
      <DecisionShowcase />
      <PrototypeCTA />
    </div>,
    engineering: <div className="space-y-4">
      <div className="grid sm:grid-cols-3 gap-3">
        {study.engineering.map(item => <InfoPanel key={item.title} title={item.title}>{item.detail}</InfoPanel>)}
      </div>
      <InfoPanel title="Technical constraints"><TechnicalChallenges /></InfoPanel>
    </div>,
    outcomes: <div className="space-y-4">
      <Scorecard rows={study.outcomes.scorecard} />
      <InfoPanel title={study.outcomes.quotesTitle}><QuotePairs pairs={study.outcomes.quotes} /></InfoPanel>
    </div>,
    takeaways: <div className="space-y-4">
      {study.takeaways.map((item, index) => (
        <article key={item.title} className="grid overflow-hidden rounded-2xl border-2 border-navy-800 bg-navy-900 text-white md:grid-cols-[5rem_1fr]">
          <div className="flex items-center justify-center border-b border-white/15 bg-primary-500 px-4 py-4 font-display text-3xl font-bold text-navy-900 md:border-b-0 md:border-r md:border-white/15">
            {String(index + 1).padStart(2, '0')}
          </div>
          <div className="p-5 md:p-6">
            <h3 className="text-lg font-semibold text-primary-300">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-gray-100">{item.detail}</p>
          </div>
        </article>
      ))}
    </div>,
  }

  return <POCaseStudy slug={study.slug} hero={<DocumentReviewHero />} sectionContent={sectionContent} />
}

export default function DocumentReviewCaseStudy() {
  return <DocumentReviewSections />
}
