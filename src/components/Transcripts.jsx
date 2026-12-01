import { ArrowRight, FileText } from 'lucide-react'
import { transcripts } from '../data/transcripts'

export function Transcripts({ selected, onOpen, onViewIdea }) {
  return (
    <div className="ip-transcripts">
      <h1>Transcripts</h1>
      <p>Meeting ideas are added to the dashboard automatically. Open a transcript to see where an idea came from.</p>
      <div className="ip-transcript-list">
        {transcripts.map(item => <section className="ip-card" key={item.id}>
          <FileText size={24} aria-hidden="true" />
          <h2>{item.title}</h2>
          <p className="ip-muted">{item.engagement} · {item.date}</p>
          <p className="ip-transcript-summary">{item.summary}</p>
          <details className="ip-transcript-details" open={selected === item.id} onToggle={event => {
            if (event.currentTarget.open !== (selected === item.id)) onOpen(event.currentTarget.open ? item.id : null)
          }}>
            <summary>Full transcript: {item.title}</summary>
            {item.entries.map(entry => <section className="ip-transcript-entry" key={entry.time}><strong>{entry.time} · {entry.speaker}</strong><p>{entry.text}</p></section>)}
          </details>
          <a href="#/prototypes/idea-pipeline" className="ip-text" onClick={event => { event.preventDefault(); onViewIdea(`transcript-${item.id}`) }}>View idea on dashboard<ArrowRight size={16} /></a>
        </section>)}
      </div>
    </div>
  )
}
