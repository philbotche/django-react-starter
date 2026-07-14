import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminLayout from '../../components/layout/AdminLayout'
import { useAuth } from '../../context/AuthContext'
import api from '../../lib/api'

const ROLES = [
  { key: '',        label: 'Tous'         },
  { key: 'admin',   label: 'Admin'        },
  { key: 'manager', label: 'Gestionnaire' },
]

const ROLE_BADGE = {
  admin:   { label: 'Admin',        bg: 'var(--color-secondary-fixed)', color: 'var(--color-on-secondary-fixed)' },
  manager: { label: 'Gestionnaire', bg: 'var(--color-primary-fixed)',   color: 'var(--color-on-primary-fixed)'  },
}

const EMPTY_FORM = { first_name: '', last_name: '', username: '', email: '', password: '', password_confirm: '' }

const PAGE_SIZE = 20

function Pagination({ page, totalCount, onChange }) {
  const totalPages = Math.ceil(totalCount / PAGE_SIZE)
  if (totalPages <= 1) return null

  const from = (page - 1) * PAGE_SIZE + 1
  const to   = Math.min(page * PAGE_SIZE, totalCount)

  const pages = []
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= page - 1 && i <= page + 1)) {
      pages.push(i)
    } else if (pages[pages.length - 1] !== '…') {
      pages.push('…')
    }
  }

  return (
    <div className="flex items-center justify-between px-6 py-4"
      style={{ borderTop: '1px solid var(--color-outline-variant)', backgroundColor: 'var(--color-surface-container-low)' }}>
      <span className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
        {from}–{to} sur {totalCount} utilisateur{totalCount > 1 ? 's' : ''}
      </span>
      <div className="flex items-center gap-1">
        <button
          disabled={page === 1}
          onClick={() => onChange(page - 1)}
          className="w-8 h-8 flex items-center justify-center rounded-lg transition-all hover:opacity-80 disabled:opacity-30"
          style={{ backgroundColor: 'var(--color-surface-container)', color: 'var(--color-on-surface-variant)' }}>
          <span className="material-symbols-outlined" style={{ fontSize: 16 }}>chevron_left</span>
        </button>
        {pages.map((p, i) =>
          p === '…' ? (
            <span key={`e${i}`} className="w-8 h-8 flex items-center justify-center text-xs"
              style={{ color: 'var(--color-on-surface-variant)' }}>…</span>
          ) : (
            <button key={p} onClick={() => onChange(p)}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-xs font-semibold transition-all hover:opacity-80"
              style={{
                backgroundColor: p === page ? 'var(--color-primary)' : 'var(--color-surface-container)',
                color: p === page ? 'white' : 'var(--color-on-surface-variant)',
              }}>
              {p}
            </button>
          )
        )}
        <button
          disabled={page === totalPages}
          onClick={() => onChange(page + 1)}
          className="w-8 h-8 flex items-center justify-center rounded-lg transition-all hover:opacity-80 disabled:opacity-30"
          style={{ backgroundColor: 'var(--color-surface-container)', color: 'var(--color-on-surface-variant)' }}>
          <span className="material-symbols-outlined" style={{ fontSize: 16 }}>chevron_right</span>
        </button>
      </div>
    </div>
  )
}

