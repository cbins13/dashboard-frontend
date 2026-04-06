import { useState } from 'react'
import { Button } from '@/components/ui/button'
import SortIcon from '@/components/ui/SortIcon'
import { Edit2, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ModuleCategoryRecord } from '@/types/modules'

interface ModuleCategoriesTableProps {
  categories: ModuleCategoryRecord[]
  canEdit: boolean
  canDelete: boolean
  onEdit: (category: ModuleCategoryRecord) => void
  onDelete: (category: ModuleCategoryRecord) => void
}

type SortField = 'code' | 'name' | 'sortOrder' | 'status'
type SortDirection = 'asc' | 'desc'

export default function ModuleCategoriesTable({
  categories,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
}: Readonly<ModuleCategoriesTableProps>) {
  const [sortField, setSortField] = useState<SortField>('sortOrder')
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc')

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const sorted = [...categories].sort((a, b) => {
    const aValue = a[sortField]
    const bValue = b[sortField]

    if (typeof aValue === 'string' && typeof bValue === 'string') {
      const cmp = aValue.toLowerCase().localeCompare(bValue.toLowerCase())
      return sortDirection === 'asc' ? cmp : -cmp
    }

    if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1
    if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1
    return 0
  })

  const getStatusBadgeColor = (status: string) =>
    status === 'ACTIVE'
      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100'
      : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-100'

  return (
    <div className="rounded-lg border border-border">
      <table className="w-full table-fixed text-sm">
        <thead className="border-b border-border bg-muted/50">
          <tr>
            <th className="w-[18%] px-4 py-3 text-left">
              <button
                onClick={() => handleSort('code')}
                className="flex items-center gap-2 font-semibold text-foreground/70 hover:text-foreground transition-colors"
              >
                Code
                <SortIcon isSorted={sortField === 'code'} isAscending={sortDirection === 'asc'} />
              </button>
            </th>
            <th className="w-[28%] px-4 py-3 text-left">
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
                onClick={() => handleSort('sortOrder')}
                className="flex items-center gap-2 font-semibold text-foreground/70 hover:text-foreground transition-colors"
              >
                Order
                <SortIcon isSorted={sortField === 'sortOrder'} isAscending={sortDirection === 'asc'} />
              </button>
            </th>
            <th className="w-[12%] px-4 py-3 text-left">
              <button
                onClick={() => handleSort('status')}
                className="flex items-center gap-2 font-semibold text-foreground/70 hover:text-foreground transition-colors"
              >
                Status
                <SortIcon isSorted={sortField === 'status'} isAscending={sortDirection === 'asc'} />
              </button>
            </th>
            <th className="w-[12%] px-4 py-3 text-left font-semibold text-foreground/70">Modules</th>
            <th className="w-[16%] px-4 py-3 text-right font-semibold text-foreground/70">Actions</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((category, idx) => (
            <tr
              key={category.id}
              className={cn(
                'border-b border-border transition-colors hover:bg-muted/30',
                idx === sorted.length - 1 && 'border-b-0',
              )}
            >
              <td className="px-4 py-3 font-medium text-foreground break-words">{category.code}</td>
              <td className="px-4 py-3 text-foreground/80 break-words">{category.name}</td>
              <td className="px-4 py-3 text-foreground/70">{category.sortOrder}</td>
              <td className="px-4 py-3">
                <span
                  className={cn(
                    'inline-block rounded-full px-3 py-1 text-xs font-semibold',
                    getStatusBadgeColor(category.status),
                  )}
                >
                  {category.status}
                </span>
              </td>
              <td className="px-4 py-3 text-foreground/70">{category.modules.length}</td>
              <td className="px-4 py-3 text-right">
                <div className="flex flex-wrap justify-end gap-2">
                  {canEdit && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onEdit(category)}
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
                      onClick={() => onDelete(category)}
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
