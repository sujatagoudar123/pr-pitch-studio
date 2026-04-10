import { useState, useRef, useCallback } from 'react'
import { validateField, validateAll } from './lib/validation'
import { generatePitch, scorePitch } from './lib/api'
import PitchForm from './components/PitchForm'
import PitchOutput from './components/PitchOutput'
import ScorePanel from './components/ScorePanel'
import Header from './components/Header'
import './index.css'

const INITIAL_FORM = {
  journalistName: '',
  journalistEmail: '',
  outlet: '',
  journalistBeat: '',
  pressRelease: '',
}

export default function App() {
  const [form, setForm] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})

  const [toneA, setToneA] = useState('')
  const [toneB, setToneB] = useState('')
  const [activeTab, setActiveTab] = useState('A')
  const [generating, setGenerating] = useState(false)
  const [generatingTone, setGeneratingTone] = useState(null)

  const [scoreData, setScoreData] = useState(null)
  const [scoring, setScoring] = useState(false)
  const [scoreError, setScoreError] = useState(null)

  const [globalError, setGlobalError] = useState(null)
  const abortRef = useRef(null)

  const handleChange = useCallback((field, value) => {
    setForm((f) => ({ ...f, [field]: value }))
    if (touched[field]) {
      const err = validateField(field, value)
      setErrors((e) => ({ ...e, [field]: err }))
    }
  }, [touched])

  const handleBlur = useCallback((field) => {
    setTouched((t) => ({ ...t, [field]: true }))
    const err = validateField(field, form[field])
    setErrors((e) => ({ ...e, [field]: err }))
  }, [form])

  const handleGenerate = useCallback(async () => {
    const allTouched = Object.keys(INITIAL_FORM).reduce((a, k) => ({ ...a, [k]: true }), {})
    setTouched(allTouched)
    const errs = validateAll(form)
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    setGlobalError(null)
    setToneA('')
    setToneB('')
    setScoreData(null)
    setScoreError(null)
    setGenerating(true)
    setActiveTab('A')

    if (abortRef.current) abortRef.current.abort()
    const controller = new AbortController()
    abortRef.current = controller

    try {
      setGeneratingTone('A')
      await generatePitch(
        { ...form, tone: 'professional' },
        (chunk) => setToneA(chunk),
        controller.signal
      )
      setGeneratingTone('B')
      await generatePitch(
        { ...form, tone: 'conversational' },
        (chunk) => setToneB(chunk),
        controller.signal
      )
    } catch (err) {
      if (err.name !== 'AbortError') {
        setGlobalError(err.message || 'Something went wrong. Please try again.')
      }
    } finally {
      setGenerating(false)
      setGeneratingTone(null)
    }
  }, [form])

  const handleScore = useCallback(async () => {
    const activePitch = activeTab === 'A' ? toneA : toneB
    if (!activePitch) return
    setScoring(true)
    setScoreData(null)
    setScoreError(null)
    try {
      const data = await scorePitch({
        pitch: activePitch,
        journalistBeat: form.journalistBeat,
        outlet: form.outlet,
      })
      setScoreData(data)
    } catch (err) {
      setScoreError(err.message || 'Scoring failed. Please try again.')
    } finally {
      setScoring(false)
    }
  }, [activeTab, toneA, toneB, form.journalistBeat, form.outlet])

  const handleClear = useCallback(() => {
    setForm(INITIAL_FORM)
    setErrors({})
    setTouched({})
    setToneA('')
    setToneB('')
    setScoreData(null)
    setScoreError(null)
    setGlobalError(null)
    if (abortRef.current) abortRef.current.abort()
  }, [])

  const activePitch = activeTab === 'A' ? toneA : toneB
  const hasOutput = toneA || toneB

  return (
    <div className="app-root">
      <div className="bg-grid" />
      <div className="bg-glow" />
      <Header />
      <main className="main-layout">
        <section className="left-panel">
          <PitchForm
            form={form}
            errors={errors}
            touched={touched}
            onChange={handleChange}
            onBlur={handleBlur}
            onGenerate={handleGenerate}
            onClear={handleClear}
            generating={generating}
            hasOutput={hasOutput}
          />
          {globalError && (
            <div className="global-error">
              <span className="error-icon">!</span>
              {globalError}
            </div>
          )}
        </section>

        <section className="right-panel">
          {!hasOutput && !generating ? (
            <div className="empty-state">
              <div className="empty-icon">
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                  <rect x="4" y="6" width="24" height="20" rx="3" stroke="currentColor" strokeWidth="1.5" />
                  <line x1="9" y1="12" x2="23" y2="12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  <line x1="9" y1="16" x2="23" y2="16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  <line x1="9" y1="20" x2="17" y2="20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </div>
              <p className="empty-title">Your pitch will appear here</p>
              <p className="empty-sub">Fill in the form and click Generate Pitches to create two tonal variants with AI</p>
            </div>
          ) : (
            <>
              <PitchOutput
                toneA={toneA}
                toneB={toneB}
                activeTab={activeTab}
                onTabChange={(t) => { setActiveTab(t); setScoreData(null); setScoreError(null) }}
                generating={generating}
                generatingTone={generatingTone}
                onScore={handleScore}
                scoring={scoring}
              />
              {(scoreData || scoring || scoreError) && (
                <ScorePanel
                  data={scoreData}
                  loading={scoring}
                  error={scoreError}
                />
              )}
            </>
          )}
        </section>
      </main>
    </div>
  )
}
