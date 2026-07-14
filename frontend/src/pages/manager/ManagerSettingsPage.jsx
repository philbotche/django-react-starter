import { useState, useEffect } from 'react'
import ManagerLayout from '../../components/layout/ManagerLayout'
import { useAuth } from '../../context/AuthContext'
import api from '../../lib/api'

const TABS = [
  { key: 'profile',  label: 'Mon profil',  icon: 'person' },
  { key: 'security', label: 'Sécurité',    icon: 'lock'   },
]

// ── Profil ───────────────────────────────────────────────────────────────────

function ProfileSection() {
  const { user } = useAuth()
  const [form, setForm]     = useState({ first_name: '', last_name: '', email: '', phone: '' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (user) setForm({
      first_name: user.first_name || '',
      last_name:  user.last_name  || '',
      email:      user.email      || '',
      phone:      user.phone      || '',
    })
  }, [user])

  const set = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setSaving(true)
    setSuccess(false)
    try {
      await api.patch('/accounts/me/', form)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setErrors(err.response?.data || {})
    } finally {
      setSaving(false)
    }
  }

  const inputStyle = (field) => ({
    border: `1px solid ${errors[field] ? '#dc2626' : 'var(--color-outline-variant)'}`,
    backgroundColor: 'var(--color-surface-container-low)',
  })

  return (
    <div className="bg-white rounded-xl p-6"
      style={{ border: '1px solid var(--color-outline-variant)', boxShadow: '0 4px 20px rgba(26,26,46,0.05)' }}>

      {/* Avatar */}
      <div className="flex items-center gap-4 mb-6 pb-6"
        style={{ borderBottom: '1px solid var(--color-outline-variant)' }}>
        <div className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold text-white"
          style={{ backgroundColor: 'var(--color-primary)' }}>
          {(user?.first_name?.[0] || user?.username?.[0] || '?').toUpperCase()}
        </div>
        <div>
          <p className="font-bold text-lg" style={{ color: 'var(--color-on-surface)' }}>
            {user?.first_name} {user?.last_name}
          </p>
          <p className="text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
            @{user?.username} · Gestionnaire
          </p>
        </div>
      </div>

      <h3 className="text-sm font-bold mb-5" style={{ color: 'var(--color-on-surface)' }}>
        Informations personnelles
      </h3>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { id: 'first_name', label: 'Prénom' },
            { id: 'last_name',  label: 'Nom'    },
          ].map(({ id, label }) => (
            <div key={id}>
              <label className="block text-xs font-semibold mb-1"
                style={{ color: 'var(--color-on-surface-variant)' }}>{label}</label>
              <input type="text" value={form[id]} onChange={set(id)}
                className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
                style={inputStyle(id)} />
              {errors[id] && <p className="text-xs mt-1" style={{ color: '#dc2626' }}>{errors[id][0]}</p>}
            </div>
          ))}
        </div>

        {[
          { id: 'email', label: 'Adresse email', type: 'email' },
          { id: 'phone', label: 'Téléphone',     type: 'text'  },
        ].map(({ id, label, type }) => (
          <div key={id}>
            <label className="block text-xs font-semibold mb-1"
              style={{ color: 'var(--color-on-surface-variant)' }}>{label}</label>
            <input type={type} value={form[id]} onChange={set(id)}
              className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
              style={inputStyle(id)} />
            {errors[id] && <p className="text-xs mt-1" style={{ color: '#dc2626' }}>{errors[id][0]}</p>}
          </div>
        ))}

        <div className="flex items-center gap-3 pt-1">
          <button type="submit" disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold transition-all hover:opacity-90 disabled:opacity-50"
            style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}>
            {saving
              ? <span className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin border-white" />
              : <span className="material-symbols-outlined" style={{ fontSize: 16 }}>save</span>}
            Enregistrer
          </button>
          {success && (
            <span className="text-sm font-semibold flex items-center gap-1" style={{ color: '#16a34a' }}>
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>check_circle</span>
              Profil mis à jour
            </span>
          )}
        </div>
      </form>
    </div>
  )
}

// ── Sécurité ─────────────────────────────────────────────────────────────────

function SecuritySection() {
  const [form, setForm]     = useState({ current_password: '', new_password: '', confirm_password: '' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [show, setShow]     = useState(false)

  const set = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }))
  const t   = show ? 'text' : 'password'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setSaving(true)
    setSuccess(false)
    try {
      await api.post('/accounts/change-password/', form)
      setSuccess(true)
      setForm({ current_password: '', new_password: '', confirm_password: '' })
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setErrors(err.response?.data || {})
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="bg-white rounded-xl p-6"
      style={{ border: '1px solid var(--color-outline-variant)', boxShadow: '0 4px 20px rgba(26,26,46,0.05)' }}>
      <h3 className="text-sm font-bold mb-5" style={{ color: 'var(--color-on-surface)' }}>
        Changer le mot de passe
      </h3>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" style={{ maxWidth: 440 }}>
        {[
          { id: 'current_password', label: 'Mot de passe actuel'              },
          { id: 'new_password',     label: 'Nouveau mot de passe'             },
          { id: 'confirm_password', label: 'Confirmer le nouveau mot de passe' },
        ].map(({ id, label }) => (
          <div key={id}>
            <label className="block text-xs font-semibold mb-1"
              style={{ color: 'var(--color-on-surface-variant)' }}>{label}</label>
            <input type={t} value={form[id]} onChange={set(id)} required
              className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
              style={{
                border: `1px solid ${errors[id] ? '#dc2626' : 'var(--color-outline-variant)'}`,
                backgroundColor: 'var(--color-surface-container-low)',
              }} />
            {errors[id] && <p className="text-xs mt-1" style={{ color: '#dc2626' }}>{errors[id][0]}</p>}
          </div>
        ))}

        <button type="button" onClick={() => setShow(v => !v)}
          className="flex items-center gap-1.5 text-xs self-start hover:opacity-70 transition-opacity"
          style={{ color: 'var(--color-on-surface-variant)' }}>
          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>
            {show ? 'visibility_off' : 'visibility'}
          </span>
          {show ? 'Masquer' : 'Afficher'} les mots de passe
        </button>

        <div className="flex items-center gap-3 pt-1">
          <button type="submit" disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold transition-all hover:opacity-90 disabled:opacity-50"
            style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}>
            {saving
              ? <span className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin border-white" />
              : <span className="material-symbols-outlined" style={{ fontSize: 16 }}>lock_reset</span>}
            Mettre à jour
          </button>
          {success && (
            <span className="text-sm font-semibold flex items-center gap-1" style={{ color: '#16a34a' }}>
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>check_circle</span>
              Mot de passe modifié
            </span>
          )}
        </div>
      </form>
    </div>
  )
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function ManagerSettingsPage() {
  const [tab, setTab] = useState('profile')

  return (
    <ManagerLayout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-1" style={{ color: 'var(--color-on-surface)' }}>Paramètres</h1>
        <p style={{ color: 'var(--color-on-surface-variant)' }}>
          Gérez votre profil et la sécurité de votre compte.
        </p>
      </div>

      <div className="flex gap-2 mb-6">
        {TABS.map(({ key, label, icon }) => (
          <button key={key} onClick={() => setTab(key)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all"
            style={{
              backgroundColor: tab === key ? 'var(--color-primary)' : 'var(--color-surface-container)',
              color: tab === key ? 'white' : 'var(--color-on-surface-variant)',
            }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>{icon}</span>
            {label}
          </button>
        ))}
      </div>

      {tab === 'profile'  && <ProfileSection />}
      {tab === 'security' && <SecuritySection />}
    </ManagerLayout>
  )
}
