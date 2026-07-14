import { useState, useEffect } from 'react'
import AdminLayout from '../../components/layout/AdminLayout'
import { useAuth } from '../../context/AuthContext'
import api from '../../lib/api'

// Ajouter vos propres statistiques ici
function StatCard({ icon, label, value, color }) {
  return (
    <div className="bg-white rounded-xl p-6 flex items-center gap-4"
      style={{ border: '1px solid var(--color-outline-variant)', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
      <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: `${color}18` }}>
        <span className="material-symbols-outlined" style={{ color, fontSize: 24 }}>{icon}</span>
      </div>
      <div>
        <p className="text-2xl font-bold" style={{ color: 'var(--color-on-surface)' }}>{value}</p>
        <p className="text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>{label}</p>
      </div>
    </div>
  )
}

export default function AdminDashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState({ users: 0 })

  useEffect(() => {
    api.get('/accounts/admin/users/?page_size=1').then(({ data }) => {
      setStats((s) => ({ ...s, users: data.count ?? 0 }))
    }).catch(() => {})
  }, [])

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--color-on-surface)' }}>
            Tableau de bord
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--color-on-surface-variant)' }}>
            Bonjour, {user?.first_name || user?.username}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard icon="group" label="Utilisateurs" value={stats.users} color="var(--color-primary)" />
          {/* Ajouter vos statistiques métier ici */}
        </div>

        {/* Ajouter vos widgets de tableau de bord ici */}
      </div>
    </AdminLayout>
  )
}