function DeleteUserModal({ user, onClose, onDeleted }) {
  const [estabCount, setEstabCount] = useState(null)
  const [loading, setLoading]       = useState(false)

  useEffect(() => {
    api.get('/establishments/', { params: { manager_id: user.id } })
      .then(({ data }) => setEstabCount((data.results ?? data).length))
      .catch(() => setEstabCount(0))
  }, [user.id])

  const handleDelete = async () => {
    setLoading(true)
    try {
      await api.delete(`/accounts/admin/users/${user.id}/delete/`)
      onDeleted(user.id)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="w-full max-w-sm bg-white rounded-2xl overflow-hidden"
        style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>

        <div className="px-6 pt-6 pb-4 flex flex-col items-center text-center gap-4">
          <div className="w-14 h-14 rounded-full flex items-center justify-center"
            style={{ backgroundColor: '#fee2e2' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 28, color: '#dc2626' }}>
              delete_forever
            </span>
          </div>
          <div>
            <h2 className="text-base font-bold mb-1" style={{ color: 'var(--color-on-surface)' }}>
              Supprimer ce compte ?
            </h2>
            <p className="text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
              Vous êtes sur le point de supprimer{' '}
              <span className="font-semibold" style={{ color: 'var(--color-on-surface)' }}>
                @{user.username}
              </span>
            </p>
          </div>

          {estabCount === null ? (
            <span className="w-5 h-5 border-2 border-t-transparent rounded-full animate-spin"
              style={{ borderColor: '#dc2626', borderTopColor: 'transparent' }} />
          ) : (
            <div className="w-full rounded-xl p-4 text-sm text-left"
              style={{ backgroundColor: '#fee2e2' }}>
              <p className="font-semibold mb-1" style={{ color: '#dc2626' }}>
                Seront également supprimés :
              </p>
              <ul className="space-y-1" style={{ color: '#7f1d1d' }}>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined" style={{ fontSize: 15 }}>domain</span>
                  {estabCount} établissement{estabCount !== 1 ? 's' : ''}
                  {estabCount === 0 && ' (aucun)'}
                </li>
              </ul>
              <p className="mt-2 text-xs font-semibold" style={{ color: '#dc2626' }}>
                Cette action est irréversible.
              </p>
            </div>
          )}
        </div>

        <div className="flex gap-3 px-6 pb-6">
          <button onClick={onClose}
            className="flex-1 py-2.5 rounded-full text-sm font-semibold transition-all hover:opacity-80"
            style={{ backgroundColor: 'var(--color-surface-container)', color: 'var(--color-on-surface-variant)' }}>
            Annuler
          </button>
          <button onClick={handleDelete} disabled={loading || estabCount === null}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-full text-sm font-semibold transition-all hover:opacity-90 disabled:opacity-50"
            style={{ backgroundColor: '#dc2626', color: 'white' }}>
            {loading
              ? <span className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin border-white" />
              : <span className="material-symbols-outlined" style={{ fontSize: 16 }}>delete_forever</span>}
            Supprimer
          </button>
        </div>
      </div>
    </div>
  )
}

function Avatar({ user }) {
  const initials = [user.first_name?.[0], user.last_name?.[0]].filter(Boolean).join('').toUpperCase()
    || user.username?.[0]?.toUpperCase() || '?'
  return (
    <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
      style={{ backgroundColor: 'var(--color-primary-fixed)', color: 'var(--color-on-primary-fixed)' }}>
      {initials}
    </div>
  )
}

function CreateAdminModal({ onClose, onCreated }) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [showPwd, setShowPwd] = useState(false)

  const set = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setLoading(true)
    try {
      const { data } = await api.post('/accounts/admin/users/create-admin/', form)
      onCreated(data)
    } catch (err) {
      const data = err.response?.data
      if (data && typeof data === 'object') setErrors(data)
      else setErrors({ non_field_errors: ['Une erreur est survenue.'] })
    } finally {
      setLoading(false)
    }
  }

  const fields = [
    { id: 'first_name',       label: 'Prénom',               type: 'text'     },
    { id: 'last_name',        label: 'Nom',                  type: 'text'     },
    { id: 'username',         label: "Nom d'utilisateur",    type: 'text'     },
    { id: 'email',            label: 'Adresse email',        type: 'email'    },
    { id: 'password',         label: 'Mot de passe',         type: showPwd ? 'text' : 'password' },
    { id: 'password_confirm', label: 'Confirmer le mot de passe', type: showPwd ? 'text' : 'password' },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="w-full max-w-md bg-white rounded-2xl overflow-hidden"
        style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>

        {/* En-tête */}
        <div className="flex items-center justify-between px-6 py-5"
          style={{ borderBottom: '1px solid var(--color-outline-variant)' }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full flex items-center justify-center"
              style={{ backgroundColor: 'var(--color-secondary-fixed)' }}>
              <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--color-on-secondary-fixed)' }}>
                admin_panel_settings
              </span>
            </div>
            <h2 className="text-base font-bold" style={{ color: 'var(--color-on-surface)' }}>
              Créer un administrateur
            </h2>
          </div>
          <button onClick={onClose} className="hover:opacity-60 transition-opacity">
            <span className="material-symbols-outlined" style={{ fontSize: 22, color: 'var(--color-on-surface-variant)' }}>close</span>
          </button>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="px-6 py-5 flex flex-col gap-4">
          {errors.non_field_errors && (
            <p className="text-xs px-3 py-2 rounded-lg" style={{ backgroundColor: '#fee2e2', color: '#dc2626' }}>
              {errors.non_field_errors[0]}
            </p>
          )}

          <div className="grid grid-cols-2 gap-3">
            {fields.slice(0, 2).map(({ id, label, type }) => (
              <div key={id}>
                <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--color-on-surface-variant)' }}>
                  {label}
                </label>
                <input
                  type={type} value={form[id]} onChange={set(id)} required
                  className="w-full px-3 py-2 rounded-lg text-sm outline-none transition-all"
                  style={{
                    border: `1px solid ${errors[id] ? '#dc2626' : 'var(--color-outline-variant)'}`,
                    backgroundColor: 'var(--color-surface-container-low)',
                  }}
                />
                {errors[id] && <p className="text-xs mt-1" style={{ color: '#dc2626' }}>{errors[id][0]}</p>}
              </div>
            ))}
          </div>

          {fields.slice(2, 4).map(({ id, label, type }) => (
            <div key={id}>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--color-on-surface-variant)' }}>
                {label}
              </label>
              <input
                type={type} value={form[id]} onChange={set(id)} required
                className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                style={{
                  border: `1px solid ${errors[id] ? '#dc2626' : 'var(--color-outline-variant)'}`,
                  backgroundColor: 'var(--color-surface-container-low)',
                }}
              />
              {errors[id] && <p className="text-xs mt-1" style={{ color: '#dc2626' }}>{errors[id][0]}</p>}
            </div>
          ))}

          <div className="grid grid-cols-2 gap-3">
            {fields.slice(4).map(({ id, label, type }) => (
              <div key={id}>
                <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--color-on-surface-variant)' }}>
                  {label}
                </label>
                <input
                  type={type} value={form[id]} onChange={set(id)} required
                  className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                  style={{
                    border: `1px solid ${errors[id] ? '#dc2626' : 'var(--color-outline-variant)'}`,
                    backgroundColor: 'var(--color-surface-container-low)',
                  }}
                />
                {errors[id] && <p className="text-xs mt-1" style={{ color: '#dc2626' }}>{errors[id][0]}</p>}
              </div>
            ))}
          </div>

          <button type="button" onClick={() => setShowPwd(v => !v)}
            className="flex items-center gap-1.5 text-xs self-start transition-opacity hover:opacity-70"
            style={{ color: 'var(--color-on-surface-variant)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>
              {showPwd ? 'visibility_off' : 'visibility'}
            </span>
            {showPwd ? 'Masquer' : 'Afficher'} les mots de passe
          </button>

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose}
              className="flex-1 py-2.5 rounded-full text-sm font-semibold transition-all hover:opacity-80"
              style={{ backgroundColor: 'var(--color-surface-container)', color: 'var(--color-on-surface-variant)' }}>
              Annuler
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-full text-sm font-semibold transition-all hover:opacity-90 disabled:opacity-50"
              style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}>
              {loading
                ? <span className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin border-white" />
                : <span className="material-symbols-outlined" style={{ fontSize: 16 }}>admin_panel_settings</span>}
              Créer l'admin
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function AdminUsersPage() {
  const navigate = useNavigate()
  const { startImpersonation } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [roleFilter, setRoleFilter] = useState('')
  const [search, setSearch] = useState('')
  const [impersonatingId, setImpersonatingId] = useState(null)
  const [showModal, setShowModal]           = useState(false)
  const [deleteTarget, setDeleteTarget]     = useState(null)
  const [page, setPage]                     = useState(1)
  const [totalCount, setTotalCount]         = useState(0)

  useEffect(() => { setPage(1) }, [roleFilter, search])

  const fetchUsers = useCallback(() => {
    setLoading(true)
    const params = { page }
    if (roleFilter) params.role = roleFilter
    if (search)     params.search = search
    api.get('/accounts/admin/users/', { params })
      .then(({ data }) => {
        setUsers(data.results ?? data)
        setTotalCount(data.count ?? (data.results ?? data).length)
      })
      .finally(() => setLoading(false))
  }, [roleFilter, search, page])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  const handleImpersonate = async (userId) => {
    setImpersonatingId(userId)
    try {
      await startImpersonation(userId)
      navigate('/')
    } finally {
      setImpersonatingId(null)
    }
  }

  const handleCreated = (newUser) => {
    setShowModal(false)
    setPage(1)
    fetchUsers()
  }

  const handleDeleted = (userId) => {
    setDeleteTarget(null)
    const newCount = totalCount - 1
    const maxPage  = Math.max(1, Math.ceil(newCount / PAGE_SIZE))
    if (page > maxPage) setPage(maxPage)
    else fetchUsers()
  }

  const formatDate = (iso) => {
    if (!iso) return '—'
    return new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
  }

  return (
    <AdminLayout>
      {showModal && <CreateAdminModal onClose={() => setShowModal(false)} onCreated={handleCreated} />}
      {deleteTarget && <DeleteUserModal user={deleteTarget} onClose={() => setDeleteTarget(null)} onDeleted={handleDeleted} />}

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold mb-1" style={{ color: 'var(--color-on-surface)' }}>
            Gestion des utilisateurs
          </h1>
          <p style={{ color: 'var(--color-on-surface-variant)' }}>
            Gérez les accès et les rôles des membres de la plateforme.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all hover:opacity-90 flex-shrink-0"
          style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}>
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>admin_panel_settings</span>
          Créer admin
        </button>
      </div>

      <div className="bg-white rounded-xl overflow-hidden"
        style={{ border: '1px solid var(--color-outline-variant)', boxShadow: '0 4px 20px rgba(26,26,46,0.05)' }}>

        {/* Barre de filtres */}
        <div className="px-6 py-4 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between"
          style={{ borderBottom: '1px solid var(--color-outline-variant)' }}>
          <div className="flex gap-1 flex-wrap">
            <span className="text-xs font-semibold self-center mr-1 uppercase tracking-wider"
              style={{ color: 'var(--color-on-surface-variant)' }}>Rôle :</span>
            {ROLES.map(({ key, label }) => (
              <button key={key} onClick={() => setRoleFilter(key)}
                className="px-4 py-1.5 rounded-full text-sm font-semibold transition-all"
                style={{
                  backgroundColor: roleFilter === key ? 'var(--color-primary)' : 'var(--color-surface-container)',
                  color: roleFilter === key ? 'white' : 'var(--color-on-surface-variant)',
                }}>
                {label}
              </button>
            ))}
          </div>
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--color-outline)', fontSize: 18 }}>search</span>
            <input
              type="text" value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Nom, email..."
              className="pl-9 pr-4 py-2 rounded-lg text-sm outline-none"
              style={{ border: '1px solid var(--color-outline-variant)', backgroundColor: 'var(--color-surface-container-low)', width: 220 }}
            />
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex justify-center py-16">
            <span className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin"
              style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }} />
          </div>
        ) : users.length === 0 ? (
          <div className="py-16 text-center">
            <span className="material-symbols-outlined text-4xl mb-2 block" style={{ color: 'var(--color-outline)' }}>
              person_off
            </span>
            <p className="text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>Aucun utilisateur trouvé</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr style={{ backgroundColor: 'var(--color-surface-container-low)' }}>
                  {['', 'Utilisateur', 'Email', 'Inscription', 'Rôle', 'Actions'].map(h => (
                    <th key={h} className="px-5 py-3 text-xs font-semibold uppercase tracking-wider"
                      style={{ color: 'var(--color-on-surface-variant)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((user, i) => {
                  const badge = ROLE_BADGE[user.role] || ROLE_BADGE.visitor
                  return (
                    <tr key={user.id}
                      style={{
                        borderTop: '1px solid var(--color-outline-variant)',
                        backgroundColor: i % 2 === 0 ? 'white' : 'var(--color-surface-container-low)',
                      }}>
                      <td className="px-5 py-4"><Avatar user={user} /></td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold" style={{ color: 'var(--color-on-surface)' }}>
                          {user.first_name} {user.last_name}
                        </p>
                        <p className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
                          @{user.username}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-sm" style={{ color: 'var(--color-on-surface)' }}>
                        {user.email}
                      </td>
                      <td className="px-5 py-4 text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
                        {formatDate(user.date_joined)}
                      </td>
                      <td className="px-5 py-4">
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold"
                          style={{ backgroundColor: badge.bg, color: badge.color }}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex gap-1.5 flex-wrap">
                          <button
                            onClick={() => navigate(`/admin/utilisateurs/${user.id}`)}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold transition-all hover:opacity-80"
                            style={{ backgroundColor: 'var(--color-surface-container)', color: 'var(--color-on-surface-variant)' }}>
                            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>open_in_new</span>
                            Voir
                          </button>
                          {user.role !== 'admin' && (
                            <button
                              disabled={impersonatingId === user.id}
                              onClick={() => handleImpersonate(user.id)}
                              className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold transition-all hover:opacity-80 disabled:opacity-50"
                              style={{ backgroundColor: 'var(--color-tertiary)', color: 'white' }}>
                              {impersonatingId === user.id
                                ? <span className="w-3 h-3 border border-t-transparent rounded-full animate-spin border-white" />
                                : <span className="material-symbols-outlined" style={{ fontSize: 14 }}>manage_accounts</span>}
                              Agir en tant que
                            </button>
                          )}
                          {!user.is_superuser && (
                            <button
                              onClick={() => setDeleteTarget(user)}
                              className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold transition-all hover:opacity-80"
                              style={{ backgroundColor: '#fee2e2', color: '#dc2626' }}>
                              <span className="material-symbols-outlined" style={{ fontSize: 14 }}>delete</span>
                              Supprimer
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && (
          <Pagination page={page} totalCount={totalCount} onChange={setPage} />
        )}
        {!loading && totalCount > 0 && Math.ceil(totalCount / PAGE_SIZE) <= 1 && (
          <div className="px-6 py-3 text-xs"
            style={{ borderTop: '1px solid var(--color-outline-variant)', color: 'var(--color-on-surface-variant)', backgroundColor: 'var(--color-surface-container-low)' }}>
            {totalCount} utilisateur{totalCount > 1 ? 's' : ''}
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
