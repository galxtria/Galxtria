import { ContactsFooter } from './ContactsFooter.jsx'

export function CookiePolicyPage({ onNavigate }) {
  return (
    <div>
      <div className="g-subpage">
        <div className="g-subpage-inner" style={{ maxWidth: 740 }}>
          <button type="button" className="g-back-btn" onClick={() => onNavigate('/')}>
            ← Back to index
          </button>

          <div className="g-project-header">
            <h1 className="g-project-h1">Zero Tracking Policy</h1>
            <span className="g-project-meta">Updated 2026</span>
          </div>

          <div className="g-project-section-block" style={{ marginTop: 32 }}>
            <p className="g-project-label">No tracking cookies</p>
            <p className="g-project-copy">
              This portfolio stores zero advertising, profiling, or behavioral tracking cookies in your browser.
            </p>
          </div>

          <div className="g-project-section-block">
            <p className="g-project-label">Session memory</p>
            <p className="g-project-copy">
              Only a single temporary <code>sessionStorage</code> entry keeps the intro aperture from replaying on refresh while the tab remains open.
            </p>
          </div>

          <div className="g-project-section-block">
            <p className="g-project-label">Direct contact</p>
            <p className="g-project-copy">
              Reaching out via email or social links connects directly without third-party lead forms.
            </p>
          </div>
        </div>
      </div>

      <ContactsFooter onNavigate={onNavigate} />
    </div>
  )
}
