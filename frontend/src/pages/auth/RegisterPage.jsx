import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, Mail, Phone, Lock, Eye, EyeOff, CheckCircle } from 'lucide-react'
import AuthLayout from '../../components/auth/AuthLayout'
import Button from '../../components/ui/Button'
import PasswordStrength from '../../components/ui/PasswordStrength'
import { useAuth } from '../../context/AuthContext'
import { validateCIPhone } from '../../lib/phone'
import {
  validateName,
  validateUsername,
  validateEmail,
  validatePassword,
  validatePasswordConfirm,
  validateRegisterForm,
} from '../../lib/validators'

const INITIAL_FORM = {
  first_name: '',
  last_name: '',
  username: '',
  email: '',
  phone: '',
  password: '',
  password_confirm: '',
}

// Champ générique avec label + icône + erreur
function Field({ label, error, required = false, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-semibold" style={{ color: 'var(--color-on-surface)' }}>
        {label}
        {!required && <span className="font-normal ml-1" style={{ color: 'var(--color-outline)' }}>(optionnel)</span>}
      </label>
      {children}
      {error && <p className="text-xs" style={{ color: 'var(--color-error)' }}>{error}</p>}
    </div>
  )
}

// Input stylisé réutilisable
function StyledInput({ icon: Icon, error, rightSlot, ...props }) {
  const [focused, setFocused] = useState(false)

  return (
    <div className="relative">
      {Icon && (
        <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: focused ? 'var(--color-primary)' : 'var(--color-outline)' }}>
          <Icon size={18} />
        </span>
      )}
      <input
        className="w-full h-12 border rounded-xl text-sm outline-none transition-all"
        style={{
          paddingLeft: Icon ? '2.5rem' : '1rem',
          paddingRight: rightSlot ? '3rem' : '1rem',
          borderColor: error ? 'var(--color-error)' : focused ? 'var(--color-primary)' : 'var(--color-outline-variant)',
          boxShadow: focused ? '0 0 0 3px rgba(0,98,98,0.12)' : 'none',
          color: 'var(--color-on-surface)',
          backgroundColor: 'var(--color-surface)',
        }}
        onFocus={() => setFocused(true)}
        onBlur={(e) => { setFocused(false); props.onBlur?.(e) }}
        {...props}
      />
      {rightSlot && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2">{rightSlot}</div>
      )}
    </div>
  )
}

