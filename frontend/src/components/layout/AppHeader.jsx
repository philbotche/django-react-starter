import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../lib/api'

// Personnaliser les liens de navigation publique
const NAV_LINKS = [
  // { to: '/fonctionnalite', label: 'Fonctionnalité' },
]

export default function AppHeader() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [logoUrl, setLogoUrl] = useState(null)

  useEffect(() => {
    api.get('/settings/').then(({ data }) => {
      if (data.logo_url) setLogoUrl(data.logo_url)
    }).catch(() => {})
  }, [])

  return (
    <header
      className="fixed top-0 w-full z-50 flex justify-between items-center px-6 h-16 shadow-lg"
      style={{ backgroundColor: '#1A1A2E' }}
    >
      <div className="flex items-center gap-8">
        <Link to="/" className="flex items-center">
          {logoUrl
            ? <img src={logoUrl} alt="Logo" className="h-9 w-auto object-contain" />
            : <span className="text-2xl font-bold" style={{ color: '#2dd4bf' }}>MyApp</span>
          }
        </Link>
        {NAV_LINKS.length > 0 && (
          <nav className="hidden md:flex items-center gap-6">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="text-sm font-medium transition-colors"
                style={{ color: '#cbd5e1' }}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}
      </div>

      <div className="flex items-center gap-3">
        {user ? (
          <>
            <span className="text-sm hidden md:block" style={{ color: '#94a3b8' }}>
              {user.first_name || user.username}
            </span>
            {(user.role === 'manager' || user.role === 'admin') && (
              <Link
                to={user.role === 'admin' ? '/admin' : '/gestionnaire'}
                className="hidden md:flex items-center gap-1.5 text-sm font-semibold px-4 py-1.5 rounded-full transition-all hover:opacity-90"
                style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>dashboard</span>
                Mon espace
              </Link>
            )}
            <button
              onClick={() => { logout(); navigate('/') }}
              className="text-sm font-medium transition-colors px-4 py-1.5 rounded-full"
              style={{ color: '#94a3b8', border: '1px solid #334155' }}
            >
              Déconnexion
            </button>
          </>
        ) : (
          <>
            <Link
              to="/connexion"
              className="text-sm font-medium transition-colors px-4 py-1.5"
              style={{ color: '#94a3b8' }}
            >
              Connexion
            </Link>
            <Link
              to="/inscription"
              className="text-sm font-semibold px-5 py-2 rounded-full transition-all"
              style={{ backgroundColor: 'var(--color-primary-container)', color: 'white' }}
            >
              S'inscrire
            </Link>
          </>
        )}
      </div>
    </header>
  )
}
