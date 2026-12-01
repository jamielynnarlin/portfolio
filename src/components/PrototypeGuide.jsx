import { useState } from 'react'
import './PrototypeGuide.css'

export default function PrototypeGuide({ instruction }) {
  const [enabled, setEnabled] = useState(() => localStorage.getItem('portfolio-prototype-guide') !== 'off')

  function toggle(event) {
    const next = event.target.checked
    localStorage.setItem('portfolio-prototype-guide', next ? 'on' : 'off')
    setEnabled(next)
  }

  return (
    <aside className="prototype-guide" aria-label="Guided tutorial">
      <label><input type="checkbox" checked={enabled} onChange={toggle} /> Guided tutorial</label>
      {enabled && <p aria-live="polite">{instruction}</p>}
    </aside>
  )
}
