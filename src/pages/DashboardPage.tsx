import { Link } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function DashboardPage() {
  const { state } = useAuth()
  const dashboardCategory = state.user?.roles
    ?.flatMap((role) => role.categories ?? [])
    .find((category) => category.code.toUpperCase() === 'DASHBOARD')
  const dashboardModules = dashboardCategory?.modules ?? []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Available modules in the Dashboard category.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {dashboardModules.length > 0 ? (
          dashboardModules.map((module) => (
            <Card key={module.id}>
              <CardHeader>
                <CardTitle>{module.name}</CardTitle>
                <CardDescription>{module.code}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Open the {module.name} module from the Dashboard category.
                </p>
                {module.route ? (
                  <Button asChild>
                    <Link to={module.route}>Open {module.name}</Link>
                  </Button>
                ) : null}
              </CardContent>
            </Card>
          ))
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Overview</CardTitle>
              <CardDescription>Dashboard for {state.user?.username}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">No dashboard modules are assigned.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
