import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PrototypeGuide from '../components/PrototypeGuide'
import { EDiscoveryApp, InvestigationApp } from '../components/PrototypeScreens'
import RestaurantDashboardApp from '../components/RestaurantDashboardApp'
import './DesktopPrototype.css'

const instructions = {
  'ediscovery-ai': [
    'Select Build Review Protocol in the upper right to start a review, or explore the case assessment.',
    'Select the SEC Investigation template, review the instructions, then select Test on Subset First.',
    'Adjust the review settings, then select Run Subset Test.',
    'Review quality control against the labeled subset, then select Apply to Full Corpus.',
    'Explore results, privilege and redaction decisions, and the evidence chronology.',
  ],
  'investigation-platform': [
    'Choose an example question to search the document collection.',
    'Select a document or View to inspect a citation, then select Verify Sources.',
    'Review the highlighted source and use Context to show or hide the analysis.',
  ],
  'restaurant-dashboard': [
    'Choose a location or select Reply to reviews under Quick Actions.',
    'Select a review to reply or draft a response, then explore Analytics.',
    'Explore the performance charts, then select Events in the sidebar.',
    'Explore events and specials, then select Funding in the sidebar.',
    'Review the funding information or select Ask AI in the sidebar.',
    'Choose a suggested question or type your own in the assistant.',
  ],
}

export default function DesktopPrototype({ prototype }) {
  const [screen, setScreen] = useState(0)
  const [resetKey, setResetKey] = useState(0)
  const guide = instructions[prototype.id]
  useEffect(() => {
    const previousTitle = document.title
    document.title = `${prototype.title} Prototype | Jamie Arlin`
    return () => { document.title = previousTitle }
  }, [prototype.title])

  function reset() {
    setScreen(0)
    setResetKey(value => value + 1)
  }

  return (
    <div className="desktop-prototype">
      <header className="desktop-prototype-bar">
        <Link to="/prototypes">← All prototypes</Link>
        <span>{prototype.title} · Demo</span>
        <div><Link to={`/projects/${prototype.caseStudySlug}`}>Case study</Link><button onClick={reset}>Reset demo</button></div>
      </header>
      <PrototypeGuide instruction={guide[screen]} />
      <p className="desktop-prototype-scroll-hint">Scroll the workspace sideways to explore the full prototype.</p>
      <div className="desktop-prototype-content" key={resetKey} tabIndex={0} aria-label="Prototype workspace">
        {prototype.isEDiscovery ? <EDiscoveryApp currentScreen={screen} onScreenChange={setScreen} /> :
          prototype.isInvestigation ? <InvestigationApp currentScreen={screen} onScreenChange={setScreen} /> :
            <RestaurantDashboardApp currentScreen={screen} onScreenChange={setScreen} />}
      </div>
    </div>
  )
}
