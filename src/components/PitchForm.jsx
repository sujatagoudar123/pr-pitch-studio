import { useRef } from 'react'

function Field({ label, hint, error, touched, children, required }) {
  return (
    <div className={`field-group ${error && touched ? 'field-error' : ''} ${!error && touched ? 'field-ok' : ''}`}>
      <label className="field-label">
        {label}
        {required && <span className="required-star">*</span>}
        {hint && <span className="field-hint">{hint}</span>}
      </label>
      {children}
      {error && touched && (
        <p className="error-msg">
          <span className="error-dot" />
          {error}
        </p>
      )}
      {!error && touched && (
        <p className="ok-msg">
          <span className="ok-dot" />
          Looks good
        </p>
      )}
    </div>
  )
}

export default function PitchForm({
  form, errors, touched, onChange, onBlur, onGenerate, onClear, generating, hasOutput
}) {
  const fileRef = useRef(null)

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText()
      onChange('pressRelease', text)
    } catch {
      fileRef.current?.click()
    }
  }

  const handleFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => onChange('pressRelease', ev.target.result)
    reader.readAsText(file)
  }

  const allValid = !Object.values(errors).some(Boolean) &&
    form.journalistName && form.journalistEmail && form.outlet && form.journalistBeat && form.pressRelease

  return (
    <div className="pitch-form">
      <div className="form-header">
        <h2 className="form-title">Journalist Details</h2>
        <p className="form-sub">All fields are validated before generating</p>
      </div>

      <div className="field-row-2">
        <Field label="Full Name" required error={errors.journalistName} touched={touched.journalistName}>
          <input
            className="input"
            type="text"
            placeholder="Sarah Chen"
            value={form.journalistName}
            onChange={(e) => onChange('journalistName', e.target.value)}
            onBlur={() => onBlur('journalistName')}
          />
        </Field>
        <Field label="Work Email" required error={errors.journalistEmail} touched={touched.journalistEmail}>
          <input
            className="input"
            type="email"
            placeholder="sarah@techcrunch.com"
            value={form.journalistEmail}
            onChange={(e) => onChange('journalistEmail', e.target.value)}
            onBlur={() => onBlur('journalistEmail')}
          />
        </Field>
      </div>

      <Field label="Publication / Outlet" required error={errors.outlet} touched={touched.outlet}>
        <input
          className="input"
          type="text"
          placeholder="TechCrunch, Forbes, Reuters..."
          value={form.outlet}
          onChange={(e) => onChange('outlet', e.target.value)}
          onBlur={() => onBlur('outlet')}
        />
      </Field>

      <Field
        label="Journalist's Beat"
        hint="What topics do they cover?"
        required
        error={errors.journalistBeat}
        touched={touched.journalistBeat}
      >
        <input
          className="input"
          type="text"
          placeholder="AI startups, enterprise SaaS, B2B technology"
          value={form.journalistBeat}
          onChange={(e) => onChange('journalistBeat', e.target.value)}
          onBlur={() => onBlur('journalistBeat')}
        />
      </Field>

      <div className="form-divider" />

      <div className="form-header" style={{ marginTop: 0 }}>
        <h2 className="form-title">Press Release</h2>
        <p className="form-sub">Paste text or upload a .txt file</p>
      </div>

      <Field
        label="Press Release Content"
        hint="Min. 150 characters"
        required
        error={errors.pressRelease}
        touched={touched.pressRelease}
      >
        <div className="textarea-wrapper">
          <textarea
            className="textarea"
            rows={8}
            placeholder="Paste your full press release here. Include the headline, key facts, quotes, and company boilerplate for best results..."
            value={form.pressRelease}
            onChange={(e) => onChange('pressRelease', e.target.value)}
            onBlur={() => onBlur('pressRelease')}
          />
          <div className="textarea-actions">
            <button className="btn-ghost-sm" type="button" onClick={handlePaste}>
              Paste from clipboard
            </button>
            <button className="btn-ghost-sm" type="button" onClick={() => fileRef.current?.click()}>
              Upload .txt
            </button>
            {form.pressRelease && (
              <span className="char-count">{form.pressRelease.length} chars</span>
            )}
          </div>
        </div>
        <input ref={fileRef} type="file" accept=".txt" style={{ display: 'none' }} onChange={handleFile} />
      </Field>

      <div className="form-actions">
        <button
          className={`btn-primary ${generating ? 'btn-loading' : ''} ${allValid ? 'btn-ready' : ''}`}
          onClick={onGenerate}
          disabled={generating}
        >
          {generating ? (
            <>
              <span className="spinner" />
              Generating pitches...
            </>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M8 1l1.8 3.6L14 5.5l-3 2.9.7 4.1L8 10.4 4.3 12.5l.7-4.1L2 5.5l4.2-.9z" fill="currentColor"/>
              </svg>
              Generate 2 Pitch Variants
            </>
          )}
        </button>
        {hasOutput && (
          <button className="btn-ghost" type="button" onClick={onClear}>
            Clear all
          </button>
        )}
      </div>

      <p className="form-disclaimer">
        Inputs are validated client-side before any API call. Emails are checked for format and domain. No data is stored.
      </p>
    </div>
  )
}
