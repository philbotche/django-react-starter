import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import AdminLayout from '../../components/layout/AdminLayout'
import { useAuth } from '../../context/AuthContext'
import api from '../../lib/api'

const ROLE_BADGE = {
  admin:   { label: 'Admin',        bg: 'var(--color-secondary-fixed)', color: 'var(--color-on-secondary-fixed)' },
  manager: { label: 'Gestionnaire', bg: 'var(--color-primary-fixed)',   color: 'var(--color-on-primary-fixed)'  },
}

function Avatar({ user, size = 64 }) {
  const initials = [user.first_name?.[0], user.last_name?.[0]].filter(Boolean).join('').toUpperCase()
    || user.username?.[0]?.toUpperCase() || '?'
  return (
    <div className="rounded-full flex items-center justify-center font-bold flex-shrink-0"
      style={{
        width: size, height: size, fontSize: size * 0.35,
        backgroundColor: 'var(--color-primary-fixed)',
        color: 'var(--color-on-primary-fixed)',
      }}>
      {initials}
    </div>
  )
}

export default function AdminUserDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { startImpersonation } = useAuth()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [impersonating, setImpersonating] = useState(false)

  useEffect(() => {
    let ignore = false
    setLoading(true)
    api.get(`/accounts/admin/users/${id}/`)
      .then(({ data }) => { if (!ignore) setUser(data) })
      .catch(() => { if (!ignore) navigate('/admin/utilisateurs') })
      .finally(() => { if (!ignore) setLoading(false) })
    return () => { ignore = true }
  }, [id, navigate])

  const handleImpersonate = async () => {
    setImpersonating(true)
    try {
      await startImpersonation(id)
      navigate('/')
    } finally {
      setImpersonating(false)
    }
  }

  const formatDate = (iso) => {
    if (!iso) return '—'
    return new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })
  }

  if (loading) return (
    <AdminLayout>
      <div className="flex justify-center py-24">
        <span className="w-10 h-10 border-2 border-t-transparent rounded-full animate-spin"
          style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }} />
      </div>
    </AdminLayout>
  )

  if (!user) return null

  const badge = ROLE_BADGE[user.role] || ROLE_BADGE.manager

  return (
    <AdminLayout>
      {/* Fil d'Ariane */}
      <div className="flex items-center gap-2 mb-6 text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
        <button onClick={() => navigate('/admin/utilisateurs')}
          className="flex items-center gap-1 hover:opacity-70 transition-opacity">
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_back</span>
          Utilisateurs
        </button>
        <span>/</span>
        <span style={{ color: 'var(--color-on-surface)', fontWeight: 600 }}>
          {user.first_name} {user.last_name}
        </span>
      </div>

      <div className="max-w-md flex flex-col gap-6">

        {/* Carte profil */}
        <div className="bg-white rounded-xl p-6"
          style={{ border: '1px solid var(--color-outline-variant)', boxShadow: '0 8px 30px rgba(26,26,46,0.1)' }}>

          <div className="flex flex-col items-center gap-4 pb-5 mb-5"
            style={{ borderBottom: '1px solid var(--color-outline-variant)' }}>
            <Avatar user={user} size={72} />
            <div className="text-center">
              <h1 className="text-lg font-bold" style={{ color: 'var(--color-on-surface)' }}>
                {user.first_name} {user.last_name}
              </h1>
              <p className="text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
                @{user.username}
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold"
              style={{ backgroundColor: badge.bg, color: badge.color }}>
              {badge.label}
            </span>
          </div>

          <div className="space-y-3 text-sm">
            {[
              { icon: 'mail',           label: 'Email',       value: user.email || '—' },
              { icon: 'call',           label: 'Téléphone',   value: user.phone || '—' },
              { icon: 'badge',          label: 'Identifiant', value: `#${user.id}` },
              { icon: 'calendar_month', label: 'Inscription', value: formatDate(user.date_joined) },
              { icon: 'circle',         label: 'Statut',
                value: user.is_active ? 'Actif' : 'Inactif',
                valueStyle: { color: user.is_active ? '#16a34a' : '#dc2626', fontWeight: 600 } },
            ].map(({ icon, label, value, valueStyle }) => (
              <div key={label} className="flex items-start gap-3">
                <span className="material-symbols-outlined mt-0.5 flex-shrink-0"
                  style={{ fontSize: 16, color: 'var(--color-outline)' }}>{icon}</span>
                <div>
                  <p className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>{label}</p>
                  <p className="font-medium" style={{ color: 'var(--color-on-surface)', ...valueStyle }}>{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Impersonation */}
        {user.role !== 'admin' && (
          <button
            onClick={handleImpersonate}
            disabled={impersonating}
            className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl text-sm font-semibold transition-all hover:opacity-90 disabled:opacity-50"
            style={{ backgroundColor: 'var(--color-tertiary)', color: 'white', boxShadow: '0 4px 20px rgba(130,72,41,0.3)' }}>
            {impersonating
              ? <span className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin border-white" />
              : <span className="material-symbols-outlined" style={{ fontSize: 18 }}>manage_accounts</span>}
            Agir en tant que @{user.username}
          </button>
        )}
      </div>
    </AdminLayout>
  )
}
