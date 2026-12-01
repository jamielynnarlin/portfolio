import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, ChevronRight, CircleHelp, Layers3, RotateCcw, Sparkles, X } from 'lucide-react'
import { demoDimensions, estimateCapacity, intakeScenarios } from '../data/intakeDemo'
import './IntakeDemo.css'

const money = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)
const defaultAssumptions = { volume: 1200, before: 8, after: 3, rate: 60, cost: 1200 }

function CapacityEstimate() {
  const [values, setValues] = useState(defaultAssumptions)
  const valid = Object.values(values).every(value => Number.isFinite(value) && value >= 0) && values.cost > 0 && values.after <= values.before
  const estimate = valid ? estimateCapacity(values) : null
  return (
    <section className="id-card id-estimate">
      <p className="id-eyebrow">Explore the business hypothesis</p>
      <h3>What would make this worthwhile?</h3>
      <p>Editable fictional assumptions. This estimates capacity value, not realized savings. One-time implementation costs and adoption effects are excluded.</p>
      <div className="id-assumptions">
        {[
          ['volume', 'Requests / month'], ['before', 'Minutes today'], ['after', 'Target minutes'],
          ['rate', 'Capacity value / hour ($)'], ['cost', 'Monthly operating cost ($)'],
        ].map(([key, label]) => (
          <label key={key}>{label}
            <input type="number" min={key === 'cost' ? 1 : 0} step="any" value={Number.isNaN(values[key]) ? '' : values[key]} onChange={event => setValues({ ...values, [key]: event.target.value === '' ? NaN : Number(event.target.value) })} />
          </label>
        ))}
      </div>
      {!valid && <p role="alert" className="id-error">Enter non-negative values, a positive monthly cost, and a target time no greater than today.</p>}
      {estimate && (
        <div className="id-value-grid" aria-live="polite">
          <div><strong>{estimate.hours.toFixed(0)} hrs</strong><span>Potential capacity / month</span></div>
          <div><strong>{money(estimate.netValue)}</strong><span>Net capacity value / month</span></div>
          <div><strong>{estimate.roi.toFixed(0)}%</strong><span>Illustrative monthly ROI</span></div>
        </div>
      )}
      <details>
        <summary>Show the calculation and limits</summary>
        <p>Hours = requests × (minutes today − target minutes) ÷ 60. Net capacity value = hours × hourly value − monthly operating cost. ROI = net capacity value ÷ monthly operating cost × 100.</p>
        <p>At the default assumptions, gross capacity value is $6,000 per month, less $1,200 operating cost. Validate volume, handling time, usable capacity, implementation cost, and actual adoption before investment.</p>
      </details>
    </section>
  )
}

function DecisionDrawer({ record, onClose, onDecision, onExport }) {
  const dialog = useRef(null)
  useEffect(() => {
    const element = dialog.current
    const previous = document.activeElement
    element.showModal()
    return () => {
      element.close()
      previous?.focus()
    }
  }, [])
  const { scenario } = record
  return (
    <dialog ref={dialog} className="id-drawer" aria-labelledby="decision-title" onCancel={event => { event.preventDefault(); onClose() }}>
      <div className="id-drawer-top">
        <span className="id-eyebrow">03 / Decision brief</span>
        <button className="id-icon" onClick={onClose} aria-label="Close decision brief"><X size={20} /></button>
      </div>
      <span className="id-pill">Fictional submission · {record.status}</span>
      <h2 id="decision-title">{record.title}</h2>
      <p className="id-muted">Owner: Demo submitter · Priority profile: Balanced v1 (fixed demo)</p>
      <section className="id-callout">
        <h3>Recommendation, not an automatic decision</h3>
        <p>{scenario.assessment}</p>
        <span className={`id-pill ${record.confidence === 'Low' ? 'id-amber' : ''}`}>{record.confidence} evidence confidence</span>
      </section>
      <h3>Assessment breakdown</h3>
      <p className="id-muted">Scripted concept ratings, not model output. 1 = least ready; 5 = most ready. Risk readiness means higher is safer.</p>
      <div className="id-score-grid">
        {demoDimensions.map((name, index) => (
          <div key={name}><span>{name}</span><strong>{scenario.scores[index]}<small>/5</small></strong></div>
        ))}
      </div>
      <h3>Evidence and provenance</h3>
      <dl className="id-evidence">
        <dt>Provided by submitter</dt><dd>{record.description}</dd>
        <dt>Follow-up response</dt><dd>{record.answer}</dd>
        <dt>Demo context</dt><dd>{scenario.evidence}</dd>
        <dt>AI suggestion (scripted)</dt><dd>{scenario.benefit}</dd>
      </dl>
      {scenario.id === 'reuse' && <p className="id-callout">Related idea: <strong>Policy search pilot</strong>. {record.linked ? 'The submitter confirmed a link. No records were merged.' : 'No link confirmed. Review overlap before proceeding.'}</p>}
      {record.confidence === 'Low' && <p className="id-warning">Evidence is incomplete. Approval is unavailable until a baseline and data permissions have been reviewed. This prototype does not implement that later review.</p>}
      <details className="id-handoffs">
        <summary>Inspect the simulated AI workflow</summary>
        <ol>
          <li>Intake: capture supplied details and identify the gap.</li>
          <li>Matching: {scenario.id === 'reuse' ? 'suggest the policy search pilot; human confirmation required.' : 'no related concept in this scripted scenario.'}</li>
          <li>Assessment: apply fixed illustrative ratings and explain uncertainty.</li>
          <li>Reviewer: record a human decision before any backlog handoff.</li>
        </ol>
        <p>No agents, embeddings, model APIs, or integrations run in this prototype.</p>
      </details>
      <h3>Activity</h3>
      <ul className="id-activity">
        {record.activity.map((item, index) => <li key={index}><Check size={14} />{item}</li>)}
      </ul>
      <div className="id-drawer-actions">
        <button className="id-button id-secondary" disabled={record.status === 'Needs clarification'} onClick={() => onDecision(record.id, 'Needs clarification')}>Request clarification</button>
        <button className="id-button" disabled={record.confidence === 'Low' || record.status === 'Approved for pilot'} onClick={() => onDecision(record.id, 'Approved for pilot')}>Approve for pilot</button>
        {record.status === 'Approved for pilot' && <button className="id-button id-secondary" disabled={record.exported} onClick={() => onExport(record.id)}>{record.exported ? 'Demo backlog item created' : 'Simulate backlog handoff'}</button>}
      </div>
      <p className="id-muted" role="status">{record.exported ? `DEMO-${100 + record.id} created in this browser session only. No external ticket was created.` : 'Decisions stay in memory and reset on refresh. No messages are sent.'}</p>
    </dialog>
  )
}

