import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import AppHeader from './AppHeader'

// Personnaliser les items de navigation gestionnaire selon votre projet
const NAV_ITEMS = [
  { to: '/gestionnaire',            icon: 'dashboard', label: 'Tableau de bord' },
  { to: '/gestionnaire/parametres', icon: 'settings',  label: 'Paramètres'      },
  // Ajouter vos sections métier ici
]

function Sidebar() {
  const { user } = useAuth()
  const location = useLocation()

  return (
    <aside className="hidden lg:flex flex-col fixed left-0 top-16 h-[calc(100vh-64px)] w-64 z-40 bg-white border-r"
      style={{ borderColor: '#e2e8f0' }}>
      <div className="p-6 flex-1">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: 'var(--color-secondary-container)' }}>
            <span className="material-symbols-outlined" style={{ color: 'var(--color-secondary)' }}>manage_accounts</span>
          </div>
          <div>
            <p className="text-sm font-semibold" style={{ color: 'var(--color-on-surface)' }}>
              {user?.first_name} {user?.last_name}
            </p>
            <p className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>Gestionnaire</p>
          </div>
        </div>

        <nav className="space-y-1">
          {NAV_ITEMS.map(({ to, icon, label }) => {
            const isActive = location.pathname === to
            return (
              <Link
                key={to}
                to={to}
                className="flex items-center gap-3 px-4 py-3 text-sm transition-all duration-150"
                style={{
                  color: isActive ? '#2a7b7b' : '#475569',
                  backgroundColor: isActive ? '#f0fdfa' : 'transparent',
                  fontWeight: isActive ? 700 : 400,
                  borderRight: isActive ? '3px solid #2a7b7b' : '3px solid transparent',
                  borderRadius: isActive ? '0' : '0.5rem',
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 22 }}>{icon}</span>
                {label}
              </Link>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}

export default function ManagerLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--color-surface-container-low)' }}>
      <AppHeader />
      <div className="flex flex-1 pt-16">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
