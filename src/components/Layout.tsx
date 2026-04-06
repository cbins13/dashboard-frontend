import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import Sidebar from '@/components/Sidebar'
import { cn } from '@/lib/utils'

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { state, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const isUsersRoute = location.pathname === '/user-management/users'

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <Sidebar />

      {/* Main content area */}
      <div className="flex flex-1 flex-col">
        {/* Header */}
        <header className="border-b">
          <div className="flex h-14 items-center justify-between px-6">
            <div className="flex-1" />
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">
                Welcome, <span className="font-medium text-foreground">{state.user?.username}</span>
              </span>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                Sign out
              </Button>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto">
          <div
            className={cn(
              'mx-auto w-full',
              isUsersRoute
                ? 'px-4 py-4 sm:px-5 sm:py-5 lg:px-6'
                : ' p-6',
            )}
          >
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