function PlanningNotes() {
  return (
    <section className="id-planning">
      <div><p className="id-eyebrow">Behind the experience</p><h2>AI in the planning.<br />Human judgment in the product.</h2><p>Two separate stories: using an AI coding assistant to shape this public concept, and designing how an intake assistant should behave.</p></div>
      <div className="id-plan-cards">
        {[
          ['01', 'Start with decisions', 'Define the user, the decision, and the evidence needed. Avoid building a chatbot without a clear job.'],
          ['02', 'Make AI behavior inspectable', 'Turn use cases into scripted handoffs, source labels, and uncertainty states before connecting a model.'],
          ['03', 'Test the boundaries', 'Check incomplete evidence, duplicate confirmation, human approval, keyboard access, and recovery.'],
        ].map(([number, title, detail]) => <div key={number}><span>{number}</span><h3>{title}</h3><p>{detail}</p></div>)}
      </div>
      <details className="id-linkedin">
        <summary>A public-safe story to share on LinkedIn</summary>
        <p>I’m exploring how AI-assisted intake can help teams make better investment decisions, not simply collect more ideas.</p>
        <p>I used an AI coding assistant to help turn three use cases into a connected portfolio prototype: recovering capacity, avoiding duplicate effort, and surfacing missing evidence. The experience separates submitter-provided information from scripted AI suggestions and keeps approval with a person.</p>
        <p>The prototype uses fictional data and simulated AI behavior. Its ROI calculator illustrates assumptions, not achieved results. My focus as a Delivery Lead & UX Leader is making the workflow useful, explainable, and testable before adding live integrations.</p>
      </details>
    </section>
  )
}

