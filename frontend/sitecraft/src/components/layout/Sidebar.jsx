import { useNavigate, useLocation } from 'react-router-dom'

const ITEMS = [
  { label: 'Dashboard', icon: 'dashboard', path: '/dashboard' },
  { label: 'Templates', icon: 'auto_awesome_motion', path: '/templates' },
  { label: 'Drafts', icon: 'edit_note', path: '/dashboard' },
  { label: 'Assets', icon: 'folder_open', path: '/dashboard' },
]

export default function Sidebar() {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <aside className="hidden lg:flex flex-col py-8 bg-surface border-r border-outline-variant/20 fixed left-0 top-[65px] h-[calc(100vh-65px)] w-[280px] z-40">
      <div className="px-6 mb-6">
        <h2 className="text-label-caps font-label-caps text-on-surface-variant uppercase tracking-widest opacity-60">
          Workspace
        </h2>
      </div>
      <div className="flex flex-col gap-1 flex-1">
        {ITEMS.map((item) => {
          const active = location.pathname === item.path
          return (
            <div
              key={item.label}
              onClick={() => navigate(item.path)}
              className={`group cursor-pointer flex items-center gap-3 px-6 py-3 text-body-sm font-body-sm transition-all duration-200 ${
                active
                  ? 'bg-secondary-fixed text-on-secondary-fixed-variant border-l-4 border-secondary font-semibold'
                  : 'text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              <span className="material-symbols-outlined">{item.icon}</span>
              <span>{item.label}</span>
            </div>
          )
        })}
      </div>
      <div
        className="flex items-center gap-3 px-6 py-3 text-on-surface-variant hover:bg-surface-container-high cursor-pointer text-body-sm font-body-sm transition-all"
        onClick={() => {}}
      >
        <span className="material-symbols-outlined">settings</span>
        <span>Settings</span>
      </div>
    </aside>
  )
}