export default function RegisterPage() {
  const navigate = useNavigate()
  const { register, login } = useAuth()

  const [form, setForm] = useState(INITIAL_FORM)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const [phoneOperator, setPhoneOperator] = useState('')

  const setFieldError = (field, msg) =>
    setErrors((p) => ({ ...p, [field]: msg || '' }))

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((p) => ({ ...p, [name]: value }))
    setErrors((p) => ({ ...p, [name]: '' }))

    if (name === 'phone') {
      const r = validateCIPhone(value)
      setPhoneOperator(r.valid && r.operator ? r.operator : '')
      if (value && !r.valid) setFieldError('phone', r.error)
    }
  }

  // Validation champ par champ au blur
  const handleBlur = (field) => () => {
    const validators = {
      first_name:       () => validateName(form.first_name, 'Le prénom'),
      last_name:        () => validateName(form.last_name, 'Le nom'),
      username:         () => validateUsername(form.username),
      email:            () => validateEmail(form.email),
      password:         () => validatePassword(form.password),
      password_confirm: () => validatePasswordConfirm(form.password_confirm, form.password),
      phone: () => {
        if (!form.phone) return null
        const r = validateCIPhone(form.phone)
        return r.valid ? null : r.error
      },
    }
    setFieldError(field, validators[field]?.())
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validateRegisterForm(form, validateCIPhone)
    if (Object.keys(errs).length) { setErrors(errs); return }

    setLoading(true)
    try {
      const payload = { ...form }
      // Normalise le téléphone avant envoi
      if (payload.phone) {
        const r = validateCIPhone(payload.phone)
        if (r.normalized) payload.phone = r.normalized
      }
      await register(payload)
      await login(form.username, form.password)
      navigate('/')
    } catch (err) {
      const data = err.response?.data
      if (data && typeof data === 'object') setErrors(data)
      else setErrors({ global: 'Une erreur est survenue. Veuillez réessayer.' })
    } finally {
      setLoading(false)
    }
  }

  const eyeButton = (show, toggle) => (
    <button type="button" onClick={toggle} style={{ color: 'var(--color-outline)' }}>
      {show ? <EyeOff size={18} /> : <Eye size={18} />}
    </button>
  )

  return (
    <AuthLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--color-on-surface)' }}>
            Créer un compte
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
            Rejoignez la communauté Sassandra Santé
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Prénom + Nom */}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Prénom" error={errors.first_name} required>
              <StyledInput
                name="first_name" type="text" placeholder="Ama"
                icon={User} value={form.first_name}
                onChange={handleChange} onBlur={handleBlur('first_name')}
                error={errors.first_name} autoComplete="given-name"
              />
            </Field>
            <Field label="Nom" error={errors.last_name} required>
              <StyledInput
                name="last_name" type="text" placeholder="Kouassi"
                icon={User} value={form.last_name}
                onChange={handleChange} onBlur={handleBlur('last_name')}
                error={errors.last_name} autoComplete="family-name"
              />
            </Field>
          </div>

          {/* Nom d'utilisateur */}
          <Field label="Nom d'utilisateur" error={errors.username} required>
            <StyledInput
              name="username" type="text" placeholder="ama.kouassi"
              icon={User} value={form.username}
              onChange={handleChange} onBlur={handleBlur('username')}
              error={errors.username} autoComplete="username"
            />
            {!errors.username && form.username.length >= 3 && (
              <p className="text-xs mt-0.5" style={{ color: 'var(--color-outline)' }}>
                3–30 caractères, lettres/chiffres/tirets uniquement.
              </p>
            )}
          </Field>

          {/* Email */}
          <Field label="Email" error={errors.email} required>
            <StyledInput
              name="email" type="email" placeholder="votre@email.com"
              icon={Mail} value={form.email}
              onChange={handleChange} onBlur={handleBlur('email')}
              error={errors.email} autoComplete="email"
            />
          </Field>

          {/* Téléphone */}
          <Field label="Téléphone" error={errors.phone}>
            <StyledInput
              name="phone" type="tel" placeholder="07 00 00 00 00"
              icon={Phone} value={form.phone}
              onChange={handleChange} onBlur={handleBlur('phone')}
              error={errors.phone} autoComplete="tel"
            />
            {phoneOperator && (
              <p className="flex items-center gap-1.5 mt-0.5 text-xs font-medium"
                style={{ color: 'var(--color-primary)' }}>
                <CheckCircle size={13} /> {phoneOperator} détecté
              </p>
            )}
            {!errors.phone && !phoneOperator && (
              <p className="text-xs mt-0.5" style={{ color: 'var(--color-outline)' }}>
                Format ivoirien : 07/05/01 (mobile) ou 27/25/21 (fixe) + 8 chiffres.
              </p>
            )}
          </Field>

          {/* Mot de passe */}
          <Field label="Mot de passe" error={errors.password} required>
            <StyledInput
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              icon={Lock} value={form.password}
              onChange={handleChange} onBlur={handleBlur('password')}
              error={errors.password} autoComplete="new-password"
              rightSlot={eyeButton(showPassword, () => setShowPassword((v) => !v))}
            />
            <PasswordStrength password={form.password} />
          </Field>

          {/* Confirmation */}
          <Field label="Confirmer le mot de passe" error={errors.password_confirm} required>
            <StyledInput
              name="password_confirm"
              type={showConfirm ? 'text' : 'password'}
              placeholder="••••••••"
              icon={Lock} value={form.password_confirm}
              onChange={handleChange} onBlur={handleBlur('password_confirm')}
              error={errors.password_confirm} autoComplete="new-password"
              rightSlot={eyeButton(showConfirm, () => setShowConfirm((v) => !v))}
            />
          </Field>

          {errors.global && (
            <p className="text-sm px-4 py-3 rounded-xl"
              style={{ color: 'var(--color-on-error-container)', backgroundColor: 'var(--color-error-container)' }}>
              {errors.global}
            </p>
          )}

          <Button type="submit" loading={loading}>Créer mon compte</Button>
        </form>

        <p className="text-center text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
          Déjà un compte ?{' '}
          <Link to="/connexion" className="font-semibold hover:underline" style={{ color: 'var(--color-primary)' }}>
            Se connecter
          </Link>
        </p>
      </div>
    </AuthLayout>
  )
}
