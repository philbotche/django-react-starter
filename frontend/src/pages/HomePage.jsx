import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import AppHeader from '../components/layout/AppHeader'
import AppFooter from '../components/layout/AppFooter'

// Page d'accueil publique — à personnaliser selon votre projet
export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--color-background)' }}>
      <Helmet>
        <title>MyApp — Accueil</title>
        <meta name="description" content="Bienvenue sur MyApp." />
        <link rel="canonical" href={window.location.origin} />
        <meta property="og:title" content="MyApp" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={window.location.origin} />
      </Helmet>

      <AppHeader />

      <main className="flex-grow pt-16 flex flex-col items-center justify-center gap-8 px-4">
        <div className="text-center space-y-4 max-w-2xl">
          <h1 className="text-4xl font-bold" style={{ color: 'var(--color-on-surface)' }}>
            Bienvenue sur MyApp
          </h1>
          <p className="text-lg" style={{ color: 'var(--color-on-surface-variant)' }}>
            Personnalisez cette page d'accueil selon votre projet.
          </p>
        </div>

        <div className="flex gap-4">
          <Link
            to="/inscription"
            className="px-8 py-3 rounded-full font-semibold text-sm transition-all hover:opacity-90"
            style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}
          >
            Commencer
          </Link>
          <Link
            to="/connexion"
            className="px-8 py-3 rounded-full font-semibold text-sm transition-all border"
            style={{ color: 'var(--color-primary)', borderColor: 'var(--color-primary)' }}
          >
            Se connecter
          </Link>
        </div>
      </main>

      <AppFooter />
    </div>
  )
}
