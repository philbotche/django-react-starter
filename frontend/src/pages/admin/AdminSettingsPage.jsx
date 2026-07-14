import { useState, useEffect, useRef } from 'react'
import AdminLayout from '../../components/layout/AdminLayout'
import { useAuth } from '../../context/AuthContext'
import api from '../../lib/api'

const TABS = [
  { key: 'site',     label: 'Apparence du site', icon: 'palette' },
  { key: 'profile',  label: 'Mon profil',         icon: 'person'  },
  { key: 'security', label: 'Sécurité',           icon: 'lock'    },
]

// ── Section Apparence ────────────────────────────────────────────────────────

function SiteSection() {
  const [settings, setSettings] = useState({ logo_url: null, favicon_url: null })
  const [saving, setSaving]     = useState(null)
  const logoRef    = useRef()
  const faviconRef = useRef()

  useEffect(() => {
    api.get('/settings/').then(({ data }) => setSettings(data))
  }, [])

  const handleUpload = async (field, file) => {
    if (!file) return
    const form = new FormData()
    form.append(field, file)
    setSaving(field)
    try {
      const { data } = await api.patch('/settings/', form, { headers: { 'Content-Type': undefined } })
      setSettings(data)
      if (field === 'favicon' && data.favicon_url) {
        const link = document.querySelector("link[rel='icon']") || document.createElement('link')
        link.rel = 'icon'
        link.href = data.favicon_url
        document.head.appendChild(link)
      }
    } finally {
      setSaving(null)
    }
  }

  const handleRemove = async (field) => {
    setSaving(field + '_remove')
    try {
      const form = new FormData()
      form.append(field, '')
      const { data } = await api.patch('/settings/', form, { headers: { 'Content-Type': undefined } })
      setSettings(data)
    } finally {
      setSaving(null)
    }
  }

  const MediaCard = ({ field, label, icon, inputRef, urlKey, hint }) => (
    <div className="bg-white rounded-xl p-6"
      style={{ border: '1px solid var(--color-outline-variant)', boxShadow: '0 4px 20px rgba(26,26,46,0.05)' }}>
      <h3 className="text-sm font-bold mb-4" style={{ color: 'var(--color-on-surface)' }}>{label}</h3>
      <div className="flex items-center gap-5">
        <div className="w-24 h-24 rounded-xl flex items-center justify-center overflow-hidden flex-shrink-0"
          style={{ backgroundColor: 'var(--color-surface-container)', border: '2px dashed var(--color-outline-variant)' }}>
          {settings[urlKey]
            ? <img src={settings[urlKey]} alt={label} className="w-full h-full object-contain p-2" />
            : <span className="material-symbols-outlined" style={{ fontSize: 32, color: 'var(--color-outline)' }}>{icon}</span>}
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>{hint}</p>
          <div className="flex gap-2">
            <input ref={inputRef} type="file" accept="image/*" className="hidden"
              onChange={e => handleUpload(field, e.target.files[0])} />
            <button onClick={() => inputRef.current.click()}
              disabled={saving === field}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all hover:opacity-80 disabled:opacity-50"
              style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}>
              {saving === field
                ? <span className="w-3 h-3 border-2 border-t-transparent rounded-full animate-spin border-white" />
                : <span className="material-symbols-outlined" style={{ fontSize: 14 }}>upload</span>}
              {settings[urlKey] ? 'Remplacer' : 'Téléverser'}
            </button>
            {settings[urlKey] && (
              <button onClick={() => handleRemove(field)}
                disabled={saving === field + '_remove'}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all hover:opacity-80 disabled:opacity-50"
                style={{ backgroundColor: '#fee2e2', color: '#dc2626' }}>
                <span className="material-symbols-outlined" style={{ fontSize: 14 }}>delete</span>
                Supprimer
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex flex-col gap-5">
      <MediaCard field="logo"    label="Logo du site"  icon="image"   inputRef={logoRef}
        urlKey="logo_url"    hint="Format recommandé : PNG transparent, 200×60 px." />
      <MediaCard field="favicon" label="Favicon"       icon="language" inputRef={faviconRef}
        urlKey="favicon_url" hint="Format recommandé : PNG carré, 32×32 ou 64×64 px." />
    </div>
  )
}

// ── Section Profil ───────────────────────────────────────────────────────────

function ProfileSection() {
  const { user, login } = useAuth()
  const [form, setForm]   = useState({ first_name: '', last_name: '', email: '', phone: '' })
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

  const set = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }))

  const fields = [
    { id: 'first_name', label: 'Prénom',    half: true  },
    { id: 'last_name',  label: 'Nom',       half: true  },
    { id: 'email',      label: 'Email',     half: false },
    { id: 'phone',      label: 'Téléphone', half: false },
  ]

  return (
    <div className="bg-white rounded-xl p-6"
      style={{ border: '1px solid var(--color-outline-variant)', boxShadow: '0 4px 20px rgba(26,26,46,0.05)' }}>
      <h3 className="text-sm font-bold mb-5" style={{ color: 'var(--color-on-surface)' }}>Informations personnelles</h3>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">
          {fields.filter(f => f.half).map(({ id, label }) => (
            <div key={id}>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--color-on-surface-variant)' }}>{label}</label>
              <input type="text" value={form[id]} onChange={set(id)}
                className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
                style={{ border: `1px solid ${errors[id] ? '#dc2626' : 'var(--color-outline-variant)'}`, backgroundColor: 'var(--color-surface-container-low)' }} />
              {errors[id] && <p className="text-xs mt-1" style={{ color: '#dc2626' }}>{errors[id][0]}</p>}
            </div>
          ))}
        </div>
        {fields.filter(f => !f.half).map(({ id, label }) => (
          <div key={id}>
            <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--color-on-surface-variant)' }}>{label}</label>
            <input type="text" value={form[id]} onChange={set(id)}
              className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
              style={{ border: `1px solid ${errors[id] ? '#dc2626' : 'var(--color-outline-variant)'}`, backgroundColor: 'var(--color-surface-container-low)' }} />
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

// ── Section Sécurité ─────────────────────────────────────────────────────────

function SecuritySection() {
  const [form, setForm]     = useState({ current_password: '', new_password: '', confirm_password: '' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [show, setShow]     = useState(false)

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

  const set = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }))
  const t   = show ? 'text' : 'password'

  return (
    <div className="bg-white rounded-xl p-6"
      style={{ border: '1px solid var(--color-outline-variant)', boxShadow: '0 4px 20px rgba(26,26,46,0.05)' }}>
      <h3 className="text-sm font-bold mb-5" style={{ color: 'var(--color-on-surface)' }}>Changer le mot de passe</h3>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" style={{ maxWidth: 420 }}>
        {[
          { id: 'current_password', label: 'Mot de passe actuel' },
          { id: 'new_password',     label: 'Nouveau mot de passe' },
          { id: 'confirm_password', label: 'Confirmer le nouveau mot de passe' },
        ].map(({ id, label }) => (
          <div key={id}>
            <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--color-on-surface-variant)' }}>{label}</label>
            <input type={t} value={form[id]} onChange={set(id)} required
              className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
              style={{ border: `1px solid ${errors[id] ? '#dc2626' : 'var(--color-outline-variant)'}`, backgroundColor: 'var(--color-surface-container-low)' }} />
            {errors[id] && <p className="text-xs mt-1" style={{ color: '#dc2626' }}>{errors[id][0]}</p>}
          </div>
        ))}
        <button type="button" onClick={() => setShow(v => !v)}
          className="flex items-center gap-1.5 text-xs self-start hover:opacity-70"
          style={{ color: 'var(--color-on-surface-variant)' }}>
          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>{show ? 'visibility_off' : 'visibility'}</span>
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

// ── Page principale ──────────────────────────────────────────────────────────

export default function AdminSettingsPage() {
  const [tab, setTab] = useState('site')

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-1" style={{ color: 'var(--color-on-surface)' }}>Paramètres</h1>
        <p style={{ color: 'var(--color-on-surface-variant)' }}>
          Gérez les paramètres de la plateforme et votre profil administrateur.
        </p>
      </div>

      {/* Onglets */}
      <div className="flex gap-1 mb-6 flex-wrap">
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

      {tab === 'site'     && <SiteSection />}
      {tab === 'profile'  && <ProfileSection />}
      {tab === 'security' && <SecuritySection />}
    </AdminLayout>
  )
}
