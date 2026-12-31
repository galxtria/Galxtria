import { Label } from './TextReveal.jsx'

export function StatementSection() {
  return (
    <section className="mono-statement">
      <div className="mono-statement-copy">
        <span className="mono-meta mono-label-muted">01 · Practice</span>
        <Label as="p" size={30} anim="split">
          I build responsive web interfaces where architectural layout, local-first speed, and deliberate motion work as a single system.
        </Label>
      </div>
    </section>
  )
}
