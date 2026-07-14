import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { AuthProvider, useAuth } from './context/AuthContext'
import ImpersonationBanner from './components/ui/ImpersonationBanner'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import ResetPasswordPage from './pages/auth/ResetPasswordPage'
import HomePage from './pages/HomePage'
import LegalPage from './pages/LegalPage'
import ContactPage from './pages/ContactPage'
import AdminDashboardPage from './pages/admin/AdminDashboardPage'
import AdminUsersPage from './pages/admin/AdminUsersPage'
import AdminUserDetailPage from './pages/admin/AdminUserDetailPage'
import AdminSettingsPage from './pages/admin/AdminSettingsPage'
import ManagerDashboardPage from './pages/manager/ManagerDashboardPage'
import ManagerSettingsPage from './pages/manager/ManagerSettingsPage'
import api from './lib/api'

// Ajouter ici les imports de vos pages métier

function PrivateRoute({ children, roles }) {
  const { user, loading } = useAuth()
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <span className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin"
        style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }} />
    </div>
  )
  if (!user) return <Navigate to="/connexion" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

function AppRoutes() {
  const { user } = useAuth()

  return (
    <>
      <ImpersonationBanner />
      <Routes>
        {/* Auth */}
        <Route path="/connexion" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
        <Route path="/inscription" element={user ? <Navigate to="/" replace /> : <RegisterPage />} />
        <Route path="/mot-de-passe-oublie" element={user ? <Navigate to="/" replace /> : <ForgotPasswordPage />} />
        <Route path="/reinitialisation-mot-de-passe/:uid/:token" element={<ResetPasswordPage />} />

        {/* Pages publiques */}
        <Route path="/" element={<HomePage />} />
        <Route path="/mentions-legales" element={<LegalPage />} />
        <Route path="/contact" element={<ContactPage />} />

        {/* Pages métier publiques — ajouter ici */}

        {/* Espace gestionnaire */}
        <Route path="/gestionnaire" element={
          <PrivateRoute roles={['manager', 'admin']}><ManagerDashboardPage /></PrivateRoute>
        } />
        <Route path="/gestionnaire/parametres" element={
          <PrivateRoute roles={['manager', 'admin']}><ManagerSettingsPage /></PrivateRoute>
        } />
        {/* Pages gestionnaire métier — ajouter ici */}

        {/* Espace admin */}
        <Route path="/admin" element={
          <PrivateRoute roles={['admin']}><AdminDashboardPage /></PrivateRoute>
        } />
        <Route path="/admin/utilisateurs" element={
          <PrivateRoute roles={['admin']}><AdminUsersPage /></PrivateRoute>
        } />
        <Route path="/admin/utilisateurs/:id" element={
          <PrivateRoute roles={['admin']}><AdminUserDetailPage /></PrivateRoute>
        } />
        <Route path="/admin/parametres" element={
          <PrivateRoute roles={['admin']}><AdminSettingsPage /></PrivateRoute>
        } />
        {/* Pages admin métier — ajouter ici */}

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

function SiteSettingsLoader() {
  useEffect(() => {
    api.get('/settings/').then(({ data }) => {
      if (data.favicon_url) {
        let link = document.querySelector("link[rel='icon']")
        if (!link) { link = document.createElement('link'); link.rel = 'icon'; document.head.appendChild(link) }
        link.href = data.favicon_url
      }
    }).catch(() => {})
  }, [])
  return null
}

export default function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <AuthProvider>
          <SiteSettingsLoader />
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </HelmetProvider>
  )
}
