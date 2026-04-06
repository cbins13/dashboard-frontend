import { Fragment, useState } from 'react'
import { Button } from '@/components/ui/button'
import SortIcon from '@/components/ui/SortIcon'
import { Edit2, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { RoleRecord } from '@/types/roles'

interface FlatModuleRow {
  moduleId: number
  moduleName: string
  ctrl: string
}

interface RolesTableProps {
  roles: RoleRecord[]
  onEdit: (role: RoleRecord) => void
  onDelete: (role: RoleRecord) => void
}

type SortField = 'name'
type SortDirection = 'asc' | 'desc'

const flattenModules = (role: RoleRecord): FlatModuleRow[] => {
  const rows: FlatModuleRow[] = []

  for (const category of role.categories) {
    for (const mod of category.modules) {
      rows.push({
        moduleId: mod.id,
        moduleName: mod.name,
        ctrl: mod.ctrl,
      })
    }
  }

  return rows.sort((a, b) => a.moduleName.localeCompare(b.moduleName))
}

export default function RolesTable({
  roles,
  onEdit,
  onDelete,
}: Readonly<RolesTableProps>) {
  const [sortField, setSortField] = useState<SortField>('name')
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc')

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const sortedRoles = [...roles].sort((a, b) => {
    const aValue = a[sortField].toLowerCase()
    const bValue = b[sortField].toLowerCase()

    if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1
    if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1
    return 0
  })

  return (
    <div className="rounded-lg border border-border overflow-hidden">
      <table className="w-full text-sm">
        <thead className="border-b border-border bg-muted/50">
          <tr>
            <th className="w-[25%] px-4 py-3 text-left">
              <button
                onClick={() => handleSort('name')}
                className="flex items-center gap-2 font-semibold text-foreground/70 hover:text-foreground transition-colors"
              >
                Role Description
                <SortIcon isSorted={sortField === 'name'} isAscending={sortDirection === 'asc'} />
              </button>
            </th>
            <th className="w-[25%] px-4 py-3 text-left font-semibold text-foreground/70">Module</th>
            <th className="w-[25%] px-4 py-3 text-left font-semibold text-foreground/70">Control</th>
            <th className="w-[25%] px-4 py-3 text-center font-semibold text-foreground/70">Action</th>
          </tr>
        </thead>
        <tbody>
          {sortedRoles.map((role, roleIdx) => {
            const modules = flattenModules(role)
            const rowSpan = Math.max(modules.length, 1)
            const isLastRole = roleIdx === sortedRoles.length - 1

            if (modules.length === 0) {
              return (
                <tr
                  key={role.id}
                  className={cn(
                    'border-b border-border transition-colors hover:bg-muted/30',
                    isLastRole && 'border-b-0',
                  )}
                >
                  <td className="px-4 py-3 font-medium text-foreground align-middle">{role.name}</td>
                  <td className="px-4 py-3 text-muted-foreground italic align-middle">No modules</td>
                  <td className="px-4 py-3 align-middle" />
                  <td className="px-4 py-3 align-middle">
                    <div className="flex justify-center gap-2">
                      <Button
                        type="button"
                        size="icon"
                        className="h-8 w-8 bg-blue-600 text-white hover:bg-blue-700"
                        onClick={() => onEdit(role)}
                        aria-label={`Edit ${role.name}`}
                      >
                        <Edit2 size={14} />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        className="h-8 w-8 bg-red-600 text-white hover:bg-red-700"
                        onClick={() => onDelete(role)}
                        aria-label={`Delete ${role.name}`}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </td>
                </tr>
              )
            }

            return (
              <Fragment key={role.id}>
                {modules.map((mod, modIdx) => {
                  const isFirstModuleRow = modIdx === 0
                  const isLastModuleRow = modIdx === modules.length - 1

                  return (
                    <tr
                      key={`${role.id}-${mod.moduleId}`}
                      className={cn(
                        'transition-colors hover:bg-muted/30',
                        isLastModuleRow && !isLastRole && 'border-b border-border',
                        isLastModuleRow && isLastRole && 'border-b-0',
                      )}
                    >
                      {isFirstModuleRow && (
                        <td
                          className="px-4 py-3 font-medium text-foreground align-middle"
                          rowSpan={rowSpan}
                        >
                          {role.name}
                        </td>
                      )}
                      <td className="px-4 py-3 text-foreground/80 align-middle">{mod.moduleName}</td>
                      <td className="px-4 py-3 text-foreground/80 align-middle">{mod.ctrl}</td>
                      {isFirstModuleRow && (
                        <td className="px-4 py-3 align-middle" rowSpan={rowSpan}>
                          <div className="flex justify-center gap-2">
                            <Button
                              type="button"
                              size="icon"
                              className="h-8 w-8 bg-blue-600 text-white hover:bg-blue-700"
                              onClick={() => onEdit(role)}
                              aria-label={`Edit ${role.name}`}
                            >
                              <Edit2 size={14} />
                            </Button>
                            <Button
                              type="button"
                              size="icon"
                              className="h-8 w-8 bg-red-600 text-white hover:bg-red-700"
                              onClick={() => onDelete(role)}
                              aria-label={`Delete ${role.name}`}
                            >
                              <Trash2 size={14} />
                            </Button>
                          </div>
                        </td>
                      )}
                    </tr>
                  )
                })}
              </Fragment>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