export default function IntakeDemo() {
  const [scenarioId, setScenarioId] = useState('efficiency')
  const scenario = intakeScenarios.find(item => item.id === scenarioId)
  const [screen, setScreen] = useState('capture')
  const [stage, setStage] = useState(0)
  const [title, setTitle] = useState(scenario.title)
  const [description, setDescription] = useState(scenario.description)
  const [answer, setAnswer] = useState('')
  const [linked, setLinked] = useState(false)
  const [records, setRecords] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [filter, setFilter] = useState('All')
  const [query, setQuery] = useState('')
  const [notice, setNotice] = useState('')
  const mainHeading = useRef(null)
  const selected = records.find(record => record.id === selectedId)
  useEffect(() => {
    const previous = document.title
    document.title = 'Idea Lab | Fictional AI Intake Prototype'
    return () => { document.title = previous }
  }, [])

  function chooseScenario(id) {
    const next = intakeScenarios.find(item => item.id === id)
    setScenarioId(id); setTitle(next.title); setDescription(next.description)
    setAnswer(''); setLinked(false); setStage(0); setScreen('capture'); setNotice('')
  }
  function changeScreen(next) {
    setScreen(next)
    requestAnimationFrame(() => mainHeading.current?.focus())
  }
  function submit(event) {
    event.preventDefault()
    const id = records.length + 1
    setRecords(previous => [...previous, {
      id, title: title.trim(), description: description.trim(), answer: answer.trim(),
      scenario, linked, status: 'Needs review',
      confidence: stage === 2 ? 'Low' : scenario.confidence,
      activity: ['Brief captured from fictional demo input.', 'Scripted assessment attached. Human review required.'],
    }])
    setFilter('All'); setQuery(''); setStage(0); changeScreen('review')
    setNotice('Demo brief added to the review queue. Open it to inspect evidence and record a decision.')
  }
  function decide(id, status) {
    setRecords(previous => previous.map(record => record.id === id ? { ...record, status, activity: [...record.activity, `Human decision recorded: ${status}.`] } : record))
  }
  function exportRecord(id) {
    setRecords(previous => previous.map(record => record.id === id ? { ...record, exported: true, activity: [...record.activity, `Simulated backlog handoff: DEMO-${100 + id}. No external action.`] } : record))
  }
  function reset() {
    setRecords([]); setSelectedId(null); setFilter('All'); setQuery(''); chooseScenario('efficiency')
    setNotice('Demo reset. All session-only submissions and decisions have been cleared.')
  }
  const visible = records.filter(record => (filter === 'All' || record.status === filter) && record.title.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className="intake-demo">
      <header className="id-topbar">
        <Link to="/projects/ai-intake-prioritization" className="id-back">← Case study</Link>
        <span className="id-top-note">Independent design concept · Fictional data only</span>
        <button className="id-text-button" onClick={reset}><RotateCcw size={14} /> Reset demo</button>
      </header>
      <div className="id-shell">
        <aside className="id-sidebar">
          <div className="id-wordmark"><span><Layers3 size={22} /></span>idea lab<span className="id-wordmark-dot">.</span></div>
          <p className="id-sidebar-caption">Better questions.<br />More deliberate decisions.</p>
          <nav aria-label="Prototype screens">
            <button aria-current={screen === 'capture' ? 'page' : undefined} onClick={() => changeScreen('capture')}><span>01</span> Idea workspace <ChevronRight size={16} /></button>
            <button aria-current={screen === 'review' ? 'page' : undefined} onClick={() => changeScreen('review')}><span>02</span> Review queue <span className="id-count">{records.length}</span></button>
          </nav>
          <div className="id-sidebar-bottom"><Sparkles size={18} /><p><strong>AI assists. People decide.</strong><br />Scripted suggestions, visible evidence, deliberate handoffs.</p></div>
        </aside>
        <main className="id-workspace">
          <div className="id-page-heading">
            <div><p className="id-eyebrow">A decision-first intake experience</p><h1 ref={mainHeading} tabIndex={-1}>{screen === 'capture' ? 'Good ideas start with a better brief.' : 'Review the evidence. Decide the next step.'}</h1></div>
            <span className="id-pill"><span className="id-status-dot" />Interactive concept</span>
          </div>
          <p className="id-demo-note"><CircleHelp size={16} />No live AI, real identities, client screens, or external integrations. Do not enter confidential information. Refresh clears this session.</p>
          <section aria-labelledby="scenario-heading">
            <div className="id-section-line"><h2 id="scenario-heading">Choose a situation</h2><span>Explore a different path, not just a different prompt.</span></div>
            <div className="id-scenarios">
              {intakeScenarios.map((item, index) => (
                <button key={item.id} className={`id-scenario ${scenarioId === item.id ? 'is-selected' : ''}`} aria-pressed={scenarioId === item.id} onClick={() => chooseScenario(item.id)}>
                  <span className="id-scenario-number">0{index + 1}<span>{item.audience}</span></span>
                  <strong>{item.name}<ArrowRight size={17} /></strong><span>{item.benefit}</span>
                </button>
              ))}
            </div>
          </section>
          <section className="id-walkthrough" aria-label="Scenario play-by-play">
            <div><span className="id-eyebrow">The play-by-play</span><strong>{scenario.name}</strong></div>
            <ol>{scenario.steps.map((step, index) => <li key={step}><span>{index + 1}</span>{step}</li>)}</ol>
          </section>
          {notice && <p className="id-notice" role="status">{notice}</p>}
          {screen === 'capture' ? (
            <div className="id-capture-grid">
              <section className="id-card id-interview">
                <div className="id-card-heading"><div><p className="id-eyebrow">01 / Idea workspace</p><h2>{stage === 0 ? 'Start with what you know.' : 'One useful follow-up.'}</h2></div><span className="id-pill">{stage === 0 ? 'Draft' : 'Gap review'}</span></div>
                <p className="id-muted">Prefilled fictional example. Edit the brief, then see the fixed scenario response. Suggestions do not adapt to edits.</p>
                <form onSubmit={stage === 0 ? event => { event.preventDefault(); setStage(1) } : submit}>
                  <label>Idea title<input required maxLength={140} value={title} onChange={event => setTitle(event.target.value)} /></label>
                  <label>What would you like to improve?<textarea required maxLength={2000} rows={4} value={description} onChange={event => setDescription(event.target.value)} /></label>
                  {stage > 0 && (
                    <div className="id-ai-turn">
                      <p className="id-eyebrow"><Sparkles size={14} /> Scripted intake assistant</p>
                      <h3>{scenario.question}</h3>
                      <p>{scenario.evidence}</p>
                      <label>Your response<textarea required rows={3} maxLength={1500} value={answer} onChange={event => setAnswer(event.target.value)} placeholder="Use the example, write a demo response, or mark unknown." /></label>
                      <div className="id-inline-actions">
                        <button type="button" className="id-text-button" onClick={() => { setAnswer(scenario.response); setStage(1) }}>Use fictional example</button>
                        <button type="button" className="id-text-button" onClick={() => { setAnswer('Unknown: evidence not yet supplied.'); setStage(2) }}>I don’t know yet</button>
                      </div>
                      {scenario.id === 'reuse' && <label className="id-checkbox"><input type="checkbox" checked={linked} onChange={event => setLinked(event.target.checked)} />Link to the fictional Policy search pilot. Do not merge records.</label>}
                    </div>
                  )}
                  <div className="id-form-footer"><span>Only the selected scenario is simulated.</span><button className="id-button" disabled={!title.trim() || !description.trim() || (stage > 0 && !answer.trim())}>{stage === 0 ? 'Find the gaps' : 'Send brief for review'}<ArrowRight size={16} /></button></div>
                </form>
              </section>
              <aside className="id-live-brief">
                <section className="id-card"><p className="id-eyebrow">Your brief, taking shape</p><h2>{title || 'Untitled idea'}</h2><span className="id-provenance">Provided input · editable</span><p>{description || 'Describe the opportunity to begin.'}</p><hr /><p className="id-eyebrow">Evidence readiness</p><ul className="id-checklist"><li><Check size={16} />{title.trim() ? 'Idea named' : 'Title needed'}</li><li><Check size={16} />{description.trim() ? 'Opportunity captured' : 'Description needed'}</li><li><CircleHelp size={16} />{stage === 0 ? 'Follow-up not reviewed' : stage === 2 ? 'Evidence marked unknown' : answer.trim() ? 'Response captured, not verified' : 'One question needs attention'}</li></ul></section>
                <div className="id-safety"><h3>The human checkpoint</h3><p>{scenario.guardrail}</p></div>
              </aside>
              {scenario.id === 'efficiency' && <CapacityEstimate />}
            </div>
          ) : (
            <section className="id-card id-queue">
              <div className="id-card-heading"><div><p className="id-eyebrow">02 / Reviewer queue</p><h2>Make the next decision visible.</h2></div><span className="id-pill">{records.length} demo briefs</span></div>
              <div className="id-queue-tools"><label>Search ideas<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search by title" /></label><label>Review status<select value={filter} onChange={event => setFilter(event.target.value)}>{['All', 'Needs review', 'Needs clarification', 'Approved for pilot'].map(value => <option key={value}>{value}</option>)}</select></label></div>
              {visible.length ? <div className="id-table-scroll"><table><thead><tr><th>Idea / opportunity</th><th>Status</th><th>Evidence confidence</th><th>Next step</th></tr></thead><tbody>{visible.map(record => <tr key={record.id}><td><strong>{record.title}</strong><span>{record.scenario.name} · Demo submitter</span></td><td><span className={`id-pill ${record.status === 'Needs clarification' ? 'id-amber' : ''}`}>{record.status}</span></td><td><span className={record.confidence === 'Low' ? 'id-confidence-low' : ''}>{record.confidence}</span><small>Not a score of idea quality</small></td><td><button className="id-text-button" onClick={() => setSelectedId(record.id)}>Review brief<ArrowRight size={15} /></button></td></tr>)}</tbody></table></div> : <div className="id-empty"><Layers3 size={30} /><h3>{records.length ? 'No matching briefs' : 'Your review queue starts here.'}</h3><p>{records.length ? 'Change your search or status filter.' : 'Choose a scenario and send a fictional brief from the idea workspace.'}</p><button className="id-button id-secondary" onClick={() => changeScreen('capture')}>Go to idea workspace</button></div>}
              <p className="id-muted">Assessments use fixed demo ratings. Decisions are session-only. No production workflow is represented.</p>
            </section>
          )}
          <PlanningNotes />
        </main>
      </div>
      {selected && <DecisionDrawer record={selected} onClose={() => setSelectedId(null)} onDecision={decide} onExport={exportRecord} />}
    </div>
  )
}
