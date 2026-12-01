import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { aiIntake } from '../../data/po-case-studies/aiIntake'

export function IntakeScreens() {
  const [selectedScreen, setSelectedScreen] = useState(null)
  const dialogRef = useRef(null)
  const walkthroughRef = useRef(null)

  useEffect(() => {
    if (selectedScreen) dialogRef.current.showModal()
  }, [selectedScreen])

  useEffect(() => {
    const video = walkthroughRef.current
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    let started = false
    const start = () => {
      if (visible && !started && !preference.matches) {
        started = true
        video.play().catch(() => {})
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      start()
    }, { threshold: 0.5 })
    const onPreferenceChange = () => {
      if (preference.matches) video.pause()
      else start()
    }
    observer.observe(video)
    preference.addEventListener('change', onPreferenceChange)
    return () => {
      observer.disconnect()
      preference.removeEventListener('change', onPreferenceChange)
    }
  }, [])

  const stageStyles = {
    intake: 'from-teal-100 to-cyan-50 dark:from-teal-900 dark:to-slate-800',
    dashboard: 'from-sky-100 to-indigo-50 dark:from-sky-900 dark:to-slate-800',
    'idea-detail': 'from-slate-200 to-teal-50 dark:from-slate-700 dark:to-teal-950',
    priorities: 'from-indigo-100 to-slate-50 dark:from-indigo-950 dark:to-slate-800',
  }

  return (
    <div className="space-y-10">
      <aside aria-label="Screen design context" className="rounded-2xl border border-primary-200 bg-primary-50 p-5 text-sm leading-6 text-primary-900 dark:border-primary-800 dark:bg-primary-950 dark:text-primary-100">
        {aiIntake.demoNote}
        <p className="mt-4">{aiIntake.prototypeSummary}</p>
        <Link to="/prototypes/idea-pipeline" className="mt-4 flex items-center gap-2 font-semibold underline underline-offset-4">
          Try the {aiIntake.title} prototype <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </aside>
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-navy-900 dark:text-white">From submission to dashboard</h3>
        <video ref={walkthroughRef} controls muted playsInline preload="metadata"
          aria-label="Idea submission walkthrough"
          poster={aiIntake.screens[0].image}
          className="block h-auto w-full rounded-lg border border-gray-200 bg-white dark:border-gray-700">
          <source src={`${import.meta.env.BASE_URL}images/idea-pipeline/submission-walkthrough.webm`} type="video/webm" />
          Your browser cannot play this video. The walkthrough is described below.
        </video>
        <details className="text-sm leading-6 text-gray-700 dark:text-gray-300">
          <summary className="cursor-pointer font-semibold text-primary-700 dark:text-primary-300">Walkthrough transcript</summary>
          <p className="mt-2">A user opens a new submission and enters an idea for automated invoice processing, including the problem, proposed solution, and context. After submitting, the review shows Invoice Exception Triage as a possible duplicate. The user adds the idea to the dashboard, where its selected row appears with a sample score based on the saved priority weights.</p>
        </details>
      </div>
      {aiIntake.screens.map(screen => (
        <figure key={screen.id} className="space-y-4">
          <h3 className="text-xl font-semibold text-navy-900 dark:text-white">{screen.title}</h3>
          <button type="button" onClick={() => setSelectedScreen(screen)}
            className={`group block w-full overflow-hidden rounded-3xl bg-gradient-to-br p-4 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 sm:p-8 ${stageStyles[screen.id]}`}
            aria-label={`Enlarge screen: ${screen.title}`}>
            <span className="block overflow-hidden rounded-xl border border-white/60 bg-white shadow-xl">
              <img src={screen.image} alt={screen.alt} width="1440" height="1280" loading="lazy"
                className="h-auto w-full" />
            </span>
            <span className="mt-4 flex items-center justify-end gap-1 text-xs font-semibold text-primary-800 group-hover:underline dark:text-primary-200">
              Enlarge screen <ArrowUpRight size={14} aria-hidden="true" />
            </span>
          </button>
          <figcaption>
            <p className="text-sm leading-6 text-gray-600 dark:text-gray-300">{screen.caption}</p>
          </figcaption>
        </figure>
      ))}
      <dialog ref={dialogRef} onClose={() => setSelectedScreen(null)} aria-labelledby="intake-screen-dialog-title"
        className="m-auto max-h-[90vh] w-[95vw] max-w-6xl overflow-auto rounded-2xl bg-white p-0 text-navy-900 shadow-xl backdrop:bg-navy-950/75 dark:bg-gray-900 dark:text-white">
        {selectedScreen && (
          <>
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
              <h3 id="intake-screen-dialog-title" className="font-semibold">{selectedScreen.title}</h3>
              <button type="button" onClick={() => dialogRef.current.close()} aria-label="Close enlarged screen"
                className="rounded-lg p-2 hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-600 dark:hover:bg-gray-800">
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <div className="overflow-auto p-4">
              <img src={selectedScreen.image} alt={selectedScreen.alt} width="1440" height="1280" className="h-auto w-full" />
            </div>
            <a href={selectedScreen.image} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-4 pb-4 text-sm font-semibold text-primary-700 underline dark:text-primary-300">
              Open full-size image in a new tab <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </>
        )}
      </dialog>
    </div>
  )
}
