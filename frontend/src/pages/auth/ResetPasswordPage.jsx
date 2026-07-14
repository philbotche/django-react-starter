import { useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { Lock, Eye, EyeOff } from 'lucide-react'
import AuthLayout from '../../components/auth/AuthLayout'
import Button from '../../components/ui/Button'
import api from '../../lib/api'

export default function ResetPasswordPage() {
  const { uid, token } = useParams()
  const navigate = useNavigate()

  const [form, setForm]     = useState({ new_password: '', confirm_password: '' })
  const [show, setShow]     = useState(false)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const set = (f) => (e) => { setForm(p => ({ ...p, [f]: e.target.value })); setErrors(p => ({ ...p, [f]: '' })) }
  const t   = show ? 'text' : 'password'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})

    if (form.new_password !== form.confirm_password) {
      setErrors({ confirm_password: 'Les mots de passe ne correspondent pas.' })
      return
    }

    setLoading(true)
    try {
      await api.post('/accounts/password-reset/confirm/', {
        uid,
        token,
        new_password:     form.new_password,
        confirm_password: form.confirm_password,
      })
      setSuccess(true)
      setTimeout(() => navigate('/connexion'), 3000)
    } catch (err) {
      const data = err.response?.data || {}
      if (data.detail) setErrors({ global: data.detail })
      else setErrors(Object.fromEntries(Object.entries(data).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])))
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = (field) => ({
    borderColor: errors[field] ? 'var(--color-error)' : 'var(--color-outline-variant)',
    backgroundColor: 'var(--color-surface)',
    color: 'var(--color-on-surface)',
  })

  if (success) {
    return (
      <AuthLayout>
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
            style={{ backgroundColor: '#dcfce7' }}>
            <span className="material-symbols-outlined text-3xl" style={{ color: '#16a34a' }}>
              check_circle
            </span>
          </div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--color-on-surface)' }}>
            Mot de passe réinitialisé !
          </h1>
          <p className="text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
            Votre mot de passe a été mis à jour. Vous allez être redirigé vers la connexion…
          </p>
          <Link to="/connexion"
            className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
            style={{ color: 'var(--color-primary)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>arrow_back</span>
            Se connecter maintenant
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
            Nouveau mot de passe
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
            Choisissez un mot de passe sécurisé (min. 8 caractères, 1 majuscule, 1 chiffre).
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            { id: 'new_password',     label: 'Nouveau mot de passe'  },
            { id: 'confirm_password', label: 'Confirmer le mot de passe' },
          ].map(({ id, label }) => (
            <div key={id} className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold" style={{ color: 'var(--color-on-surface)' }}>{label}</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-outline)' }}>
                  <Lock size={18} />
                </span>
                <input
                  type={t}
                  value={form[id]}
                  onChange={set(id)}
                  placeholder="••••••••"
                  className="w-full h-12 border rounded-xl text-sm outline-none pl-10 pr-12"
                  style={inputStyle(id)}
                  onFocus={e => { e.target.style.borderColor = 'var(--color-primary)'; e.target.style.boxShadow = '0 0 0 3px rgba(0,98,98,0.12)' }}
                  onBlur={e => { e.target.style.borderColor = errors[id] ? 'var(--color-error)' : 'var(--color-outline-variant)'; e.target.style.boxShadow = 'none' }}
                />
                {id === 'new_password' && (
                  <button type="button" onClick={() => setShow(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--color-outline)' }}>
                    {show ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                )}
              </div>
              {errors[id] && <p className="text-xs" style={{ color: 'var(--color-error)' }}>{errors[id]}</p>}
            </div>
          ))}

          {errors.global && (
            <p className="text-sm px-4 py-3 rounded-xl"
              style={{ color: 'var(--color-on-error-container)', backgroundColor: 'var(--color-error-container)' }}>
              {errors.global}
            </p>
          )}

          <Button type="submit" loading={loading}>
            Réinitialiser le mot de passe
          </Button>
        </form>

        <p className="text-center text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
          <Link to="/connexion" className="font-semibold hover:underline" style={{ color: 'var(--color-primary)' }}>
            Retour à la connexion
          </Link>
        </p>
      </div>
    </AuthLayout>
  )
}
