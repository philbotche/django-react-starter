import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import AppHeader from '../components/layout/AppHeader'
import AppFooter from '../components/layout/AppFooter'
import api from '../lib/api'

const SUBJECTS = [
  'Signaler une erreur sur un établissement',
  'Soumettre une suggestion',
  'Problème technique',
  'Demande de partenariat',
  'Autre',
]

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    document.title = 'Contact — Santé Sassandra'
  }, [])

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await api.post('/settings/contact/', form)
      setSuccess(true)
    } catch (err) {
      const detail = err.response?.data?.detail
      if (err.response?.status === 429) {
        setError('Trop de messages envoyés. Veuillez patienter avant de réessayer.')
      } else {
        setError(detail || 'Une erreur est survenue. Veuillez réessayer.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--color-surface)' }}>
      <AppHeader />

      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-12">
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-sm mb-6 transition-colors"
          style={{ color: 'var(--color-primary)' }}
        >
          <span className="material-symbols-outlined text-base">arrow_back</span>
          Retour à l'accueil
        </Link>

        <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-on-surface)' }}>
          Contactez-nous
        </h1>
        <p className="text-sm mb-8" style={{ color: 'var(--color-on-surface-variant)' }}>
          Une question, une erreur à signaler, une suggestion ? Écrivez-nous.
        </p>

        {success ? (
          <div
            className="rounded-xl p-8 flex flex-col items-center gap-4 text-center"
            style={{ backgroundColor: 'var(--color-secondary-container)' }}
          >
            <span className="material-symbols-outlined text-5xl" style={{ color: 'var(--color-primary)' }}>
              mark_email_read
            </span>
            <h2 className="text-xl font-semibold" style={{ color: 'var(--color-on-surface)' }}>
              Message envoyé !
            </h2>
            <p className="text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
              Nous avons bien reçu votre message et vous répondrons dans les meilleurs délais.
            </p>
            <button
              onClick={() => { setSuccess(false); setForm({ name: '', email: '', subject: '', message: '' }) }}
              className="mt-2 px-6 py-2 rounded-lg text-sm font-medium transition-opacity hover:opacity-80"
              style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-on-primary)' }}
            >
              Envoyer un autre message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium" style={{ color: 'var(--color-on-surface-variant)' }}>
                  Nom complet <span style={{ color: 'var(--color-error)' }}>*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Votre nom"
                  required
                  maxLength={100}
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                  style={{
                    border: '1.5px solid var(--color-outline-variant)',
                    backgroundColor: 'var(--color-surface-container)',
                    color: 'var(--color-on-surface)',
                  }}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium" style={{ color: 'var(--color-on-surface-variant)' }}>
                  Adresse e-mail <span style={{ color: 'var(--color-error)' }}>*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="votre@email.com"
                  required
                  maxLength={254}
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                  style={{
                    border: '1.5px solid var(--color-outline-variant)',
                    backgroundColor: 'var(--color-surface-container)',
                    color: 'var(--color-on-surface)',
                  }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium" style={{ color: 'var(--color-on-surface-variant)' }}>
                Sujet <span style={{ color: 'var(--color-error)' }}>*</span>
              </label>
              <select
                name="subject"
                value={form.subject}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                style={{
                  border: '1.5px solid var(--color-outline-variant)',
                  backgroundColor: 'var(--color-surface-container)',
                  color: form.subject ? 'var(--color-on-surface)' : 'var(--color-on-surface-variant)',
                }}
              >
                <option value="">Choisir un sujet…</option>
                {SUBJECTS.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium" style={{ color: 'var(--color-on-surface-variant)' }}>
                Message <span style={{ color: 'var(--color-error)' }}>*</span>
              </label>
              <textarea
                name="message"
                value={form.message}
                onChange={handleChange}
                placeholder="Décrivez votre demande…"
                required
                rows={6}
                maxLength={5000}
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all resize-none"
                style={{
                  border: '1.5px solid var(--color-outline-variant)',
                  backgroundColor: 'var(--color-surface-container)',
                  color: 'var(--color-on-surface)',
                }}
              />
              <span className="text-xs self-end" style={{ color: 'var(--color-on-surface-variant)' }}>
                {form.message.length} / 5000
              </span>
            </div>

            {error && (
              <p className="text-sm px-4 py-3 rounded-xl" style={{ backgroundColor: 'var(--color-error-container)', color: 'var(--color-on-error-container)' }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-semibold text-sm transition-opacity flex items-center justify-center gap-2"
              style={{
                backgroundColor: 'var(--color-primary)',
                color: 'var(--color-on-primary)',
                opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-t-transparent rounded-full animate-spin"
                  style={{ borderColor: 'var(--color-on-primary)', borderTopColor: 'transparent' }} />
              ) : (
                <>
                  <span className="material-symbols-outlined text-base">send</span>
                  Envoyer le message
                </>
              )}
            </button>
          </form>
        )}
      </main>

      <AppFooter />
    </div>
  )
}
