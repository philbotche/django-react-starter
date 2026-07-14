import { useState, useEffect, useRef } from 'react'
import AdminLayout from '../../components/layout/AdminLayout'
import { useAuth } from '../../context/AuthContext'
import api from '../../lib/api'

const TABS = [
  { key: 'site',      label: 'Apparence du site',   icon: 'palette'           },
  { key: 'profile',   label: 'Mon profil',           icon: 'person'            },
  { key: 'security',  label: 'Sécurité',             icon: 'lock'              },
  { key: 'emergency', label: 'Contacts d\'urgence',  icon: 'emergency'         },
  { key: 'garde',     label: 'Paramètre garde',      icon: 'local_pharmacy'    },
]

const EMERGENCY_TYPE_OPTIONS = [
  { value: 'samu',        label: 'SAMU',     icon: 'local_hospital'  },
  { value: 'firefighter', label: 'Pompiers', icon: 'fire_truck'      },
  { value: 'police',      label: 'Police',   icon: 'local_police'    },
  { value: 'hospital',    label: 'Hôpital',  icon: 'emergency'       },
  { value: 'other',       label: 'Autre',    icon: 'call'            },
]

const TYPE_ICON = {
  samu: 'local_hospital', firefighter: 'fire_truck',
  police: 'local_police', hospital: 'emergency', other: 'call',
}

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

// ── Section Urgences ─────────────────────────────────────────────────────────

