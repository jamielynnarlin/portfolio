import POCaseStudy from './POCaseStudy'
import { ArrowUpRight, ClipboardCheck, Search, ShieldCheck, Sparkles } from 'lucide-react'
import { IntakeFlow, IntakeRoleOverview } from '../components/ai-intake-case-study/visuals'
import { IntakeScreens } from '../components/ai-intake-case-study/IntakeScreens'
import { aiIntake } from '../data/po-case-studies/aiIntake'

export default function AIIntakeCaseStudy() {
  const panelStyle = 'rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
  const aiWorkflowIcons = [ClipboardCheck, Search, Sparkles, ShieldCheck]

  const sectionContent = {
    'business-problem': (
      <div>
        <div className="rounded-2xl bg-navy-900 p-6 text-white md:p-8">
          <p className="max-w-2xl text-2xl font-semibold leading-snug md:text-3xl">
            Capture context. Compare ideas. Make clearer delivery decisions.
          </p>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-gray-200">
            {aiIntake.businessProblem.summary}
          </p>
        </div>
      </div>
    ),
    'starting-point': (
      <div>
        <p className="text-lg leading-relaxed text-gray-700 dark:text-gray-300">
          {aiIntake.startingPoint.summary}
        </p>
        <dl className="mt-6 grid gap-3 sm:grid-cols-2">
          {aiIntake.startingPoint.limitations.map(item => (
            <div key={item.title} className="rounded-xl border-2 border-navy-800 bg-navy-900 p-5 text-white dark:border-primary-400">
              <dt className="text-sm font-semibold text-primary-300">
                {item.title}
              </dt>
              <dd className="mt-3 text-sm leading-relaxed text-gray-100">{item.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    ),
    'stakeholder-feedback': (
      <div className="space-y-5">
        <p className="text-lg leading-relaxed text-gray-700 dark:text-gray-300">{aiIntake.stakeholderFeedback.summary}</p>
        <div className="grid gap-3 md:grid-cols-2">
          {aiIntake.stakeholderFeedback.needs.map(item => (
            <article key={item.title} className={`${panelStyle} p-5`}>
              <h3 className="font-semibold text-navy-900 dark:text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">{item.detail}</p>
            </article>
          ))}
        </div>
      </div>
    ),
    'my-role': <IntakeRoleOverview role={aiIntake.role} />,
    'delivery-approach': (
      <div className="space-y-4">
        <div className="rounded-2xl border-l-4 border-primary-500 bg-primary-50 p-5 dark:bg-primary-900/20">
          <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-200">{aiIntake.delivery}</p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {aiIntake.deliverySteps.map(item => (
            <article key={item.title} className={`${panelStyle} p-5`}>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-700 dark:text-primary-300">{item.title}</p>
              <p className="mt-3 text-sm leading-relaxed text-gray-600 dark:text-gray-300">{item.detail}</p>
            </article>
          ))}
        </div>
      </div>
    ),
    'ai-workflow': (
      <div className="space-y-5">
        <IntakeFlow />
        <div className="overflow-hidden rounded-2xl border-2 border-primary-400 bg-navy-900 shadow-lg shadow-navy-900/10">
          <div className="border-b border-white/15 px-6 py-4 md:px-8">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary-300">Design decision</p>
          </div>
          <p className="px-6 py-7 text-xl font-semibold leading-relaxed text-white md:px-8 md:text-2xl">
            {aiIntake.aiWorkflow.decision}
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {aiIntake.aiWorkflow.steps.map((item, index) => {
            const Icon = aiWorkflowIcons[index]
            return (
            <article key={item.title} className={`${panelStyle} p-5`}>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 text-primary-700 dark:bg-primary-900/50 dark:text-primary-300">
                <Icon aria-hidden="true" className="h-5 w-5" />
              </span>
              <h3 className="mt-2 font-semibold text-navy-900 dark:text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">{item.detail}</p>
            </article>
            )
          })}
        </div>
      </div>
    ),
    'design-decisions': (
      <div className="space-y-4">
        {aiIntake.decisions.map(item => (
          <article key={item.title} className={`${panelStyle} overflow-hidden`}>
            <div className="grid xl:grid-cols-[18rem_minmax(0,1fr)]">
              <div className="border-b border-navy-800 bg-navy-900 p-5 text-white xl:border-b-0 xl:border-r xl:border-white/15">
                <h3 className="whitespace-nowrap font-semibold text-white">{item.title}</h3>
              </div>
              <p className="whitespace-nowrap p-5 text-sm leading-relaxed text-gray-700 dark:text-gray-300 md:p-6"><span className="sm:hidden">{item.compactDetail}</span><span className="hidden sm:inline">{item.detail}</span></p>
            </div>
          </article>
        ))}
      </div>
    ),
    'screen-designs': <IntakeScreens />,
    'takeaways': (
      <div className="space-y-4">
        <p className="text-lg leading-relaxed text-gray-700 dark:text-gray-300">{aiIntake.takeawaysIntro}</p>
        {aiIntake.takeaways.map(item => (
          <article key={item.title} className="overflow-hidden rounded-2xl border-2 border-navy-800 border-l-primary-500 bg-navy-900 text-white">
            <div className="p-5 md:p-6">
              <h3 className="text-lg font-semibold text-primary-300">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-100">{item.detail}</p>
            </div>
          </article>
        ))}
      </div>
    ),
  }

  return (
    <POCaseStudy
      slug={aiIntake.slug}
      sectionContent={sectionContent}
    />
  )
}
