import { useLang } from '../LanguageContext.jsx'

/**
 * Strip marquee tipis sebagai pemisah antar section.
 * Dua salinan grup identik digeser -50% untuk loop mulus tanpa jeda.
 */
export function KineticMarquee({ variant = 'hero', reverse = false }) {
  const { t } = useLang()
  const items =
    variant === 'contact'
      ? [t('nav_talk'), t('open_desc'), 'Denpasar, Bali', t('hero_role')]
      : [t('hero_role'), 'UI Engineer', 'Denpasar, Bali', t('hero_badge')]

  const group = (key) => (
    <span key={key} className="kinetic-marquee-group">
      {items.map((item, i) => (
        <span key={`${key}-${i}`} className="kinetic-marquee-item">
          {item}
          <span aria-hidden className="kinetic-marquee-dot" />
        </span>
      ))}
    </span>
  )

  return (
    <div aria-hidden className="kinetic-marquee" data-reverse={reverse ? 'true' : 'false'}>
      <div className="kinetic-marquee-track">
        {group('a')}
        {group('b')}
      </div>
    </div>
  )
}
