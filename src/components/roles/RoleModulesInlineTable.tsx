import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Plus, Trash2 } from 'lucide-react'
import type { RoleCategoryRecord, RoleModuleRecord, RoleRecord } from '@/types/roles'

interface RoleModulesInlineTableProps {
  role: RoleRecord
  onOpenAssignModal: (role: RoleRecord) => void
  onRevokeModule: (roleId: number, moduleId: number) => Promise<void>
  isMutating: boolean
}

const getControlLevelClasses = (controlLevel: string) => {
  switch (controlLevel) {
    case 'CREATE':
      return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-100'
    case 'EDIT':
      return 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-100'
    case 'DELETE':
      return 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-100'
    case 'VIEW':
    default:
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-100'
  }
}

const sortCategories = (categories: RoleCategoryRecord[]) => {
  return [...categories].sort((leftCategory, rightCategory) => {
    const leftOrder = leftCategory.sortOrder ?? Number.MAX_SAFE_INTEGER
    const rightOrder = rightCategory.sortOrder ?? Number.MAX_SAFE_INTEGER

    if (leftOrder !== rightOrder) {
      return leftOrder - rightOrder
    }

    return leftCategory.name.localeCompare(rightCategory.name)
  })
}

const getModuleCount = (role: RoleRecord) => {
  return (role.categories ?? []).reduce(
    (totalModules, category) => totalModules + (category.modules?.length ?? 0),
    0,
  )
}

export default function RoleModulesInlineTable({
  role,
  onOpenAssignModal,
  onRevokeModule,
  isMutating,
}: Readonly<RoleModulesInlineTableProps>) {
  const categoriesWithModules = sortCategories(
    (role.categories ?? []).filter((category) => (category.modules?.length ?? 0) > 0),
  )
  const moduleCount = getModuleCount(role)

  const handleRemoveModule = async (module: RoleModuleRecord) => {
    if (!globalThis.confirm(`Remove module "${module.name}" from role "${role.name}"?`)) {
      return
    }

    await onRevokeModule(role.id, module.id)
  }

  if (moduleCount === 0) {
    return (
      <div className="flex flex-col gap-4 rounded-lg border border-dashed border-border bg-background px-4 py-6 text-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="font-medium text-foreground">No modules assigned yet.</p>
          <p className="text-muted-foreground">
            Assign modules here to build access under each module category.
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          className="gap-2 self-start sm:self-auto"
          onClick={() => onOpenAssignModal(role)}
          disabled={isMutating}
        >
          <Plus size={14} />
          Assign Module
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium text-foreground">Grouped by module category</p>
          <p className="text-xs text-muted-foreground">
            Review assignments by category, then add or remove modules inline.
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          className="gap-2 self-start sm:self-auto"
          onClick={() => onOpenAssignModal(role)}
          disabled={isMutating}
        >
          <Plus size={14} />
          Assign Module
        </Button>
      </div>

      <div className="space-y-4">
        {categoriesWithModules.map((category) => (
          <section key={category.id} className="overflow-hidden rounded-lg border border-border bg-background">
            <div className="flex flex-col gap-2 border-b border-border bg-muted/40 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-foreground">{category.name}</p>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">{category.code}</p>
              </div>
              <span className="text-xs font-medium text-muted-foreground">
                {category.modules.length} module(s)
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-sm">
                <thead className="bg-muted/20">
                  <tr>
                    <th className="w-[18%] px-4 py-3 text-left font-semibold text-foreground/70">Code</th>
                    <th className="w-[44%] px-4 py-3 text-left font-semibold text-foreground/70">Module</th>
                    <th className="w-[18%] px-4 py-3 text-left font-semibold text-foreground/70">Control</th>
                    <th className="w-[20%] px-4 py-3 text-right font-semibold text-foreground/70">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {category.modules.map((module, moduleIndex) => (
                    <tr
                      key={module.id}
                      className={cn(
                        'border-t border-border transition-colors hover:bg-muted/20',
                        moduleIndex === 0 && 'border-t-0',
                      )}
                    >
                      <td className="px-4 py-3 font-mono text-xs text-foreground/80">{module.code}</td>
                      <td className="px-4 py-3">
                        <div className="space-y-1">
                          <p className="font-medium text-foreground">{module.name}</p>
                          <p className="font-mono text-xs text-muted-foreground">
                            {module.route || 'No route configured'}
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            'inline-flex rounded-full px-3 py-1 text-xs font-semibold',
                            getControlLevelClasses(module.ctrl),
                          )}
                        >
                          {module.ctrl}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          className="gap-2 text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => void handleRemoveModule(module)}
                          disabled={isMutating}
                        >
                          <Trash2 size={14} />
                          Remove
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}