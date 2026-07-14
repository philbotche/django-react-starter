import { Check, X } from 'lucide-react'
import { passwordStrength, PASSWORD_RULES } from '../../lib/validators'

const STRENGTH_META = [
  null,
  { label: 'Très faible', color: '#ba1a1a' },
  { label: 'Faible',      color: '#f59e0b' },
  { label: 'Moyen',       color: '#0891b2' },
  { label: 'Fort',        color: '#006262' },
]

export default function PasswordStrength({ password }) {
  if (!password) return null

  const score = passwordStrength(password)
  const meta  = STRENGTH_META[score]

  return (
    <div className="space-y-2 mt-2">
      {/* Barre de force */}
      <div className="flex items-center gap-2">
        <div className="flex flex-1 gap-1">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="flex-1 h-1.5 rounded-full transition-all duration-300"
              style={{
                backgroundColor: i <= score ? meta.color : 'var(--color-surface-container-high)',
              }}
            />
          ))}
        </div>
        <span className="text-xs font-semibold w-20 text-right" style={{ color: meta.color }}>
          {meta.label}
        </span>
      </div>

      {/* Checklist des règles */}
      <ul className="grid grid-cols-2 gap-x-4 gap-y-1">
        {PASSWORD_RULES.map((rule) => {
          const ok = rule.test(password)
          return (
            <li
              key={rule.key}
              className="flex items-center gap-1.5 text-xs transition-colors"
              style={{ color: ok ? 'var(--color-primary)' : 'var(--color-on-surface-variant)' }}
            >
              {ok
                ? <Check size={12} strokeWidth={3} />
                : <X size={12} strokeWidth={2} style={{ color: 'var(--color-outline)' }} />
              }
              {rule.label}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
