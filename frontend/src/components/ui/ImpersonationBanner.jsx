import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function ImpersonationBanner() {
  const { impersonation, stopImpersonation } = useAuth()
  const navigate = useNavigate()

  if (!impersonation) return null

  const handleStop = () => {
    stopImpersonation()
    navigate('/admin/utilisateurs')
  }

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-3 gap-4"
      style={{ backgroundColor: '#824829', color: 'white', boxShadow: '0 -4px 20px rgba(0,0,0,0.25)' }}
    >
      <div className="flex items-center gap-2.5">
        <span className="material-symbols-outlined" style={{ fontSize: 20 }}>manage_accounts</span>
        <span className="text-sm font-medium">
          Vous agissez en tant que{' '}
          <span className="font-bold">@{impersonation.targetUser?.username}</span>
        </span>
      </div>
      <button
        onClick={handleStop}
        className="flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold transition-all hover:opacity-80 flex-shrink-0"
        style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: 'white', border: '1px solid rgba(255,255,255,0.4)' }}
      >
        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>arrow_back</span>
        Revenir en tant que <span className="font-bold ml-1">@{impersonation.adminUser?.username}</span>
      </button>
    </div>
  )
}
