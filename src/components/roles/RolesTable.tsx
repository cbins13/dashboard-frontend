import { Fragment, useState } from 'react'
import { Button } from '@/components/ui/button'
import SortIcon from '@/components/ui/SortIcon'
import { Edit2, Trash2, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { RoleRecord } from '@/types/roles'

interface RolesTableProps {
  roles: RoleRecord[]
  onEdit: (role: RoleRecord) => void
  onDelete: (role: RoleRecord) => void
}

type SortField = 'code' | 'name' | 'status'
type SortDirection = 'asc' | 'desc'

export default function RolesTable({ roles, onEdit, onDelete }: Readonly<RolesTableProps>) {
  const [sortField, setSortField] = useState<SortField>('name')
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc')
  const [expandedRoles, setExpandedRoles] = useState<Set<number>>(new Set())

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const toggleExpand = (roleId: number) => {
    const updated = new Set(expandedRoles)
    if (updated.has(roleId)) {
      updated.delete(roleId)
    } else {
      updated.add(roleId)
    }
    setExpandedRoles(updated)
  }

  const sortedRoles = [...roles].sort((a, b) => {
    let aValue: any = a[sortField]
    let bValue: any = b[sortField]

    if (typeof aValue === 'string') {
      aValue = aValue.toLowerCase()
      bValue = (bValue as string).toLowerCase()
    }

    if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1
    if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1
    return 0
  })

  const getStatusBadgeColor = (status: string) => {
    return status === 'ACTIVE'
      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100'
      : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-100'
  }

  return (
    <div className="space-y-2 rounded-lg border border-border overflow-hidden">
      <table className="w-full table-fixed text-sm">
          <thead className="border-b border-border bg-muted/50">
            <tr>
              <th className="w-[5%] px-3 py-3" />
              <th className="w-[18%] px-4 py-3 text-left">
                <button
                  onClick={() => handleSort('code')}
                  className="flex items-center gap-2 font-semibold text-foreground/70 hover:text-foreground transition-colors"
                >
                  Code
                  <SortIcon isSorted={sortField === 'code'} isAscending={sortDirection === 'asc'} />
                </button>
              </th>
              <th className="w-[20%] px-4 py-3 text-left">
                <button
                  onClick={() => handleSort('name')}
                  className="flex items-center gap-2 font-semibold text-foreground/70 hover:text-foreground transition-colors"
                >
                  Name
                  <SortIcon isSorted={sortField === 'name'} isAscending={sortDirection === 'asc'} />
                </button>
              </th>
              <th className="w-[14%] px-4 py-3 text-left">
                <button
                  onClick={() => handleSort('status')}
                  className="flex items-center gap-2 font-semibold text-foreground/70 hover:text-foreground transition-colors"
                >
                  Status
                  <SortIcon isSorted={sortField === 'status'} isAscending={sortDirection === 'asc'} />
                </button>
              </th>
              <th className="w-[15%] px-4 py-3 text-left font-semibold text-foreground/70">Modules</th>
              <th className="w-[28%] px-4 py-3 text-right font-semibold text-foreground/70">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedRoles.map((role, idx) => {
              const isExpanded = expandedRoles.has(role.id)
              const moduleCount = role.categories.reduce((sum, cat) => sum + cat.modules.length, 0)

              return (
                <Fragment key={role.id}>
                  <tr
                    className={cn(
                      'border-b border-border transition-colors hover:bg-muted/30',
                      idx === sortedRoles.length - 1 && 'border-b-0',
                    )}
                  >
                    <td className="px-3 py-3 text-center align-top">
                      {moduleCount > 0 && (
                        <button
                          onClick={() => toggleExpand(role.id)}
                          className="inline-flex h-6 w-6 items-center justify-center rounded hover:bg-muted/50 transition-colors"
                        >
                          <ChevronRight
                            size={16}
                            className={cn('transition-transform', isExpanded ? 'rotate-90' : '')}
                          />
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium text-foreground break-words">{role.code}</td>
                    <td className="px-4 py-3 text-foreground/80 break-words">{role.name}</td>
                    <td className="px-4 py-3">
                      <span
                        className={cn('inline-block rounded-full px-3 py-1 text-xs font-semibold', getStatusBadgeColor(role.status))}
                      >
                        {role.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-foreground/70">{moduleCount} module(s)</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex flex-wrap justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onEdit(role)}
                          className="gap-2"
                        >
                          <Edit2 size={14} />
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-2 text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => onDelete(role)}
                        >
                          <Trash2 size={14} />
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>

                  {isExpanded && moduleCount > 0 && (
                    <tr className="bg-muted/20 border-b border-border">
                      <td colSpan={6} className="px-4 py-3">
                        <div className="space-y-3">
                          {role.categories.map((category) => (
                            <div key={category.id}>
                              <h4 className="text-xs font-semibold text-foreground/70 uppercase tracking-wider mb-2">
                                {category.name}
                              </h4>
                              <div className="flex flex-wrap gap-2">
                                {category.modules.map((module) => (
                                  <div
                                    key={module.id}
                                    className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs text-primary border border-primary/20"
                                  >
                                    <span>{module.name}</span>
                                    <span className="text-primary/60 font-medium">{module.ctrl}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              )
            })}
          </tbody>
      </table>
    </div>
  )
}