function EmergencySection() {
  const [contacts, setContacts] = useState([])
  const [loading, setLoading]   = useState(true)
  const [editTarget, setEditTarget] = useState(null)
  const [showForm, setShowForm]     = useState(false)

  const fetchContacts = () => {
    setLoading(true)
    api.get('/emergencies/contacts/')
      .then(({ data }) => setContacts(data.results ?? data))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchContacts() }, [])

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer ce contact ?')) return
    await api.delete(`/emergencies/contacts/${id}/`)
    setContacts(prev => prev.filter(c => c.id !== id))
  }

  const handleSaved = (contact) => {
    setContacts(prev => {
      const idx = prev.findIndex(c => c.id === contact.id)
      if (idx >= 0) { const next = [...prev]; next[idx] = contact; return next }
      return [...prev, contact]
    })
    setEditTarget(null)
    setShowForm(false)
  }

  return (
    <div className="flex flex-col gap-4">
      {(showForm || editTarget) && (
        <ContactForm
          contact={editTarget}
          onSaved={handleSaved}
          onCancel={() => { setEditTarget(null); setShowForm(false) }}
        />
      )}

      <div className="bg-white rounded-xl overflow-hidden"
        style={{ border: '1px solid var(--color-outline-variant)', boxShadow: '0 4px 20px rgba(26,26,46,0.05)' }}>
        <div className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: '1px solid var(--color-outline-variant)' }}>
          <h3 className="text-sm font-bold" style={{ color: 'var(--color-on-surface)' }}>
            Liste des contacts
          </h3>
          {!showForm && !editTarget && (
            <button onClick={() => setShowForm(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all hover:opacity-80"
              style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}>
              <span className="material-symbols-outlined" style={{ fontSize: 14 }}>add</span>
              Ajouter
            </button>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-10">
            <span className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin"
              style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }} />
          </div>
        ) : contacts.length === 0 ? (
          <div className="py-10 text-center">
            <span className="material-symbols-outlined text-3xl mb-1 block" style={{ color: 'var(--color-outline)' }}>emergency</span>
            <p className="text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>Aucun contact d'urgence</p>
          </div>
        ) : (
          <div className="divide-y" style={{ borderColor: 'var(--color-outline-variant)' }}>
            {contacts.map(c => (
              <div key={c.id} className="flex items-center justify-between px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: '#fee2e2' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 18, color: '#dc2626' }}>
                      {TYPE_ICON[c.type] || 'call'}
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold" style={{ color: 'var(--color-on-surface)' }}>{c.name}</p>
                      {!c.is_active && (
                        <span className="px-2 py-0.5 rounded-full text-xs font-bold"
                          style={{ backgroundColor: 'var(--color-surface-container-high)', color: 'var(--color-on-surface-variant)' }}>
                          Inactif
                        </span>
                      )}
                    </div>
                    <p className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
                      {c.phone}{c.description ? ` — ${c.description}` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => { setShowForm(false); setEditTarget(c) }}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold hover:opacity-80"
                    style={{ backgroundColor: 'var(--color-surface-container)', color: 'var(--color-on-surface-variant)' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 13 }}>edit</span>
                    Modifier
                  </button>
                  <button onClick={() => handleDelete(c.id)}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold hover:opacity-80"
                    style={{ backgroundColor: '#fee2e2', color: '#dc2626' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 13 }}>delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function ContactForm({ contact, onSaved, onCancel }) {
  const [form, setForm]     = useState({
    name: contact?.name || '', type: contact?.type || 'samu',
    phone: contact?.phone || '', description: contact?.description || '',
    order: contact?.order ?? 0, is_active: contact?.is_active ?? true,
  })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const set = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setSaving(true)
    try {
      const { data } = contact
        ? await api.patch(`/emergencies/contacts/${contact.id}/`, form)
        : await api.post('/emergencies/contacts/', form)
      onSaved(data)
    } catch (err) {
      setErrors(err.response?.data || {})
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="bg-white rounded-xl p-6"
      style={{ border: `2px solid var(--color-primary)`, boxShadow: '0 4px 20px rgba(26,26,46,0.08)' }}>
      <h3 className="text-sm font-bold mb-4" style={{ color: 'var(--color-primary)' }}>
        {contact ? 'Modifier le contact' : 'Nouveau contact d\'urgence'}
      </h3>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--color-on-surface-variant)' }}>Nom</label>
            <input type="text" value={form.name} onChange={set('name')} required
              className="w-full px-3 py-2 rounded-lg text-sm outline-none"
              style={{ border: `1px solid ${errors.name ? '#dc2626' : 'var(--color-outline-variant)'}`, backgroundColor: 'var(--color-surface-container-low)' }} />
            {errors.name && <p className="text-xs mt-1" style={{ color: '#dc2626' }}>{errors.name[0]}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--color-on-surface-variant)' }}>Type</label>
            <select value={form.type} onChange={set('type')}
              className="w-full px-3 py-2 rounded-lg text-sm outline-none"
              style={{ border: '1px solid var(--color-outline-variant)', backgroundColor: 'var(--color-surface-container-low)' }}>
              {EMERGENCY_TYPE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--color-on-surface-variant)' }}>Téléphone</label>
            <input type="text" value={form.phone} onChange={set('phone')} required
              className="w-full px-3 py-2 rounded-lg text-sm outline-none"
              style={{ border: `1px solid ${errors.phone ? '#dc2626' : 'var(--color-outline-variant)'}`, backgroundColor: 'var(--color-surface-container-low)' }} />
            {errors.phone && <p className="text-xs mt-1" style={{ color: '#dc2626' }}>{errors.phone[0]}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--color-on-surface-variant)' }}>Ordre d'affichage</label>
            <input type="number" min="0" value={form.order} onChange={set('order')}
              className="w-full px-3 py-2 rounded-lg text-sm outline-none"
              style={{ border: '1px solid var(--color-outline-variant)', backgroundColor: 'var(--color-surface-container-low)' }} />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--color-on-surface-variant)' }}>Description</label>
          <input type="text" value={form.description} onChange={set('description')}
            className="w-full px-3 py-2 rounded-lg text-sm outline-none"
            style={{ border: '1px solid var(--color-outline-variant)', backgroundColor: 'var(--color-surface-container-low)' }} />
        </div>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={form.is_active}
            onChange={e => setForm(p => ({ ...p, is_active: e.target.checked }))} />
          <span className="text-xs font-semibold" style={{ color: 'var(--color-on-surface-variant)' }}>Actif (visible dans le modal urgences)</span>
        </label>
        <div className="flex gap-3 pt-1">
          <button type="button" onClick={onCancel}
            className="px-5 py-2 rounded-full text-sm font-semibold hover:opacity-80"
            style={{ backgroundColor: 'var(--color-surface-container)', color: 'var(--color-on-surface-variant)' }}>
            Annuler
          </button>
          <button type="submit" disabled={saving}
            className="flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold hover:opacity-90 disabled:opacity-50"
            style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}>
            {saving
              ? <span className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin border-white" />
              : <span className="material-symbols-outlined" style={{ fontSize: 14 }}>save</span>}
            {contact ? 'Enregistrer' : 'Créer'}
          </button>
        </div>
      </form>
    </div>
  )
}

// ── Section Garde ────────────────────────────────────────────────────────────

function GardeSection() {
  const [days, setDays]     = useState('')
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError]   = useState('')

  useEffect(() => {
    api.get('/settings/').then(({ data }) => setDays(data.garde_period_days ?? 7))
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const val = parseInt(days)
    if (!val || val < 1) { setError('La durée doit être un nombre entier supérieur à 0.'); return }
    setSaving(true)
    try {
      const form = new FormData()
      form.append('garde_period_days', val)
      await api.patch('/settings/', form, { headers: { 'Content-Type': undefined } })
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch {
      setError('Erreur lors de la sauvegarde.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="bg-white rounded-xl p-6"
      style={{ border: '1px solid var(--color-outline-variant)', boxShadow: '0 4px 20px rgba(26,26,46,0.05)' }}>
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 rounded-full flex items-center justify-center"
          style={{ backgroundColor: 'rgba(0,98,98,0.1)' }}>
          <span className="material-symbols-outlined" style={{ color: 'var(--color-primary)' }}>local_pharmacy</span>
        </div>
        <div>
          <h3 className="text-sm font-bold" style={{ color: 'var(--color-on-surface)' }}>Durée d'une période de garde</h3>
          <p className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
            Nombre de jours couverts par chaque rotation de pharmacie de garde.
          </p>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" style={{ maxWidth: 320 }}>
        <div>
          <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--color-on-surface-variant)' }}>
            Durée (nombre de jours)
          </label>
          <div className="flex items-center gap-3">
            <input type="number" min="1" max="365" value={days}
              onChange={e => { setDays(e.target.value); setError('') }}
              className="w-28 px-3 py-2.5 rounded-lg text-sm outline-none text-center font-bold"
              style={{
                border: `1px solid ${error ? '#dc2626' : 'var(--color-outline-variant)'}`,
                backgroundColor: 'var(--color-surface-container-low)',
                color: 'var(--color-on-surface)',
              }} />
            <span className="text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>jour(s) par rotation</span>
          </div>
          {error && <p className="text-xs mt-1.5" style={{ color: '#dc2626' }}>{error}</p>}
        </div>
        <div className="flex items-center gap-3">
          <button type="submit" disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold hover:opacity-90 disabled:opacity-50"
            style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}>
            {saving
              ? <span className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin border-white" />
              : <span className="material-symbols-outlined" style={{ fontSize: 16 }}>save</span>}
            Enregistrer
          </button>
          {success && (
            <span className="text-sm font-semibold flex items-center gap-1" style={{ color: '#16a34a' }}>
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>check_circle</span>
              Paramètre enregistré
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

      {tab === 'site'      && <SiteSection />}
      {tab === 'profile'   && <ProfileSection />}
      {tab === 'security'  && <SecuritySection />}
      {tab === 'emergency' && <EmergencySection />}
      {tab === 'garde'     && <GardeSection />}
    </AdminLayout>
  )
}
