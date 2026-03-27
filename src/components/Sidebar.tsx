import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { cn } from '@/lib/utils'
import { ChevronDown } from 'lucide-react'

interface SidebarCategory {
  id: number
  code: string
  name: string
  route: string
}

interface SubNavItem {
  label: string
  path: string
}

export default function Sidebar() {
  const { state } = useAuth()
  const location = useLocation()
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(['USER_MANAGEMENT']))

  const categories = (() => {
    const seen = new Set<number>()
    const unique: SidebarCategory[] = []

    const routeByCategoryCode: Record<string, string> = {
      DASHBOARD: '/dashboard',
      USER_MANAGEMENT: '/user-management',
    }

    for (const role of state.user?.roles ?? []) {
      for (const category of role.categories ?? []) {
        if (seen.has(category.id)) {
          continue
        }

        seen.add(category.id)
        unique.push({
          id: category.id,
          code: category.code,
          name: category.name,
          route: routeByCategoryCode[category.code] ?? `/${category.code.toLowerCase()}`,
        })
      }
    }

    return unique.sort((a, b) => a.name.localeCompare(b.name))
  })()

  const subNavItems: Record<string, SubNavItem[]> = {
    USER_MANAGEMENT: [
      { label: 'Users', path: '/user-management/users' },
      { label: 'Roles', path: '/user-management/roles' },
      { label: 'Modules', path: '/user-management/modules' },
    ],
  }

  const toggleCategory = (code: string) => {
    const updated = new Set(expandedCategories)
    if (updated.has(code)) {
      updated.delete(code)
    } else {
      updated.add(code)
    }
    setExpandedCategories(updated)
  }

  const isPathActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(`${path}/`)
  }

  // Loading state placeholder
  if (state.isLoading) {
    return (
      <aside className="w-64 border-r bg-card">
        <div className="flex flex-col gap-2 p-4">
          <div className="h-10 rounded bg-muted animate-pulse" />
          <div className="h-10 rounded bg-muted animate-pulse" />
          <div className="h-10 rounded bg-muted animate-pulse" />
        </div>
      </aside>
    )
  }

  // Empty state
  if (categories.length === 0) {
    return (
      <aside className="w-64 border-r bg-card">
        <div className="flex h-full flex-col items-center justify-center p-4 text-center">
          <p className="text-sm text-muted-foreground">No module categories assigned</p>
        </div>
      </aside>
    )
  }

  return (
    <aside className="w-64 border-r bg-card">
      <nav className="space-y-1 p-4">
        {categories.map((category) => {
          const isExpanded = expandedCategories.has(category.code)
          const hasSubItems = subNavItems[category.code]?.length > 0
          const isActive =
            location.pathname === category.route || location.pathname.startsWith(`${category.route}/`)

          if (!hasSubItems) {
            return (
              <Link
                key={category.id}
                to={category.route}
                className={cn(
                  'block rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                {category.name}
              </Link>
            )
          }

          return (
            <div key={category.id}>
              <button
                onClick={() => toggleCategory(category.code)}
                className={cn(
                  'w-full flex items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <span>{category.name}</span>
                <ChevronDown
                  size={16}
                  className={cn('transition-transform', isExpanded ? 'rotate-180' : '')}
                />
              </button>

              {isExpanded && (
                <div className="ml-2 space-y-1 border-l border-muted py-1 pl-2">
                  {subNavItems[category.code]?.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={cn(
                        'block rounded-md px-3 py-1.5 text-xs transition-colors',
                        isPathActive(item.path)
                          ? 'bg-muted text-foreground font-medium'
                          : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                      )}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </nav>
    </aside>
  )
}
