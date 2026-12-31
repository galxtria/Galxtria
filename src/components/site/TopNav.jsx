export function TopNav({ isHome, isDark, onNavigate, onScrollTo }) {
  const handleBrand = () => {
    if (isHome) {
      onScrollTo(0)
    } else {
      onNavigate('/')
    }
  }

  return (
    <header className={`g-topbar${isDark ? ' is-dark' : ''}`}>
      <button type="button" className="g-brand" onClick={handleBrand}>
        Galxtria
      </button>

      <nav className="g-nav-links" aria-label="Primary">
        {isHome ? (
          <>
            <button type="button" className="g-nav-link" onClick={() => onScrollTo('#work')}>
              Work
            </button>
            <button type="button" className="g-nav-link" onClick={() => onScrollTo('#capabilities')}>
              Stack
            </button>
            <button type="button" className="g-nav-link" onClick={() => onScrollTo('#contact')}>
              Contact
            </button>
          </>
        ) : (
          <button type="button" className="g-nav-link" onClick={() => onNavigate('/')}>
            ← Index
          </button>
        )}
      </nav>
    </header>
  )
}
