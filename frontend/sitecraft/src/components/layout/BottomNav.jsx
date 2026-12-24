import { useNavigate, useLocation } from 'react-router-dom'

const ITEMS = [
  { label: 'Home', icon: 'home', path: '/' },
  { label: 'Create', icon: 'add_circle', path: '/templates' },
  { label: 'Projects', icon: 'layers', path: '/dashboard' },
  { label: 'Account', icon: 'account_circle', path: '/dashboard' },
]

export default function BottomNav() {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 py-3 bg-surface/90 backdrop-blur-md border-t border-outline-variant/30">
      {ITEMS.map((item) => {
        const active = location.pathname === item.path
        return (
          <div
            key={item.label}
            onClick={() => navigate(item.path)}
            className={`flex flex-col items-center justify-center cursor-pointer scale-95 transition-transform duration-150 ${
              active ? 'text-secondary font-bold' : 'text-on-surface-variant'
            }`}
          >
            <span
              className="material-symbols-outlined"
              style={active ? { fontVariationSettings: "'FILL' 1" } : {}}
            >
              {item.icon}
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-widest mt-0.5">{item.label}</span>
          </div>
        )
      })}
    </nav>
  )
}
