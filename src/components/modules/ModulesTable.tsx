import { useState } from 'react'
import { Button } from '@/components/ui/button'
import SortIcon from '@/components/ui/SortIcon'
import { Edit2, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ModuleCategoryRecord, ModuleRecord } from '@/types/modules'

interface ModulesTableProps {
  categories: ModuleCategoryRecord[]
  canEdit: boolean
  canDelete: boolean
  onEdit: (categoryId: number, module: ModuleRecord) => void
  onDelete: (module: ModuleRecord) => void
}

type SortField = 'code' | 'name' | 'route'
type SortDirection = 'asc' | 'desc'

export default function ModulesTable({
  categories,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
}: Readonly<ModulesTableProps>) {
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

  // Flatten all modules with their category info
  const allModules = categories.flatMap((cat) =>
    cat.modules.map((mod) => ({
      ...mod,
      categoryId: cat.id,
      categoryName: cat.name,
    })),
  )

  const sortedModules = [...allModules].sort((a, b) => {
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
    <div className="rounded-lg border border-border">
      <table className="w-full table-fixed text-sm">
        <thead className="border-b border-border bg-muted/50">
          <tr>
            <th className="w-[16%] px-4 py-3 text-left">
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
            <th className="w-[16%] px-4 py-3 text-left font-semibold text-foreground/70">Category</th>
            <th className="w-[20%] px-4 py-3 text-left">
              <button
                onClick={() => handleSort('route')}
                className="flex items-center gap-2 font-semibold text-foreground/70 hover:text-foreground transition-colors"
              >
                Route
                <SortIcon isSorted={sortField === 'route'} isAscending={sortDirection === 'asc'} />
              </button>
            </th>
            <th className="w-[12%] px-4 py-3 text-left font-semibold text-foreground/70">Status</th>
            <th className="w-[16%] px-4 py-3 text-right font-semibold text-foreground/70">Actions</th>
          </tr>
        </thead>
        <tbody>
          {sortedModules.map((module, idx) => (
            <tr
              key={module.id}
              className={cn(
                'border-b border-border transition-colors hover:bg-muted/30',
                idx === sortedModules.length - 1 && 'border-b-0',
              )}
            >
              <td className="px-4 py-3 font-medium text-foreground break-words">{module.code}</td>
              <td className="px-4 py-3 text-foreground/80 break-words">{module.name}</td>
              <td className="px-4 py-3">
                <span className="inline-block rounded-full bg-muted px-3 py-1 text-xs font-medium text-foreground/70">
                  {module.categoryName}
                </span>
              </td>
              <td className="px-4 py-3 text-xs text-foreground/70 font-mono break-all">{module.route || '—'}</td>
              <td className="px-4 py-3">
                <span
                  className={cn('inline-block rounded-full px-3 py-1 text-xs font-semibold', getStatusBadgeColor(module.status))}
                >
                  {module.status}
                </span>
              </td>
              <td className="px-4 py-3 text-right">
                <div className="flex flex-wrap justify-end gap-2">
                  {canEdit && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onEdit(module.categoryId, module)}
                      className="gap-2"
                    >
                      <Edit2 size={14} />
                      Edit
                    </Button>
                  )}
                  {canDelete && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-2 text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={() => onDelete(module)}
                    >
                      <Trash2 size={14} />
                      Delete
                    </Button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
