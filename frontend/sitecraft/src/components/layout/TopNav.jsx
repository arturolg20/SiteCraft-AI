import { useNavigate, useLocation } from 'react-router-dom'

const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Templates', path: '/templates' },
  { label: 'Dashboard', path: '/dashboard' },
]

export default function TopNav({ variant = 'landing' }) {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <header className="sticky top-0 w-full bg-surface/80 backdrop-blur-xl z-50 shadow-sm border-b border-outline-variant/30">
      <div className="flex justify-between items-center px-4 md:px-10 py-4 max-w-[1440px] mx-auto">
        {/* Logo */}
        <div
          className="flex items-center gap-2 cursor-pointer active:scale-95 transition-transform"
          onClick={() => navigate('/')}
        >
          <span
            className="material-symbols-outlined text-secondary text-3xl"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            bolt
          </span>
          <span className="font-display-lg text-headline-md tracking-tighter text-primary">AIGenius</span>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex gap-8 items-center">
          {NAV_LINKS.map((link) => {
            const active = location.pathname === link.path
            return (
              <span
                key={link.path}
                onClick={() => navigate(link.path)}
                className={`font-medium cursor-pointer text-body-sm transition-colors duration-200 ${
                  active
                    ? 'text-secondary font-semibold border-b-2 border-secondary pb-1'
                    : 'text-on-surface-variant hover:text-secondary'
                }`}
              >
                {link.label}
              </span>
            )
          })}
        </nav>

        {/* Right Side */}
        <div className="flex items-center gap-4">
          {variant === 'landing' && (
            <button
              className="hidden md:block px-4 py-2 text-on-surface-variant font-medium hover:text-secondary transition-colors"
              onClick={() => navigate('/dashboard')}
            >
              Log in
            </button>
          )}
          <button
            className="px-5 py-2.5 bg-secondary text-white font-semibold rounded-lg hover:brightness-110 active:scale-95 transition-all shadow-md text-body-sm"
            onClick={() => navigate('/templates')}
          >
            Get Started
          </button>
          <div className="w-10 h-10 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center overflow-hidden cursor-pointer">
            <span className="material-symbols-outlined text-on-surface-variant">account_circle</span>
          </div>
        </div>
      </div>
    </header>
  )
}
