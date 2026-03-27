import { Link } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function UserManagementPage() {
  const { state } = useAuth()
  const category = state.user?.roles
    ?.flatMap((role) => role.categories ?? [])
    .find((item) => item.code.toUpperCase() === 'USER_MANAGEMENT')
  const modules = category?.modules ?? []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">User Management</h1>
        <p className="text-sm text-muted-foreground">Manage the users, roles, and modules in this category.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {modules.length > 0 ? (
          modules.map((module) => (
            <Card key={module.id}>
              <CardHeader>
                <CardTitle>{module.name}</CardTitle>
                <CardDescription>{module.code}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Open the {module.name} management surface.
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
              <CardTitle>No modules assigned</CardTitle>
              <CardDescription>There are no modules available in this category yet.</CardDescription>
            </CardHeader>
          </Card>
        )}
      </div>
    </div>
  )
}