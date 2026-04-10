export default function Header() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="logo-group">
          <div className="logo-mark">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M3 4h14M3 8h10M3 12h12M3 16h7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </div>
          <span className="logo-text">PitchStudio</span>
          <span className="logo-badge">AI</span>
        </div>
        <nav className="header-nav">
          <span className="nav-tag">Powered by Claude</span>
        </nav>
      </div>
    </header>
  )
}
