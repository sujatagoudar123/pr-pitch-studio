function ScoreRing({ score }) {
  const pct = (score / 10) * 100
  const r = 28
  const circ = 2 * Math.PI * r
  const offset = circ - (pct / 100) * circ
  const color = score >= 8 ? '#22c55e' : score >= 6 ? '#f59e0b' : '#ef4444'

  return (
    <svg width="72" height="72" viewBox="0 0 72 72" className="score-ring">
      <circle cx="36" cy="36" r={r} fill="none" stroke="currentColor" strokeWidth="4" className="ring-bg" />
      <circle
        cx="36" cy="36" r={r} fill="none"
        stroke={color} strokeWidth="4"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform="rotate(-90 36 36)"
        className="ring-progress"
      />
      <text x="36" y="40" textAnchor="middle" fontSize="18" fontWeight="600" fill={color} className="ring-text">
        {score}
      </text>
    </svg>
  )
}

function DimensionBar({ label, score, comment }) {
  const pct = (score / 10) * 100
  const color = score >= 8 ? 'bar-green' : score >= 6 ? 'bar-amber' : 'bar-red'
  return (
    <div className="dim-row">
      <div className="dim-header">
        <span className="dim-label">{label}</span>
        <span className="dim-score">{score}/10</span>
      </div>
      <div className="dim-track">
        <div className={`dim-fill ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <p className="dim-comment">{comment}</p>
    </div>
  )
}

const DIM_LABELS = {
  subjectLine: 'Subject Line',
  hook: 'Opening Hook',
  relevance: 'Beat Relevance',
  clarity: 'Clarity & Brevity',
  callToAction: 'Call to Action',
}

function verdictClass(verdict) {
  if (!verdict) return ''
  const v = verdict.toLowerCase()
  if (v.includes('strong')) return 'verdict-green'
  if (v.includes('send')) return 'verdict-amber'
  return 'verdict-red'
}

export default function ScorePanel({ data, loading, error }) {
  if (loading) {
    return (
      <div className="score-panel score-loading">
        <div className="score-load-inner">
          <div className="spinner spinner-lg" />
          <p>Analysing pitch quality...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="score-panel score-error-panel">
        <span className="error-icon">!</span>
        <p>{error}</p>
      </div>
    )
  }

  if (!data) return null

  return (
    <div className="score-panel">
      <div className="score-panel-header">
        <div className="score-left">
          <ScoreRing score={data.overallScore} />
          <div className="score-meta">
            <p className="score-headline">Pitch Score</p>
            <span className={`verdict-badge ${verdictClass(data.verdict)}`}>{data.verdict}</span>
          </div>
        </div>
        <div className="score-highlights">
          <div className="highlight-card highlight-strength">
            <span className="hl-icon">↑</span>
            <div>
              <p className="hl-label">Strength</p>
              <p className="hl-text">{data.topStrength}</p>
            </div>
          </div>
          <div className="highlight-card highlight-weakness">
            <span className="hl-icon">↓</span>
            <div>
              <p className="hl-label">Biggest weakness</p>
              <p className="hl-text">{data.topWeakness}</p>
            </div>
          </div>
        </div>
      </div>

      {data.dimensions && (
        <div className="dim-section">
          <p className="dim-section-title">Dimension breakdown</p>
          {Object.entries(data.dimensions).map(([key, val]) => (
            <DimensionBar
              key={key}
              label={DIM_LABELS[key] || key}
              score={val.score}
              comment={val.comment}
            />
          ))}
        </div>
      )}

      {(data.improvedSubjectLine || data.improvedOpening) && (
        <div className="suggestions-section">
          <p className="dim-section-title">Suggested improvements</p>
          {data.improvedSubjectLine && (
            <div className="suggestion-card">
              <span className="sug-label">Better subject line</span>
              <p className="sug-text">"{data.improvedSubjectLine}"</p>
            </div>
          )}
          {data.improvedOpening && (
            <div className="suggestion-card">
              <span className="sug-label">Stronger opening</span>
              <p className="sug-text">"{data.improvedOpening}"</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
