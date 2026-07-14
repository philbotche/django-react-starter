// ── Prénom / Nom ──────────────────────────────────────────────────────────────
export function validateName(value, label = 'Ce champ') {
  if (!value?.trim()) return `${label} est requis.`
  if (value.trim().length < 2) return `${label} doit contenir au moins 2 caractères.`
  if (value.trim().length > 50) return `${label} ne peut pas dépasser 50 caractères.`
  if (!/^[a-zA-ZÀ-ÿ\s'\-]+$/.test(value.trim()))
    return `${label} ne doit contenir que des lettres, espaces, tirets ou apostrophes.`
  return null
}

// ── Nom d'utilisateur ─────────────────────────────────────────────────────────
export function validateUsername(value) {
  if (!value?.trim()) return "Le nom d'utilisateur est requis."
  if (value.length < 3) return "Le nom d'utilisateur doit contenir au moins 3 caractères."
  if (value.length > 30) return "Le nom d'utilisateur ne peut pas dépasser 30 caractères."
  if (!/^[a-zA-Z0-9_\-]+$/.test(value))
    return "Seuls les lettres, chiffres, tirets et underscores sont autorisés."
  if (/^[_\-]|[_\-]$/.test(value))
    return "Le nom d'utilisateur ne peut pas commencer ou finir par un tiret ou underscore."
  return null
}

// ── Email ─────────────────────────────────────────────────────────────────────
export function validateEmail(value) {
  if (!value?.trim()) return "L'adresse email est requise."
  if (value.length > 254) return "L'adresse email est trop longue."
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return 'Adresse email invalide.'
  return null
}

// ── Mot de passe ──────────────────────────────────────────────────────────────
export function validatePassword(value) {
  if (!value) return 'Le mot de passe est requis.'
  if (value.length < 8) return 'Le mot de passe doit contenir au moins 8 caractères.'
  if (!/[A-Z]/.test(value)) return 'Le mot de passe doit contenir au moins une majuscule.'
  if (!/[a-z]/.test(value)) return 'Le mot de passe doit contenir au moins une minuscule.'
  if (!/[0-9]/.test(value)) return 'Le mot de passe doit contenir au moins un chiffre.'
  return null
}

// ── Confirmation de mot de passe ───────────────────────────────────────────────
export function validatePasswordConfirm(value, password) {
  if (!value) return 'La confirmation du mot de passe est requise.'
  if (value !== password) return 'Les mots de passe ne correspondent pas.'
  return null
}

// ── Force du mot de passe (0-4) ────────────────────────────────────────────────
export function passwordStrength(value) {
  if (!value) return 0
  let score = 0
  if (value.length >= 8) score++
  if (/[A-Z]/.test(value)) score++
  if (/[a-z]/.test(value)) score++
  if (/[0-9]/.test(value)) score++
  if (/[^a-zA-Z0-9]/.test(value)) score++ // bonus caractère spécial
  return Math.min(score, 4)
}

export const PASSWORD_RULES = [
  { key: 'length', label: 'Au moins 8 caractères',  test: (v) => v.length >= 8 },
  { key: 'upper',  label: 'Une majuscule',           test: (v) => /[A-Z]/.test(v) },
  { key: 'lower',  label: 'Une minuscule',           test: (v) => /[a-z]/.test(v) },
  { key: 'digit',  label: 'Un chiffre',              test: (v) => /[0-9]/.test(v) },
]

// ── Validation globale du formulaire d'inscription ────────────────────────────
// Utilisation : import { validateRegisterForm } from '../lib/validators'
// Le validateur phone est passé en paramètre pour éviter la dépendance circulaire.
export function validateRegisterForm(form, validatePhone) {
  const errors = {}
  const add = (field, msg) => { if (msg) errors[field] = msg }

  add('first_name',        validateName(form.first_name, 'Le prénom'))
  add('last_name',         validateName(form.last_name,  'Le nom'))
  add('username',          validateUsername(form.username))
  add('email',             validateEmail(form.email))
  add('password',          validatePassword(form.password))
  add('password_confirm',  validatePasswordConfirm(form.password_confirm, form.password))

  if (form.phone && validatePhone) {
    const r = validatePhone(form.phone)
    if (!r.valid) add('phone', r.error)
  }

  return errors
}
