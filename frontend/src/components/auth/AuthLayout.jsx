import { Link } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'

// Personnaliser le branding de cet écran selon votre projet
const BRAND = {
  name:        'MyApp',
  tagline:     'Votre application, votre succès',
  description: 'Connectez-vous pour accéder à votre espace personnel.',
  features: [
    'Accès sécurisé à votre espace',
    'Gestion simplifiée de vos données',
    'Support disponible',
  ],
}

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen flex">
      {/* Panneau gauche — branding */}
      <div
        className="hidden lg:flex lg:w-5/12 flex-col justify-between p-12"
        style={{ backgroundColor: 'var(--color-primary)' }}
      >
        <Link to="/" className="flex items-center gap-3">
          <span className="text-white text-2xl font-bold">{BRAND.name}</span>
        </Link>

        <div className="space-y-6">
          <h2 className="text-white text-4xl font-bold leading-tight">
            {BRAND.tagline}
          </h2>
          <p className="text-white/80 text-lg leading-relaxed">
            {BRAND.description}
          </p>
          <div className="flex flex-col gap-4 mt-8">
            {BRAND.features.map((item) => (
              <div key={item} className="flex items-center gap-3">
                <div
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: 'var(--color-primary-light)' }}
                />
                <span className="text-white/90">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div
          className="flex items-center gap-3 p-4 rounded-xl"
          style={{ backgroundColor: 'rgba(255,255,255,0.12)' }}
        >
          <ShieldCheck size={24} color="white" />
          <div>
            <p className="text-white font-semibold text-sm">Données sécurisées</p>
            <p className="text-white/70 text-xs">Connexion chiffrée et confidentielle</p>
          </div>
        </div>
      </div>

      {/* Panneau droit — formulaire */}
      <div
        className="flex-1 flex flex-col justify-center items-center p-6 lg:p-12"
        style={{ backgroundColor: 'var(--color-background)' }}
      >
        {/* Logo mobile */}
        <Link to="/" className="flex items-center gap-2 mb-8 lg:hidden">
          <span
            className="text-2xl font-bold"
            style={{ color: 'var(--color-primary)' }}
          >
            {BRAND.name}
          </span>
        </Link>

        <div
          className="w-full max-w-md rounded-2xl p-8 lg:p-10"
          style={{
            backgroundColor: 'var(--color-surface)',
            boxShadow: '0px 4px 20px rgba(26, 26, 46, 0.08)',
          }}
        >
          {children}
        </div>

        <p className="mt-6 text-xs" style={{ color: 'var(--color-outline)' }}>
          © {new Date().getFullYear()} {BRAND.name}. Tous droits réservés.
        </p>
      </div>
    </div>
  )
}
