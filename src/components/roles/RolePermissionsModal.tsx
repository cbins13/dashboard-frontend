import { useEffect, useMemo, useState } from 'react'
import type { AxiosError } from 'axios'
import Modal from '@/components/ui/Modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { listModuleCategories } from '@/lib/modules'
import type { ModuleCategoryRecord, ModuleRecord } from '@/types/modules'
import type { RoleRecord, SyncModuleEntry } from '@/types/roles'

const CONTROL_LEVELS = ['VIEW', 'CREATE', 'EDIT', 'DELETE'] as const

interface RolePermissionsModalProps {
  isOpen: boolean
  onClose: () => void
  role: RoleRecord | null
  onSubmit: (roleName: string, modules: SyncModuleEntry[]) => Promise<void>
  isSubmitting: boolean
}

/** Map from moduleId to Set of selected control levels. */
type PermissionsMap = Map<number, Set<string>>

interface ModuleRowProps {
  mod: ModuleRecord
  catName: string
  catModuleCount: number
  isFirstInCategory: boolean
  isChecked: (moduleId: number, level: string) => boolean
  onToggle: (moduleId: number, level: string) => void
  isSubmitting: boolean
}

function ModuleRow({ mod, catName, catModuleCount, isFirstInCategory, isChecked, onToggle, isSubmitting }: Readonly<ModuleRowProps>) {
  return (
    <tr className="border-b border-border last:border-b-0 hover:bg-muted/30 transition-colors">
      {isFirstInCategory && (
        <td
          className="px-4 py-3 font-semibold text-foreground align-middle"
          rowSpan={catModuleCount}
        >
          {catName}
        </td>
      )}
      <td className="px-4 py-3 text-foreground/80 align-middle">{mod.name}</td>
      {CONTROL_LEVELS.map((level) => (
        <td key={level} className="px-3 py-3 text-center align-middle">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-gray-300 accent-primary cursor-pointer"
            checked={isChecked(mod.id, level)}
            onChange={() => onToggle(mod.id, level)}
            disabled={isSubmitting}
          />
        </td>
      ))}
    </tr>
  )
}

const buildPermissionsFromRole = (role: RoleRecord | null): PermissionsMap => {
  const map: PermissionsMap = new Map()

  for (const category of role?.categories ?? []) {
    for (const mod of category.modules) {
      const levels = new Set(mod.ctrl.split(',').map((s) => s.trim()).filter(Boolean))
      map.set(mod.id, levels)
    }
  }

  return map
}

const sortCategories = (categories: ModuleCategoryRecord[]) => {
  return [...categories].sort((a, b) => {
    if (a.sortOrder !== b.sortOrder) {
      return a.sortOrder - b.sortOrder
    }

    return a.name.localeCompare(b.name)
  })
}

