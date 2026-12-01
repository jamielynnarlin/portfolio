import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ChevronDown, Download, Layers3, Plus, RotateCcw, Send, UserRound, X } from 'lucide-react'
import { classifyIdea, createInitialIdeas, createSampleRatings, findPossibleDuplicates, initialDimensions, rankIdeas, sampleSubmission, scoreTone, validateDimensions, weightedScore } from '../data/ideaPipeline'
import { aiIntake } from '../data/po-case-studies/aiIntake'
import './IdeaPipeline.css'
import { Transcripts } from '../components/Transcripts'
import PrototypeGuide from '../components/PrototypeGuide'
import { createTranscriptIdeas, transcripts } from '../data/transcripts'

const emptySubmission = { title: '', description: '', problem: '', solution: '', context: '' }
const initialIdeas = () => [...createInitialIdeas(), ...createTranscriptIdeas()].map(idea => ({ ...idea, score: weightedScore(idea.ratings, initialDimensions), assessmentDimensions: initialDimensions }))

function IdeaDetail({ idea, role, onClose, onPush, onOpenTranscript }) {
  const ref = useRef(null)
  useEffect(() => {
    const previous = document.activeElement
    const dialog = ref.current
    dialog.showModal()
    return () => { dialog.close(); previous?.focus() }
  }, [])
  return (
    <dialog className="ip-detail" ref={ref} aria-labelledby="ip-detail-title" onCancel={event => { event.preventDefault(); onClose() }}>
      <header className="ip-line"><span className="ip-kicker">Idea details</span><button aria-label="Close idea details" onClick={onClose}><X size={20} /></button></header>
      <h2 id="ip-detail-title">{idea.title}</h2>
      <p className="ip-muted">{idea.owner}{idea.department && ` · ${idea.department}`}</p>
      {idea.transcriptId && <section className="ip-callout"><h3>From a meeting transcript</h3><button className="ip-text" onClick={() => onOpenTranscript(idea.transcriptId)}>Open full transcript: {transcripts.find(item => item.id === idea.transcriptId).title}<ArrowRight size={16} /></button></section>}
      {[['Description', idea.description], ['Problem statement', idea.problem], ['Proposed solution', idea.solution], ['Supporting context', idea.context], ['Follow-up response', idea.followUp], ['Demo idea type', idea.classification]].filter(([, value]) => value).map(([label, value]) => <section key={label}><h3>{label}</h3><p>{value}</p></section>)}
      <section>
        <h3>Priority assessment</h3>
        <p><strong className={`ip-score ${scoreTone(idea.score)}`}>{idea.score}/100</strong> · Configuration v{idea.assessmentVersion}</p>
        <p className="ip-muted">Higher ratings indicate a stronger fit.</p>
        <dl className="ip-breakdown">{idea.assessmentDimensions.map(d => <div key={d.id}><dt>{d.name} <small>({d.weight}%)</small></dt><dd>{idea.ratings[d.id] ?? 50}/100</dd></div>)}</dl>
      </section>
      <section className="ip-callout"><h3>Delivery handoff</h3><p>{idea.jira ? `${idea.jira} is a local demo reference. No Jira ticket was created.` : 'An Admin can add this idea to the demo delivery list. Other ideas remain on the dashboard.'}</p>
        {role === 'Admin' ? <button className="ip-primary" disabled={Boolean(idea.jira)} onClick={() => onPush(idea.id)}><Send size={16} />{idea.jira ? 'Demo Jira reference created' : 'Push to Jira (demo)'}</button> : <p className="ip-muted">Switch to the Admin demo role to try the Jira handoff.</p>}
      </section>
    </dialog>
  )
}

