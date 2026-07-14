import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail } from 'lucide-react'
import AuthLayout from '../../components/auth/AuthLayout'
import Button from '../../components/ui/Button'
import api from '../../lib/api'

export default function ForgotPasswordPage() {
  const [email, setEmail]     = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent]       = useState(false)
  const [error, setError]     = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email.trim()) { setError('Veuillez saisir votre adresse email.'); return }
    setError('')
    setLoading(true)
    try {
      await api.post('/accounts/password-reset/', { email: email.trim() })
      setSent(true)
    } catch {
      setError('Une erreur est survenue. Veuillez réessayer.')
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <AuthLayout>
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
            style={{ backgroundColor: 'var(--color-primary-fixed)' }}>
            <span className="material-symbols-outlined text-3xl" style={{ color: 'var(--color-primary)' }}>
              mark_email_read
            </span>
          </div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--color-on-surface)' }}>
            Email envoyé !
          </h1>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--color-on-surface-variant)' }}>
            Si l'adresse <strong>{email}</strong> est associée à un compte,
            vous recevrez un lien de réinitialisation dans quelques instants.
          </p>
          <p className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
            Pensez à vérifier vos spams.
          </p>
          <Link to="/connexion"
            className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
            style={{ color: 'var(--color-primary)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>arrow_back</span>
            Retour à la connexion
          </Link>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--color-on-surface)' }}>
            Mot de passe oublié
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
            Entrez votre email pour recevoir un lien de réinitialisation.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold" style={{ color: 'var(--color-on-surface)' }}>
              Adresse email
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-outline)' }}>
                <Mail size={18} />
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError('') }}
                placeholder="votre@email.com"
                autoComplete="email"
                className="w-full h-12 border rounded-xl text-sm outline-none pl-10 pr-4"
                style={{
                  borderColor: error ? 'var(--color-error)' : 'var(--color-outline-variant)',
                  backgroundColor: 'var(--color-surface)',
                  color: 'var(--color-on-surface)',
                }}
                onFocus={e => { e.target.style.borderColor = 'var(--color-primary)'; e.target.style.boxShadow = '0 0 0 3px rgba(0,98,98,0.12)' }}
                onBlur={e => { e.target.style.borderColor = error ? 'var(--color-error)' : 'var(--color-outline-variant)'; e.target.style.boxShadow = 'none' }}
              />
            </div>
            {error && <p className="text-xs" style={{ color: 'var(--color-error)' }}>{error}</p>}
          </div>

          <Button type="submit" loading={loading}>
            Envoyer le lien de réinitialisation
          </Button>
        </form>

        <p className="text-center text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
          Vous vous souvenez de votre mot de passe ?{' '}
          <Link to="/connexion" className="font-semibold hover:underline" style={{ color: 'var(--color-primary)' }}>
            Se connecter
          </Link>
        </p>
      </div>
    </AuthLayout>
  )
}
