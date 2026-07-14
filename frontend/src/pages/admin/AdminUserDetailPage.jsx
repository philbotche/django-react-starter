import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import AdminLayout from '../../components/layout/AdminLayout'
import { useAuth } from '../../context/AuthContext'
import api from '../../lib/api'

const ROLE_BADGE = {
  admin:   { label: 'Admin',        bg: 'var(--color-secondary-fixed)', color: 'var(--color-on-secondary-fixed)' },
  manager: { label: 'Gestionnaire', bg: 'var(--color-primary-fixed)',   color: 'var(--color-on-primary-fixed)'  },
}

const TYPE_LABEL = { pharmacy: 'Pharmacie', clinic: 'Clinique', hospital: 'Hôpital', laboratory: 'Laboratoire' }

const STATUS_BADGE = {
  approved: { label: 'Approuvé',   bg: '#dcfce7', color: '#16a34a' },
  pending:  { label: 'En attente', bg: '#fef9c3', color: '#ca8a04' },
  rejected: { label: 'Rejeté',     bg: '#fee2e2', color: '#dc2626' },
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
  const [establishments, setEstablishments] = useState([])
  const [loading, setLoading] = useState(true)
  const [impersonating, setImpersonating] = useState(false)

  useEffect(() => {
    Promise.all([
      api.get(`/accounts/admin/users/${id}/`),
      api.get('/establishments/', { params: { manager_id: id } }),
    ])
      .then(([{ data: u }, { data: e }]) => {
        setUser(u)
        setEstablishments(e.results ?? e)
      })
      .catch(() => navigate('/admin/utilisateurs'))
      .finally(() => setLoading(false))
  }, [id])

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

  const badge = ROLE_BADGE[user.role] || ROLE_BADGE.visitor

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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Colonne gauche — Profil */}
        <div className="flex flex-col gap-6">

          {/* Carte profil */}
          <div className="bg-white rounded-xl p-6"
            style={{ border: '1px solid var(--color-outline-variant)', boxShadow: '0 8px 30px rgba(26,26,46,0.1)' }}>

            {/* Avatar + badge lecture seule */}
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

            {/* Informations */}
            <div className="space-y-3 text-sm">
              {[
                { icon: 'mail',        label: 'Email',       value: user.email || '—' },
                { icon: 'call',        label: 'Téléphone',   value: user.phone || '—' },
                { icon: 'badge',       label: 'Identifiant', value: `#${user.id}` },
                { icon: 'calendar_month', label: 'Inscription', value: formatDate(user.date_joined) },
                { icon: 'circle',      label: 'Statut',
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

        {/* Colonne droite — Établissements gérés */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl overflow-hidden"
            style={{ border: '1px solid var(--color-outline-variant)', boxShadow: '0 4px 20px rgba(26,26,46,0.05)' }}>

            <div className="px-6 py-4 flex items-center justify-between"
              style={{ borderBottom: '1px solid var(--color-outline-variant)' }}>
              <h2 className="text-base font-bold" style={{ color: 'var(--color-primary)' }}>
                Établissements gérés
              </h2>
              {establishments.length > 0 && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold"
                  style={{ backgroundColor: 'var(--color-primary-fixed)', color: 'var(--color-on-primary-fixed)' }}>
                  {establishments.length}
                </span>
              )}
            </div>

            {establishments.length === 0 ? (
              <div className="py-16 text-center">
                <span className="material-symbols-outlined text-4xl mb-2 block" style={{ color: 'var(--color-outline)' }}>
                  domain_disabled
                </span>
                <p className="text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
                  Aucun établissement géré
                </p>
              </div>
            ) : (
              <div className="divide-y" style={{ borderColor: 'var(--color-outline-variant)' }}>
                {establishments.map((e) => {
                  const sb = STATUS_BADGE[e.status] || STATUS_BADGE.pending
                  return (
                    <div key={e.id} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                          style={{ backgroundColor: 'var(--color-secondary-container)' }}>
                          <span className="material-symbols-outlined" style={{ fontSize: 20, color: 'var(--color-on-secondary-container)' }}>
                            domain
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold" style={{ color: 'var(--color-on-surface)' }}>
                            {e.name}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
                              {TYPE_LABEL[e.type] || e.type}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-xs font-bold"
                              style={{ backgroundColor: sb.bg, color: sb.color }}>
                              {sb.label}
                            </span>
                            {e.is_on_call && (
                              <span className="px-2 py-0.5 rounded-full text-xs font-bold"
                                style={{ backgroundColor: '#ffdbcb', color: '#824829' }}>
                                De garde
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <Link
                        to={`/admin/etablissements/${e.id}`}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all hover:opacity-80"
                        style={{ backgroundColor: 'var(--color-surface-container)', color: 'var(--color-on-surface-variant)' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: 14 }}>open_in_new</span>
                        Voir
                      </Link>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
