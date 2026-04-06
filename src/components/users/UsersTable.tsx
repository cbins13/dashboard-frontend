import { useState } from 'react'
import { Button } from '@/components/ui/button'
import SortIcon from '@/components/ui/SortIcon'
import { Edit2, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { UserRecord, UserRoleSummary } from '@/types/users'

interface UsersTableProps {
  users: UserRecord[]
  canUpdate: boolean
  canDelete: boolean
  onEdit: (user: UserRecord) => void
  onDelete: (user: UserRecord) => void
}

type SortField = 'username' | 'displayname' | 'userstatus' | 'createdon'
type SortDirection = 'asc' | 'desc'

const getStatusBadgeColor = (status: string) => {
  return status === 'ACTIVE'
    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100'
    : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-100'
}

interface RoleChipProps {
  role: UserRoleSummary
}

function RoleChip({ role }: Readonly<RoleChipProps>) {
  return (
    <span
      className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-1 text-xs font-medium text-blue-800 dark:bg-blue-900/30 dark:text-blue-200"
    >
      {role.code}
    </span>
  )
}

interface UsersTableRowProps {
  user: UserRecord
  isLastRow: boolean
  canUpdate: boolean
  canDelete: boolean
  onEdit: (user: UserRecord) => void
  onDelete: (user: UserRecord) => void
}

function UsersTableRow({
  user,
  isLastRow,
  canUpdate,
  canDelete,
  onEdit,
  onDelete,
}: Readonly<UsersTableRowProps>) {
  return (
    <tr
      className={cn(
        'border-b border-border transition-colors hover:bg-muted/30',
        isLastRow && 'border-b-0',
      )}
    >
      <td className="px-4 py-3 font-medium text-foreground break-words">{user.username}</td>
      <td className="px-4 py-3 text-foreground/80 break-words">{user.displayname}</td>
      <td className="px-4 py-3 align-top">
        {(user.roles?.length ?? 0) > 0 ? (
          <div className="flex flex-wrap gap-2">
            {user.roles?.map((role) => (
              <RoleChip key={role.id} role={role} />
            ))}
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">No roles assigned</span>
        )}
      </td>
      <td className="px-4 py-3">
        <span
          className={cn('inline-block rounded-full px-3 py-1 text-xs font-semibold', getStatusBadgeColor(user.userstatus))}
        >
          {user.userstatus}
        </span>
      </td>
      <td className="px-4 py-3 text-foreground/70 text-xs">
        {new Date(user.createdon).toLocaleDateString()}
      </td>
      <td className="px-4 py-3">
        <span className="text-sm text-foreground/70">{user.archived === 1 ? 'Yes' : 'No'}</span>
      </td>
      <td className="px-4 py-3 text-right">
        <div className="flex flex-wrap justify-end gap-2">
          {canUpdate && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onEdit(user)}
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
              onClick={() => onDelete(user)}
            >
              <Trash2 size={14} />
              Delete
            </Button>
          )}
        </div>
      </td>
    </tr>
  )
}

export default function UsersTable({
  users,
  canUpdate,
  canDelete,
  onEdit,
  onDelete,
}: Readonly<UsersTableProps>) {
  const [sortField, setSortField] = useState<SortField>('username')
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc')

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const sortedUsers = [...users].sort((a, b) => {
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

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full min-w-[1100px] table-fixed text-sm">
        <thead className="border-b border-border bg-muted/50">
          <tr>
            <th className="w-[15%] px-4 py-3 text-left">
              <button
                onClick={() => handleSort('username')}
                className="flex items-center gap-2 font-semibold text-foreground/70 hover:text-foreground transition-colors"
              >
                Username
                <SortIcon isSorted={sortField === 'username'} isAscending={sortDirection === 'asc'} />
              </button>
            </th>
            <th className="w-[18%] px-4 py-3 text-left">
              <button
                onClick={() => handleSort('displayname')}
                className="flex items-center gap-2 font-semibold text-foreground/70 hover:text-foreground transition-colors"
              >
                Display Name
                <SortIcon isSorted={sortField === 'displayname'} isAscending={sortDirection === 'asc'} />
              </button>
            </th>
            <th className="w-[25%] px-4 py-3 text-left font-semibold text-foreground/70">Roles</th>
            <th className="w-[10%] px-4 py-3 text-left">
              <button
                onClick={() => handleSort('userstatus')}
                className="flex items-center gap-2 font-semibold text-foreground/70 hover:text-foreground transition-colors"
              >
                Status
                <SortIcon isSorted={sortField === 'userstatus'} isAscending={sortDirection === 'asc'} />
              </button>
            </th>
            <th className="w-[10%] px-4 py-3 text-left">
              <button
                onClick={() => handleSort('createdon')}
                className="flex items-center gap-2 font-semibold text-foreground/70 hover:text-foreground transition-colors"
              >
                Created
                <SortIcon isSorted={sortField === 'createdon'} isAscending={sortDirection === 'asc'} />
              </button>
            </th>
            <th className="w-[8%] px-4 py-3 text-left font-semibold text-foreground/70">Archived</th>
            <th className="w-[14%] px-4 py-3 text-right font-semibold text-foreground/70">Actions</th>
          </tr>
        </thead>
        <tbody>
          {sortedUsers.map((user, idx) => (
            <UsersTableRow
              key={user.id}
              user={user}
              isLastRow={idx === sortedUsers.length - 1}
              canUpdate={canUpdate}
              canDelete={canDelete}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}