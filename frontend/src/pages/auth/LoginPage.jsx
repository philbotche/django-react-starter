import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff } from 'lucide-react'
import AuthLayout from '../../components/auth/AuthLayout'
import Button from '../../components/ui/Button'
import { useAuth } from '../../context/AuthContext'

function Field({ label, error, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-semibold" style={{ color: 'var(--color-on-surface)' }}>
        {label}
      </label>
      {children}
      {error && <p className="text-xs" style={{ color: 'var(--color-error)' }}>{error}</p>}
    </div>
  )
}

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [form, setForm] = useState({ username: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const inputStyle = (field) => ({
    borderColor: errors[field] ? 'var(--color-error)' : 'var(--color-outline-variant)',
    color: 'var(--color-on-surface)',
    backgroundColor: 'var(--color-surface)',
  })

  const onFocus = (e) => {
    e.target.style.borderColor = 'var(--color-primary)'
    e.target.style.boxShadow = '0 0 0 3px rgba(0,98,98,0.12)'
  }
  const onBlurReset = (field) => (e) => {
    e.target.style.borderColor = errors[field] ? 'var(--color-error)' : 'var(--color-outline-variant)'
    e.target.style.boxShadow = 'none'
  }

  const validate = () => {
    const errs = {}
    if (!form.username.trim()) errs.username = "Le nom d'utilisateur ou l'email est requis."
    if (!form.password)        errs.password = 'Le mot de passe est requis.'
    return errs
  }

  const handleBlur = (field) => () => {
    const errs = validate()
    if (errs[field]) setErrors((p) => ({ ...p, [field]: errs[field] }))
    else setErrors((p) => ({ ...p, [field]: '' }))
  }

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }))
    setErrors((p) => ({ ...p, [e.target.name]: '' }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }

    setLoading(true)
    try {
      const user = await login(form.username, form.password)
      if (user.role === 'admin')   navigate('/admin')
      else if (user.role === 'manager') navigate('/gestionnaire')
      else navigate('/')
    } catch {
      setErrors({ global: 'Identifiants incorrects. Veuillez réessayer.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--color-on-surface)' }}>
            Bienvenue
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
            Accédez à votre espace santé sécurisé
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Field label="Nom d'utilisateur ou Email" error={errors.username}>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-outline)' }}>
                <Mail size={18} />
              </span>
              <input
                name="username"
                type="text"
                placeholder="votre@email.com"
                value={form.username}
                onChange={handleChange}
                onFocus={onFocus}
                onBlur={handleBlur('username')}
                autoComplete="username"
                className="w-full h-12 border rounded-xl text-sm outline-none pl-10 pr-4"
                style={inputStyle('username')}
              />
            </div>
          </Field>

          <Field label="Mot de passe" error={errors.password}>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-outline)' }}>
                <Lock size={18} />
              </span>
              <input
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                onFocus={onFocus}
                onBlur={handleBlur('password')}
                autoComplete="current-password"
                className="w-full h-12 border rounded-xl text-sm outline-none pl-10 pr-12"
                style={inputStyle('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--color-outline)' }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </Field>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded"
                style={{ accentColor: 'var(--color-primary)' }}
              />
              <span className="text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
                Se souvenir de moi
              </span>
            </label>
            <Link to="/mot-de-passe-oublie"
              className="text-sm font-semibold hover:underline"
              style={{ color: 'var(--color-primary)' }}>
              Mot de passe oublié ?
            </Link>
          </div>

          {errors.global && (
            <p className="text-sm px-4 py-3 rounded-xl"
              style={{ color: 'var(--color-on-error-container)', backgroundColor: 'var(--color-error-container)' }}>
              {errors.global}
            </p>
          )}

          <Button type="submit" loading={loading}>Se connecter</Button>
        </form>

        <div className="flex items-center gap-4">
          <div className="flex-1 h-px" style={{ backgroundColor: 'var(--color-outline-variant)' }} />
          <span className="text-xs" style={{ color: 'var(--color-outline)' }}>ou</span>
          <div className="flex-1 h-px" style={{ backgroundColor: 'var(--color-outline-variant)' }} />
        </div>

        <p className="text-center text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
          Pas encore de compte ?{' '}
          <Link to="/inscription" className="font-semibold hover:underline" style={{ color: 'var(--color-primary)' }}>
            S'inscrire
          </Link>
        </p>
      </div>
    </AuthLayout>
  )
}
