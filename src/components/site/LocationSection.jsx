import { Label } from './TextReveal.jsx'

export function LocationSection() {
  return (
    <section className="mono-location">
      <div className="mono-location-block">
        <span className="mono-meta mono-label-muted">8.6705° S · 115.2126° E</span>
        <Label as="p" size={30}>
          Based in Bali, Indonesia
        </Label>
      </div>
    </section>
  )
}
