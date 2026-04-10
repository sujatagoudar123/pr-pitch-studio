import { useState } from 'react'

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {}
  }
  return (
    <button className="btn-copy" onClick={handleCopy} title="Copy to clipboard">
      {copied ? (
        <>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M2 7l3.5 3.5L12 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Copied
        </>
      ) : (
        <>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <rect x="4" y="4" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.3"/>
            <path d="M2 10V2h8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
          </svg>
          Copy
        </>
      )}
    </button>
  )
}

function PitchText({ text, isStreaming }) {
  if (!text && isStreaming) {
    return (
      <div className="pitch-skeleton">
        <div className="skel-line skel-short" />
        <div className="skel-line" />
        <div className="skel-line skel-med" />
        <div className="skel-gap" />
        <div className="skel-line" />
        <div className="skel-line skel-med" />
        <div className="skel-line skel-long" />
      </div>
    )
  }

  if (!text) return null

  const lines = text.split('\n')
  const subjectLine = lines[0]?.startsWith('SUBJECT:') ? lines[0] : null
  const bodyLines = subjectLine ? lines.slice(1) : lines

  return (
    <div className="pitch-text">
      {subjectLine && (
        <div className="subject-line">
          <span className="subject-label">Subject</span>
          <span className="subject-text">{subjectLine.replace('SUBJECT:', '').trim()}</span>
        </div>
      )}
      <div className="pitch-body">
        {bodyLines.join('\n').trim()}
        {isStreaming && <span className="cursor-blink">|</span>}
      </div>
    </div>
  )
}

export default function PitchOutput({
  toneA, toneB, activeTab, onTabChange,
  generating, generatingTone, onScore, scoring
}) {
  const activePitch = activeTab === 'A' ? toneA : toneB
  const isStreamingA = generating && (generatingTone === 'A' || (!toneA && !toneB))
  const isStreamingB = generating && generatingTone === 'B'
  const isStreamingActive = activeTab === 'A' ? isStreamingA : isStreamingB
  const canScore = !generating && activePitch && activePitch.length > 50

  return (
    <div className="output-panel">
      <div className="output-header">
        <div className="tab-group">
          <button
            className={`tab-btn ${activeTab === 'A' ? 'tab-active' : ''}`}
            onClick={() => onTabChange('A')}
          >
            <span className="tab-tone-label">Professional</span>
            {isStreamingA && <span className="tab-streaming-dot" />}
            {toneA && !isStreamingA && <span className="tab-done-dot" />}
          </button>
          <button
            className={`tab-btn ${activeTab === 'B' ? 'tab-active' : ''}`}
            onClick={() => onTabChange('B')}
            disabled={!toneB && generating && generatingTone === 'A'}
          >
            <span className="tab-tone-label">Conversational</span>
            {isStreamingB && <span className="tab-streaming-dot" />}
            {toneB && !isStreamingB && <span className="tab-done-dot" />}
          </button>
        </div>

        <div className="output-actions">
          {activePitch && !isStreamingActive && (
            <CopyButton text={activePitch} />
          )}
          {canScore && (
            <button
              className={`btn-score ${scoring ? 'btn-loading' : ''}`}
              onClick={onScore}
              disabled={scoring}
            >
              {scoring ? (
                <><span className="spinner spinner-dark" />Scoring...</>
              ) : (
                <>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M7 1l1.5 3 3.3.5-2.4 2.3.6 3.2L7 8.5 4 10l.6-3.2L2.2 4.5 5.5 4z" fill="currentColor"/>
                  </svg>
                  Score this pitch
                </>
              )}
            </button>
          )}
        </div>
      </div>

      <div className="output-body">
        {activeTab === 'A' && (
          <PitchText text={toneA} isStreaming={isStreamingA} />
        )}
        {activeTab === 'B' && (
          <PitchText text={toneB} isStreaming={isStreamingB || (!toneB && generating && generatingTone === 'B')} />
        )}
        {activeTab === 'B' && !toneB && !generating && toneA && (
          <div className="tab-waiting">
            <span className="spinner" />
            Generating conversational variant...
          </div>
        )}
      </div>
    </div>
  )
}