function Matrix({ ideas, dimensions, selected, highlighted, onSelect, xAxis, yAxis, onX, onY }) {
  const active = ideas.find(idea => idea.id === (highlighted || selected))
  const points = ideas.map(idea => {
    const x = 35 + (idea.ratings[xAxis] ?? 50) * 2.45
    const y = 275 - (idea.ratings[yAxis] ?? 50) * 2.4
    // Spread nearby points on a small grid so each rank remains clickable.
    return { idea, rank: idea.displayRank, x, y }
  })
  const placed = []
  for (const point of points) {
    let best = { x: point.x, y: point.y, distance: Infinity }
    for (let y = 47; y <= 263; y += 24) {
      for (let x = 47; x <= 275; x += 24) {
        const distance = (x - point.x) ** 2 + (y - point.y) ** 2
        if (distance < best.distance && !placed.some(p => Math.hypot(p.x - x, p.y - y) < 23)) best = { x, y, distance }
      }
    }
    Object.assign(point, { x: best.x, y: best.y })
    placed.push(point)
  }
  return (
    <section className="ip-matrix-card">
      <h2>Priority matrix</h2><p className="ip-muted">Upper right = stronger fit. Numbers match the list's overall priority rank.</p>
      <div className="ip-legend"><span><i className="green" />80+</span><span><i className="yellow" />70-79</span><span><i className="maroon" />Below 70</span></div>
      <div className="ip-axis">
        <label>Horizontal axis<select value={xAxis} onChange={event => onX(event.target.value)}>{dimensions.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
        <label>Vertical axis<select value={yAxis} onChange={event => onY(event.target.value)}>{dimensions.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
      </div>
      <div className="ip-plot" role="group" aria-label="Ranked idea matrix">
        <svg viewBox="0 0 310 310" aria-hidden="true"><rect x="35" y="35" width="245" height="240" fill="white" stroke="#d4dfef" /><path d="M157 35V275 M35 155H280" stroke="#cfdaeb" strokeDasharray="4 4" /><rect x="158" y="36" width="121" height="118" fill="#eff6ff" /><text x="12" y="40">100</text><text x="20" y="280">0</text><text x="31" y="296">0</text><text x="148" y="296">50</text><text x="268" y="296">100</text></svg>
        {points.map(({ idea, rank, x, y }) => <button key={idea.id} className={`ip-point ${scoreTone(idea.score)} ${idea.id === (highlighted || selected) ? 'is-highlighted' : ''}`} style={{ left: `${x / 3.1}%`, top: `${y / 3.1}%` }} onClick={() => onSelect(idea.id)} aria-label={`Rank ${rank}: ${idea.title}, score ${idea.score}`} aria-pressed={selected === idea.id}>{rank}</button>)}
      </div>
      <p className="ip-muted">{ideas.length} ideas plotted. Nearby points are slightly separated for selection.</p>
      <details><summary>How to read this</summary><p>Axes show dimension ratings from 0 to 100. Rank and color use the overall weighted score, not just these two axes. Select a point to find its row without opening details.</p></details>
      <div className="ip-callout ip-matrix-selection" aria-live="polite">{active ? <><strong>{active.title}</strong><p>Total: {active.score}/100 · X: {active.ratings[xAxis] ?? 50} · Y: {active.ratings[yAxis] ?? 50}</p></> : <p>Select a point or focus a row to inspect its ratings.</p>}</div>
    </section>
  )
}

function Submission({ ideas, active, onSubmit, onCancel, onDraftChange, onViewDuplicate }) {
  const [values, setValues] = useState(emptySubmission)
  const [pending, setPending] = useState(false)
  const [formExpanded, setFormExpanded] = useState(true)
  const [answer, setAnswer] = useState('')
  const [error, setError] = useState('')
  const [answerError, setAnswerError] = useState('')
  const formRef = useRef(null)
  const reviewRef = useRef(null)

  useEffect(() => {
    if (pending && active) reviewRef.current?.focus()
  }, [pending, active])

  function clearDraft() {
    setValues(emptySubmission)
    setPending(false)
    setFormExpanded(true)
    setAnswer('')
    setError('')
    setAnswerError('')
    onDraftChange(false)
  }

  function validateValues() {
    if (!formRef.current.reportValidity()) return false
    const emptyField = ['title', 'description', 'problem', 'solution'].find(key => !values[key].trim())
    if (emptyField) {
      setError('Complete the required fields with more than spaces.')
      formRef.current.elements.namedItem(emptyField).focus()
      return false
    }
    setError('')
    return true
  }

  function submit(event) {
    event.preventDefault()
    if (!validateValues()) return
    setPending(true)
    setFormExpanded(false)
    onDraftChange(true)
    if (pending) reviewRef.current?.focus()
  }

  function finish(followUp) {
    if (!validateValues()) return
    const submission = values
    const classification = classifyIdea(submission)
    clearDraft()
    onSubmit(submission, followUp, classification)
  }
  const duplicates = pending ? findPossibleDuplicates(values, ideas) : []
  const needsContext = !values.context.trim()
  return (
    <div className="ip-form-wrap"><h1>Submit your idea</h1><p className="ip-muted">Capture and compare ideas, then choose which work moves into delivery.</p>
      <div className="ip-card">
        {pending && <div className="ip-submission-summary">
          <div><h2>Your submission</h2><p>{values.title}</p></div>
          <button type="button" className="ip-secondary" aria-expanded={formExpanded} aria-controls="ip-submission-form" onClick={() => { if (!formExpanded || validateValues()) setFormExpanded(!formExpanded) }}>{formExpanded ? 'Collapse form' : 'Edit submission'}</button>
        </div>}
        <form id="ip-submission-form" ref={formRef} hidden={!formExpanded} onSubmit={submit}>
          <p className="ip-muted">Required fields are marked *.</p>
          {[['title', 'Idea title', false], ['description', 'Idea description', true], ['problem', 'Problem statement', true], ['solution', 'Proposed solution', true], ['context', 'Anything else? (optional)', true]].map(([key, label, multiline]) => <label key={key}>{label}{key !== 'context' && ' *'}{multiline ? <textarea name={key} required={key !== 'context'} maxLength={3000} value={values[key]} onChange={event => setValues({ ...values, [key]: event.target.value })} /> : <input name={key} required type="text" maxLength={120} value={values[key]} onChange={event => setValues({ ...values, [key]: event.target.value })} />}</label>)}
          <p className="ip-muted">Add supporting context above. File uploads are not part of this public prototype.</p>
          {error && <p role="alert" className="ip-error">{error}</p>}
          <div className="ip-actions"><button type="button" className="ip-text" onClick={() => setValues(sampleSubmission)}>Auto-fill demo</button><button type="button" className="ip-secondary" onClick={() => { clearDraft(); onCancel() }}>Cancel</button><button className="ip-primary">{pending ? 'Update review' : 'Submit'}<Send size={16} /></button></div>
        </form>
      </div>
      {pending && <section className="ip-card ip-review" aria-labelledby="ip-review-title">
        <h2 id="ip-review-title" ref={reviewRef} tabIndex={-1}>Review your idea</h2>
        <p>Your idea is still a draft. Review these results before adding it to the dashboard.</p>
        <p className="ip-muted">Demo only: matching and classification use simple keyword rules, not live AI. Results update when you edit the form.</p>
        <div className="ip-review-section">
          <h3>Possible duplicate ideas</h3>
          {duplicates.length ? (
            <>
              <p>These ideas share keywords with your submission. Review them before continuing.</p>
              <ul className="ip-review-matches">
                {duplicates.map(idea => <li key={idea.id}><button type="button" className="ip-text" onClick={() => onViewDuplicate(idea.id)}>View {idea.title} on dashboard <ArrowRight size={15} aria-hidden="true" /></button><p>{idea.description}</p></li>)}
              </ul>
            </>
          ) : <p>No possible duplicates found by this keyword check.</p>}
          <p className="ip-muted">This simple check can miss related ideas and does not confirm duplicates.</p>
        </div>
        <div className="ip-review-section">
          <h3>Sample classification</h3>
          <p>Suggested idea type: <b>{classifyIdea(values)}</b></p>
          <p className="ip-muted">This illustrative label is based on keywords and may need review.</p>
        </div>
        {needsContext && <div className="ip-review-section">
          <h3>Additional context</h3>
          <p id="ip-review-question">What would a successful pilot look like, and what access or data constraints should reviewers know about?</p>
          <label htmlFor="ip-review-response">Your response</label>
          <textarea id="ip-review-response" aria-describedby="ip-review-question" maxLength={3000} value={answer} onChange={event => { setAnswer(event.target.value); setAnswerError('') }} />
          <p className="ip-muted">You can continue if you don't know yet.</p>
          {answerError && <p role="alert" className="ip-error">{answerError}</p>}
        </div>}
        <p className="ip-muted">When added, this idea is scored using sample ratings and your saved priority weights. The demo does not use AI to assess the idea.</p>
        <div className="ip-actions">
          {needsContext && <button type="button" className="ip-secondary" onClick={() => finish('Not supplied. Further discovery is needed.')}>Add to dashboard without details</button>}
          <button type="button" className="ip-primary" onClick={() => { if (needsContext && !answer.trim()) { setAnswerError('Add a response or choose to add without details.'); return } finish(needsContext ? answer.trim() : '') }}>Add to dashboard<ArrowRight size={16} aria-hidden="true" /></button>
        </div>
      </section>}
    </div>
  )
}

function Configuration({ dimensions, version, onSave, onReassess, onBack }) {
  const [draft, setDraft] = useState(() => dimensions.map(d => ({ ...d })))
  const [error, setError] = useState('')
  const total = draft.reduce((sum, d) => sum + Number(d.weight), 0)
  const dirty = JSON.stringify(draft) !== JSON.stringify(dimensions)
  function change(id, key, value) { setDraft(current => current.map(d => d.id === id ? { ...d, [key]: value } : d)) }
  return (
    <div className="ip-config-wrap">
      <button className="ip-text" onClick={onBack}><ArrowLeft size={16} />Dashboard</button><p className="ip-kicker">Admin controls</p>
      <h1>Priority Configuration</h1><p>Define what matters to your team. Edit dimensions, scoring instructions, and weights as priorities change.</p>
      <p className="ip-muted">Saved configuration: v{version}. Changes last until this prototype is refreshed or reset.</p>
      <form className="ip-config" onSubmit={event => { event.preventDefault(); const message = validateDimensions(draft); setError(message); if (!message) onSave(draft.map(d => ({ ...d }))) }}>
        <header className="ip-line"><h2>Scoring weights</h2><strong className={Math.abs(total - 100) < 0.001 ? 'ip-valid' : 'ip-error'}>Total: {total}%</strong></header>
        <div className="ip-config-dimensions">
        {draft.map((d, index) => <fieldset key={d.id}><legend className="sr-only">Dimension {index + 1}</legend>
          <h3>Dimension {index + 1}</h3>
          <div className="ip-config-fields">
          <label><span>Dimension {index + 1} name</span><input required value={d.name} maxLength={70} onChange={event => change(d.id, 'name', event.target.value)} /></label>
          <label><span>Description</span><textarea required value={d.description} onChange={event => change(d.id, 'description', event.target.value)} /></label>
          <label><span>Scoring instructions and OKRs</span><textarea required value={d.instructions} onChange={event => change(d.id, 'instructions', event.target.value)} /></label>
          <label><span>Weight for {d.name}</span><input type="number" min="0" max="100" step="1" required value={d.weight} onChange={event => change(d.id, 'weight', event.target.value === '' ? '' : Number(event.target.value))} /></label>
          </div>
          {index >= 2 && <button type="button" className="ip-text ip-danger" onClick={() => setDraft(current => current.filter(item => item.id !== d.id))}>Remove dimension {index + 1}</button>}
        </fieldset>)}
        </div>
        {error && <p role="alert" className="ip-error">{error}</p>}
        <div className="ip-actions"><button type="button" className="ip-secondary" disabled={draft.length >= 6} onClick={() => setDraft(current => [...current, { id: crypto.randomUUID(), name: '', description: '', instructions: '', weight: 0 }])}><Plus size={16} />Add dimension</button><button className="ip-primary" disabled={!dirty}>Save configuration</button></div>
      </form>
      <section className="ip-card"><h2>Reassess ideas</h2><p>Saving does not change existing scores. Apply the saved weights explicitly to compare a new ranking. New dimensions receive a neutral rating of 50. Instructions are explanatory and are not processed by AI.</p><button className="ip-secondary" disabled={dirty} onClick={onReassess}>Reassess with saved configuration</button>{dirty && <p className="ip-muted">Save your changes before reassessing.</p>}</section>
    </div>
  )
}

export default function IdeaPipeline() {
  useEffect(() => {
    const previousTitle = document.title
    document.title = `${aiIntake.title} Prototype | Jamie Arlin`
    return () => { document.title = previousTitle }
  }, [])
  const [ideas, setIdeas] = useState(initialIdeas)
  const [dimensions, setDimensions] = useState(initialDimensions)
  const [version, setVersion] = useState(1)
  const [view, setView] = useState('Dashboard')
  const [role, setRole] = useState('Admin')
  const [account, setAccount] = useState(false)
  const [search, setSearch] = useState('')
  const [jiraFilter, setJiraFilter] = useState('all')
  const [matrix, setMatrix] = useState(true)
  const [selected, setSelected] = useState(null)
  const [highlighted, setHighlighted] = useState(null)
  const [detail, setDetail] = useState(null)
  const [xAxis, setX] = useState('feasibility')
  const [yAxis, setY] = useState('value')
  const [notice, setNotice] = useState('')
  const [submissionNotice, setSubmissionNotice] = useState(false)
  const [selectedTranscript, setSelectedTranscript] = useState(null)
  const [hasSubmissionDraft, setHasSubmissionDraft] = useState(false)
  const [submissionKey, setSubmissionKey] = useState(0)
  const [addedIdea, setAddedIdea] = useState(null)
  const rowRefs = useRef(new Map())
  const pendingScroll = useRef(null)
  const accountRef = useRef(null)
  const accountButton = useRef(null)
  useEffect(() => {
    if (!account) return
    const outside = event => { if (!accountRef.current?.contains(event.target)) setAccount(false) }
    const escape = event => { if (event.key === 'Escape') { setAccount(false); accountButton.current?.focus() } }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape) }
  }, [account])
  useEffect(() => {
    if (view !== 'Dashboard' || !pendingScroll.current) return
    const row = rowRefs.current.get(pendingScroll.current)
    if (!row) return
    pendingScroll.current = null
    row.focus({ preventScroll: true })
    row.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' })
  }, [addedIdea, view])
  const navigate = next => { setView(next); setAccount(false); setDetail(null); window.scrollTo({ top: 0, behavior: 'instant' }) }
  const ranked = rankIdeas(ideas)
  const filtered = ranked.filter(idea => [idea.title, idea.description, idea.owner, idea.department].join(' ').toLowerCase().includes(search.toLowerCase()) && (view !== 'Deliveries' || idea.jira) && (jiraFilter === 'all' || (jiraFilter === 'sent' ? idea.jira : !idea.jira)))
  const detailIdea = ideas.find(idea => idea.id === detail)
  const axisDimensions = [...new Map(ideas.flatMap(idea => idea.assessmentDimensions).map(d => [d.id, d])).values()]
  function push(id) {
    if (role !== 'Admin') return
    setIdeas(current => current.map(idea => idea.id === id && !idea.jira ? { ...idea, jira: `DEMO-${100 + current.findIndex(item => item.id === id) + 1}` } : idea))
    setNotice('Demo Jira reference created in this session. No external ticket was created.')
  }
  function submit(values, followUp, classification) {
    const ratings = createSampleRatings(dimensions)
    const idea = { id: crypto.randomUUID(), ...values, owner: 'Demo submitter', ratings, score: weightedScore(ratings, dimensions), assessmentDimensions: dimensions, assessmentVersion: version, jira: null, followUp, classification }
    pendingScroll.current = idea.id
    setIdeas(current => [...current, idea]); setSearch(''); setJiraFilter('all'); setSelected(idea.id); setAddedIdea(idea.id); navigate('Dashboard')
    setNotice(`"${idea.title.trim()}" added and scored using sample ratings and saved priority configuration v${version}.`)
    setSubmissionNotice(true)
  }
  function viewTranscriptIdea(id) {
    setSearch(''); setJiraFilter('all'); setSelected(id); navigate('Dashboard'); setDetail(id)
  }
  function openTranscript(id) {
    setSelectedTranscript(id); navigate('Transcripts')
  }
  function exportCsv() {
    const cell = value => `"${String(value).replace(/^[=+\-@\t\r]/, "'$&").replaceAll('"', '""')}"`
    const csv = [['Rank', 'Idea', 'Score', 'Owner', 'Demo Jira'], ...filtered.map(idea => [ranked.findIndex(item => item.id === idea.id) + 1, idea.title, idea.score, idea.owner, idea.jira || 'Not sent'])].map(row => row.map(cell).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'idea-pipeline-sample.csv'; anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 1000)
    setNotice('Exported the filtered list.')
  }
  function reset() {
    setSelectedTranscript(null)
    setHasSubmissionDraft(false); setSubmissionKey(current => current + 1); setAddedIdea(null); pendingScroll.current = null
    setIdeas(initialIdeas()); setDimensions(initialDimensions); setVersion(1); setSearch(''); setJiraFilter('all'); setSelected(null); setHighlighted(null); setX('feasibility'); setY('value'); setMatrix(true); setRole('Admin'); navigate('Dashboard'); setNotice('Prototype reset.')
  }
  return (
    <div className="idea-pipeline" onClickCapture={event => { if (submissionNotice && !event.target.closest('.ip-notice')) { setNotice(''); setSubmissionNotice(false) } }}>
      <div className="ip-demo-bar"><Link to="/prototypes"><ArrowLeft size={14} />All prototypes</Link><span>Demo · Resets on refresh</span><button onClick={reset}><RotateCcw size={14} />Reset demo</button></div>
      <PrototypeGuide instruction={detail ? 'Review the idea details, then use Push to Jira (demo) to add it to deliveries.' : view === 'Transcripts' ? 'Open a transcript in its card, then select View idea on dashboard.' : view === 'Submission' ? 'Complete the form, then review possible duplicates and the sample classification before adding your idea to the dashboard.' : view === 'Priorities' ? 'Edit the priority weights and save, then reassess ideas with the saved configuration.' : view === 'Deliveries' ? 'Select an idea to review its delivery handoff, or return to Dashboard.' : 'Select a numbered point or idea title to review an idea. Use Matrix to hide the chart, or select Transcripts to explore meeting sources.'} />
      <header className="ip-topbar">
        <button className="ip-brand" onClick={() => navigate('Dashboard')}><Layers3 size={21} />{aiIntake.title}</button>
        <nav aria-label={`${aiIntake.title} pages`}>{['Dashboard', 'Deliveries', 'Transcripts'].map(item => <button key={item} aria-current={view === item ? 'page' : undefined} onClick={() => { if (item === 'Transcripts') setSelectedTranscript(null); navigate(item) }}>{item}</button>)}</nav>
        <div className="ip-top-actions"><button className="ip-primary" onClick={() => navigate('Submission')}><Plus size={16} />New Submission</button>
          <div className="ip-account" ref={accountRef} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setAccount(false) }}>
            <button ref={accountButton} aria-expanded={account} aria-controls="ip-account-panel" onClick={() => setAccount(!account)}><UserRound size={17} />Account<ChevronDown size={14} /></button>
            {account && <div id="ip-account-panel" className="ip-account-panel"><label>Demo role<select value={role} onChange={event => { setRole(event.target.value); if (view === 'Priorities') navigate('Dashboard') }}><option>Admin</option><option>Reviewer</option></select></label>{role === 'Admin' && <button onClick={() => navigate('Priorities')}>Priority configuration</button>}<Link to="/projects/ai-intake-prioritization">Read the case study</Link></div>}
          </div>
        </div>
      </header>
      <div className="ip-notice" role="status">{notice}</div>
      <div className="ip-main">
        <div hidden={view !== 'Submission'}><Submission key={submissionKey} active={view === 'Submission'} ideas={ideas} onSubmit={submit} onCancel={() => navigate('Dashboard')} onDraftChange={setHasSubmissionDraft} onViewDuplicate={id => { setNotice(''); viewTranscriptIdea(id) }} /></div>
        {view === 'Transcripts' ? <Transcripts selected={selectedTranscript} onOpen={setSelectedTranscript} onViewIdea={viewTranscriptIdea} /> : view === 'Submission' ? null : view === 'Priorities' && role === 'Admin' ? <Configuration dimensions={dimensions} version={version} onBack={() => navigate('Dashboard')} onSave={draft => { setDimensions(draft); setVersion(current => current + 1); setNotice(`Configuration v${version + 1} saved. Existing scores are unchanged until you reassess.`) }} onReassess={() => {
          setIdeas(current => current.map(idea => ({ ...idea, ratings: Object.fromEntries(dimensions.map(d => [d.id, idea.ratings[d.id] ?? 50])), score: weightedScore(idea.ratings, dimensions), assessmentDimensions: dimensions, assessmentVersion: version })))
          if (!dimensions.some(d => d.id === xAxis)) setX(dimensions[0].id)
          if (!dimensions.some(d => d.id === yAxis)) setY(dimensions[1].id)
          setNotice(`Ideas reassessed with configuration v${version}.`)
        }} /> : <>
          {view === 'Dashboard' && hasSubmissionDraft && <div className="ip-draft-notice"><p>Your submission is still a draft. It has not been added to the dashboard.</p><button className="ip-secondary" onClick={() => navigate('Submission')}>Return to draft</button></div>}
          <div className="ip-heading"><div><h1>{view === 'Dashboard' ? 'Ideas' : view}</h1><p>{view === 'Deliveries' ? 'Ideas added to the demo delivery list.' : 'Ranked by priority. Review ideas for delivery.'}</p></div><div className="ip-actions"><button className="ip-secondary" onClick={exportCsv}><Download size={15} />Export CSV</button>{role === 'Admin' && <button className="ip-secondary" onClick={() => navigate('Priorities')}>Priorities</button>}</div></div>
          <p className="ip-summary">{ideas.length} ideas · {ideas.filter(idea => idea.jira).length} submitted to demo Jira · {ideas.filter(idea => !idea.jira).length} not submitted</p>
          <div className="ip-toolbar"><label>Search ideas<input type="search" placeholder="Search title, context, or owner" value={search} onChange={event => setSearch(event.target.value)} /></label><label>Jira status<select value={jiraFilter} onChange={event => setJiraFilter(event.target.value)}><option value="all">All ideas</option><option value="sent">Submitted</option><option value="unsent">Not submitted</option></select></label>{view === 'Dashboard' && <button className="ip-switch-label" role="switch" aria-checked={matrix} aria-controls="ip-matrix-panel" onClick={() => setMatrix(!matrix)}>Matrix<span className={`ip-switch ${matrix ? 'is-on' : ''}`} /></button>}</div>
          <div className={`ip-workspace ${matrix && view === 'Dashboard' ? '' : 'is-collapsed'}`}>
            <div id="ip-matrix-panel" className="ip-matrix-panel" inert={matrix && view === 'Dashboard' ? undefined : ''} aria-hidden={!matrix || view !== 'Dashboard'}><div><Matrix ideas={filtered.map(idea => ({ ...idea, displayRank: ranked.findIndex(item => item.id === idea.id) + 1 }))} dimensions={axisDimensions} selected={selected} highlighted={highlighted} xAxis={xAxis} yAxis={yAxis} onX={setX} onY={setY} onSelect={id => { setSelected(id); const row = rowRefs.current.get(id); row?.focus({ preventScroll: true }); row?.scrollIntoView({ block: 'nearest', behavior: 'instant' }) }} /></div></div>
            <section className="ip-table-card" aria-label="Ranked ideas"><div className="ip-table-scroll"><table><thead><tr><th>Rank</th><th>Idea</th><th>Score</th><th>Jira</th><th>Owner</th></tr></thead><tbody>
              {filtered.map(idea => <tr key={idea.id} ref={element => { if (element) rowRefs.current.set(idea.id, element); else rowRefs.current.delete(idea.id) }} tabIndex={0} className={selected === idea.id ? 'is-selected' : ''} onMouseEnter={() => setHighlighted(idea.id)} onMouseLeave={() => setHighlighted(null)} onFocus={() => setHighlighted(idea.id)} onBlur={() => setHighlighted(null)}><td>{ranked.findIndex(item => item.id === idea.id) + 1}</td><td><button className="ip-idea-title" onClick={() => { setSelected(idea.id); setDetail(idea.id) }}>{idea.title}</button><p>{idea.description}</p>{idea.id === addedIdea && <small>Scored with sample ratings and saved priority weights</small>}{idea.department && <small>{idea.department}</small>}{idea.transcriptId && <button className="ip-transcript-link" aria-label={`View transcript for ${idea.title}`} onClick={() => openTranscript(idea.transcriptId)}>View transcript</button>}</td><td><strong className={`ip-score ${scoreTone(idea.score)}`}>{idea.score}</strong>/100<small>Configuration v{idea.assessmentVersion}</small></td><td>{idea.jira ? <button className="ip-jira-link" aria-label={`View demo Jira reference ${idea.jira} for ${idea.title}`} onClick={() => { setSelected(idea.id); setDetail(idea.id) }}>{idea.jira}</button> : 'Not sent'}</td><td>{idea.owner}</td></tr>)}
            </tbody></table></div>{!filtered.length && <div className="ip-empty"><h2>{view === 'Deliveries' && !ideas.some(idea => idea.jira) ? 'No ideas sent to delivery yet' : 'No matching ideas'}</h2><p>{view === 'Deliveries' ? 'Open an idea on the dashboard and try the Admin demo Jira action.' : 'Try a different search or Jira status.'}</p><button className="ip-secondary" onClick={() => { setSearch(''); setJiraFilter('all'); if (view === 'Deliveries') navigate('Dashboard') }}>{view === 'Deliveries' ? 'Go to dashboard' : 'Clear filters'}</button></div>}</section>
          </div>
        </>}
      </div>
      {detailIdea && <IdeaDetail idea={detailIdea} role={role} onClose={() => setDetail(null)} onPush={push} onOpenTranscript={openTranscript} />}
    </div>
  )
}
