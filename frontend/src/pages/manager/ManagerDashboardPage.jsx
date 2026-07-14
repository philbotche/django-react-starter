import ManagerLayout from '../../components/layout/ManagerLayout'
import { useAuth } from '../../context/AuthContext'

// Page tableau de bord gestionnaire — à personnaliser selon votre projet
export default function ManagerDashboardPage() {
  const { user } = useAuth()

  return (
    <ManagerLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--color-on-surface)' }}>
            Tableau de bord
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--color-on-surface-variant)' }}>
            Bienvenue, {user?.first_name || user?.username}
          </p>
        </div>

        <div className="bg-white rounded-xl p-8 text-center"
          style={{ border: '1px solid var(--color-outline-variant)' }}>
          <span className="material-symbols-outlined text-5xl mb-4 block"
            style={{ color: 'var(--color-outline)' }}>dashboard</span>
          <p className="text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
            Personnalisez ce tableau de bord selon votre projet.
          </p>
        </div>
      </div>
    </ManagerLayout>
  )
}
