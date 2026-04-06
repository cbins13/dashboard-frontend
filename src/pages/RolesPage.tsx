import { useEffect, useState, startTransition } from 'react'
import type { AxiosError } from 'axios'
import { useAuth } from '@/context/AuthContext'
import { createRole, deleteRole, listRoles, syncModules, updateRole } from '@/lib/roles'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Modal from '@/components/ui/Modal'
import RolePermissionsModal from '@/components/roles/RolePermissionsModal'
import RolesTable from '@/components/roles/RolesTable'
import type { CreateRolePayload, RoleRecord, SyncModuleEntry } from '@/types/roles'

type RoleFormState = {
  code: string
  name: string
  status: 'ACTIVE' | 'INACTIVE'
}

const initialFormState: RoleFormState = {
  code: '',
  name: '',
  status: 'ACTIVE',
}

export default function RolesPage() {
  const { state } = useAuth()
  const [roles, setRoles] = useState<RoleRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isPermissionsSaving, setIsPermissionsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [formErrorMessage, setFormErrorMessage] = useState<string | null>(null)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [editRole, setEditRole] = useState<RoleRecord | null>(null)
  const [isPermissionsModalOpen, setIsPermissionsModalOpen] = useState(false)
  const [formValues, setFormValues] = useState<RoleFormState>(initialFormState)

  const loadData = async () => {
    setErrorMessage(null)
    setIsLoading(true)

    try {
      const nextRoles = await listRoles()
      startTransition(() => {
        setRoles(nextRoles)
      })
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>
      setErrorMessage(axiosError.response?.data?.message ?? 'Failed to load roles.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (state.isLoading || !state.isAuthenticated) {
      return
    }

    void loadData()
  }, [state.isLoading, state.isAuthenticated])

  const scheduleSuccessMessageClear = () => {
    globalThis.setTimeout(() => setSuccessMessage(null), 3000)
  }

  const resetCreateForm = () => {
    setFormValues(initialFormState)
    setFormErrorMessage(null)
    setIsCreateModalOpen(false)
  }

  const handleCreate = async () => {
    setFormErrorMessage(null)
    setSuccessMessage(null)
    setIsSaving(true)

    try {
      const payload: CreateRolePayload = {
        code: formValues.code.trim(),
        name: formValues.name.trim(),
        status: formValues.status,
      }
      await createRole(payload)
      resetCreateForm()
      await loadData()
      setSuccessMessage('Role created successfully.')
      scheduleSuccessMessageClear()
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>
      setFormErrorMessage(axiosError.response?.data?.message ?? 'Failed to create role.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleEdit = (role: RoleRecord) => {
    setEditRole(role)
    setIsPermissionsModalOpen(true)
  }

  const handlePermissionsSubmit = async (roleName: string, modules: SyncModuleEntry[]) => {
    if (!editRole) return

    setErrorMessage(null)
    setSuccessMessage(null)
    setIsPermissionsSaving(true)

    try {
      // Update role name if changed
      if (roleName !== editRole.name) {
        await updateRole(editRole.id, { name: roleName })
      }

      // Sync module permissions
      await syncModules(editRole.id, { modules })

      setIsPermissionsModalOpen(false)
      setEditRole(null)
      await loadData()
      setSuccessMessage('Role permissions updated successfully.')
      scheduleSuccessMessageClear()
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>
      setErrorMessage(axiosError.response?.data?.message ?? 'Failed to update permissions.')
      throw error
    } finally {
      setIsPermissionsSaving(false)
    }
  }

  const handleDelete = async (role: RoleRecord) => {
    if (!globalThis.confirm(`Delete role "${role.name}"?`)) {
      return
    }

    setErrorMessage(null)
    setSuccessMessage(null)

    try {
      await deleteRole(role.id)
      await loadData()
      setSuccessMessage('Role deleted successfully.')
      scheduleSuccessMessageClear()
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>
      setErrorMessage(axiosError.response?.data?.message ?? 'Failed to delete role.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Roles</h1>
          <p className="text-sm text-muted-foreground">Create roles and assign modules.</p>
        </div>
        <Button
          type="button"
          onClick={() => {
            setFormValues(initialFormState)
            setFormErrorMessage(null)
            setIsCreateModalOpen(true)
          }}
        >
          Create Role
        </Button>
      </div>

      <Modal
        isOpen={isCreateModalOpen}
        onClose={resetCreateForm}
        title="Create Role"
        description="Roles control access to modules."
      >
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="role-code">Code</Label>
              <Input
                id="role-code"
                value={formValues.code}
                onChange={(event) => setFormValues((current) => ({ ...current, code: event.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role-name">Name</Label>
              <Input
                id="role-name"
                value={formValues.name}
                onChange={(event) => setFormValues((current) => ({ ...current, name: event.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role-status">Status</Label>
              <select
                id="role-status"
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
                value={formValues.status}
                onChange={(event) =>
                  setFormValues((current) => ({
                    ...current,
                    status: event.target.value as 'ACTIVE' | 'INACTIVE',
                  }))
                }
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>
          </div>

          {formErrorMessage ? (
            <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {formErrorMessage}
            </p>
          ) : null}

          <div className="flex gap-2">
            <Button type="button" disabled={isSaving} onClick={() => void handleCreate()}>
              {isSaving ? 'Creating...' : 'Create Role'}
            </Button>
            <Button type="button" variant="outline" onClick={resetCreateForm}>
              Cancel
            </Button>
          </div>
        </div>
      </Modal>

      <Card>
        <CardContent className="space-y-4">
          {successMessage ? (
            <p className="rounded-md border border-emerald-300/70 bg-emerald-50 px-3 py-2 text-sm text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
              {successMessage}
            </p>
          ) : null}

          {errorMessage ? (
            <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {errorMessage}
            </p>
          ) : null}

          {isLoading && <p className="text-sm text-muted-foreground">Loading roles...</p>}
          {!isLoading && roles.length > 0 ? (
            <RolesTable
              roles={roles}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ) : null}
          {!isLoading && roles.length === 0 && (
            <p className="text-sm text-muted-foreground">No roles found.</p>
          )}
        </CardContent>
      </Card>

      <RolePermissionsModal
        isOpen={isPermissionsModalOpen}
        onClose={() => {
          if (!isPermissionsSaving) {
            setIsPermissionsModalOpen(false)
            setEditRole(null)
          }
        }}
        role={editRole}
        onSubmit={handlePermissionsSubmit}
        isSubmitting={isPermissionsSaving}
      />
    </div>
  )
}