export default function RolePermissionsModal({
  isOpen,
  onClose,
  role,
  onSubmit,
  isSubmitting,
}: Readonly<RolePermissionsModalProps>) {
  const [roleName, setRoleName] = useState('')
  const [categories, setCategories] = useState<ModuleCategoryRecord[]>([])
  const [permissions, setPermissions] = useState<PermissionsMap>(new Map())
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!isOpen) {
      setErrorMessage(null)
      return
    }

    setRoleName(role?.name ?? '')
    setPermissions(buildPermissionsFromRole(role))

    const loadCategories = async () => {
      setIsLoading(true)
      setErrorMessage(null)

      try {
        const result = await listModuleCategories()
        setCategories(result)
      } catch (error) {
        const axiosError = error as AxiosError<{ message?: string }>
        setErrorMessage(axiosError.response?.data?.message ?? 'Failed to load modules.')
      } finally {
        setIsLoading(false)
      }
    }

    void loadCategories()
  }, [isOpen, role])

  const sortedCategories = useMemo(() => sortCategories(categories), [categories])

  const allModuleIds = useMemo(() => {
    const ids: number[] = []

    for (const cat of categories) {
      for (const mod of cat.modules) {
        ids.push(mod.id)
      }
    }

    return ids
  }, [categories])

  const togglePermission = (moduleId: number, level: string) => {
    setPermissions((prev) => {
      const next = new Map(prev)
      const current = new Set(next.get(moduleId) ?? [])

      if (current.has(level)) {
        current.delete(level)
      } else {
        current.add(level)
      }

      if (current.size > 0) {
        next.set(moduleId, current)
      } else {
        next.delete(moduleId)
      }

      return next
    })
  }

  const isChecked = (moduleId: number, level: string): boolean => {
    return permissions.get(moduleId)?.has(level) ?? false
  }

  /** Check if ALL modules have a specific control level. */
  const isColumnAllChecked = (level: string): boolean => {
    if (allModuleIds.length === 0) return false
    return allModuleIds.every((id) => permissions.get(id)?.has(level) ?? false)
  }

  /** Toggle a control level for ALL modules. */
  const toggleColumn = (level: string) => {
    const allChecked = isColumnAllChecked(level)

    setPermissions((prev) => {
      const next = new Map(prev)

      for (const moduleId of allModuleIds) {
        const current = new Set(next.get(moduleId) ?? [])

        if (allChecked) {
          current.delete(level)
        } else {
          current.add(level)
        }

        if (current.size > 0) {
          next.set(moduleId, current)
        } else {
          next.delete(moduleId)
        }
      }

      return next
    })
  }

  /** Check if ALL modules have ALL control levels. */
  const isSelectAllChecked = (): boolean => {
    if (allModuleIds.length === 0) return false
    return allModuleIds.every((id) => {
      const levels = permissions.get(id)
      return levels != null && CONTROL_LEVELS.every((lvl) => levels.has(lvl))
    })
  }

  /** Toggle ALL control levels for ALL modules. */
  const toggleSelectAll = () => {
    const allChecked = isSelectAllChecked()

    setPermissions(() => {
      const next: PermissionsMap = new Map()

      if (!allChecked) {
        for (const moduleId of allModuleIds) {
          next.set(moduleId, new Set(CONTROL_LEVELS))
        }
      }

      return next
    })
  }

  const handleSubmit = async () => {
    if (!roleName.trim()) {
      setErrorMessage('Role name is required.')
      return
    }

    setErrorMessage(null)

    const modules: SyncModuleEntry[] = []

    for (const [moduleId, levels] of permissions) {
      if (levels.size > 0) {
        modules.push({
          moduleId,
          ctrl: [...levels].sort((a, b) => a.localeCompare(b)).join(','),
        })
      }
    }

    try {
      await onSubmit(roleName.trim(), modules)
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>
      setErrorMessage(axiosError.response?.data?.message ?? 'Failed to save permissions.')
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={role ? `Edit ${role.name}` : 'Edit Role'}
      description="Configure role name and module permissions."
      size="lg"
    >
      <div className="space-y-5">
        {errorMessage && (
          <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            {errorMessage}
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="role-name-edit">Role Name *</Label>
          <Input
            id="role-name-edit"
            value={roleName}
            onChange={(e) => setRoleName(e.target.value)}
            disabled={isSubmitting}
          />
        </div>

        {isLoading ? (
          <div className="h-24 flex items-center justify-center text-sm text-muted-foreground">
            Loading modules...
          </div>
        ) : (
          <>
            <label className="flex items-center gap-2 text-sm font-medium cursor-pointer select-none">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-gray-300 accent-primary"
                checked={isSelectAllChecked()}
                onChange={toggleSelectAll}
                disabled={isSubmitting}
              />{' '}
              Select All Permissions
            </label>

            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead className="border-b border-border bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-foreground/70">Category</th>
                    <th className="px-4 py-3 text-left font-semibold text-foreground/70">Modules</th>
                    {CONTROL_LEVELS.map((level) => (
                      <th key={level} className="px-3 py-3 text-center font-semibold text-foreground/70">
                        <label className="flex flex-col items-center gap-1 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            className="h-4 w-4 rounded border-gray-300 accent-primary"
                            checked={isColumnAllChecked(level)}
                            onChange={() => toggleColumn(level)}
                            disabled={isSubmitting}
                          />
                          <span className="text-xs">{level.charAt(0) + level.slice(1).toLowerCase()}</span>
                        </label>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sortedCategories.map((cat) => {
                    const modules = [...cat.modules].sort((a, b) => a.name.localeCompare(b.name))

                    return modules.map((mod, modIdx) => (
                      <ModuleRow
                        key={mod.id}
                        mod={mod}
                        catName={cat.name}
                        catModuleCount={modules.length}
                        isFirstInCategory={modIdx === 0}
                        isChecked={isChecked}
                        onToggle={togglePermission}
                        isSubmitting={isSubmitting}
                      />
                    ))
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        <div className="flex gap-2 justify-end pt-2">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button onClick={() => void handleSubmit()} disabled={isSubmitting || isLoading}>
            {isSubmitting ? 'Saving...' : 'Save Permissions'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
