import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import UnauthorizedPage from '@/pages/UnauthorizedPage'
import type { ReactNode } from 'react'

interface AccessRouteProps {
  children?: ReactNode
  requiredModule?: string
  requiredCategory?: string
}

export default function AccessRoute({ children, requiredModule, requiredCategory }: Readonly<AccessRouteProps>) {
  const { state, canAccessModule, canAccessCategory } = useAuth()

  if (state.isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-border border-t-primary" />
      </div>
    )
  }

  if (!state.isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  let allowed = true

  if (requiredCategory) {
    allowed = canAccessCategory(requiredCategory)
  } else if (requiredModule) {
    allowed = canAccessModule(requiredModule)
  }

  if (!allowed) {
    return <UnauthorizedPage />
  }

  return children ?? <Outlet />
}