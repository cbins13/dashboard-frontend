import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import UnauthorizedPage from '@/pages/UnauthorizedPage'
import type { ReactNode } from 'react'
import type { AccessCategoryCode, AccessModuleCode } from '@/types/permissions'

type AccessRequirement =
  | { requiredCategory: AccessCategoryCode; requiredModule?: never }
  | { requiredModule: AccessModuleCode; requiredCategory?: never }

type AccessRouteProps = AccessRequirement & {
  children?: ReactNode
}

export default function AccessRoute({ children, requiredModule, requiredCategory }: Readonly<AccessRouteProps>) {
  const { state, canAccessModule, canAccessCategory } = useAuth()

  const resolveModuleCategoryCode = (moduleCode: AccessModuleCode) => {
    const targetModule = moduleCode.toUpperCase()

    for (const role of state.user?.roles ?? []) {
      for (const category of role.categories ?? []) {
        for (const module of category.modules ?? []) {
          if (module.code.toUpperCase() === targetModule) {
            return category.code
          }
        }
      }
    }

    return null
  }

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

  // Access hierarchy: Category > Module.
  // If a module is requested, evaluate its parent category first.
  if (requiredCategory) {
    if (!canAccessCategory(requiredCategory)) {
      return <UnauthorizedPage />
    }
  } else {
    const parentCategoryCode = resolveModuleCategoryCode(requiredModule)

    if (parentCategoryCode && canAccessCategory(parentCategoryCode)) {
      return children ?? <Outlet />
    }

    if (!canAccessModule(requiredModule)) {
      return <UnauthorizedPage />
    }
  }

  return children ?? <Outlet />
}