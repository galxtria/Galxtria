export function Navbar({ loaded }) {
  return <header className={`dp-nav ${loaded ? 'is-ready' : ''}`}><a href="#home" className="dp-logo">G<span>/</span></a><nav><a href="#about">About</a><a href="#work">Work</a><a href="#contact">Contact</a></nav><a className="dp-nav-cta" href="mailto:utamapradita5@gmail.com">Let’s talk ↗</a></header>
}
