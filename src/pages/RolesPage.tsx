import { useEffect, useState, startTransition } from 'react'
import type { AxiosError } from 'axios'
import { useAuth } from '@/context/AuthContext'
import { createRole, deleteRole, listRoles, updateRole } from '@/lib/roles'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Modal from '@/components/ui/Modal'
import RolesTable from '@/components/roles/RolesTable'
import type { CreateRolePayload, RoleRecord, UpdateRolePayload } from '@/types/roles'

type FormMode = 'create' | 'edit'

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
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [formErrorMessage, setFormErrorMessage] = useState<string | null>(null)
  const [formMode, setFormMode] = useState<FormMode>('create')
  const [selectedRole, setSelectedRole] = useState<RoleRecord | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formValues, setFormValues] = useState<RoleFormState>(initialFormState)
  let submitLabel = 'Save Role'
  if (isSaving) {
    submitLabel = 'Saving...'
  } else if (formMode === 'create') {
    submitLabel = 'Create Role'
  }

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

  const resetForm = () => {
    setFormMode('create')
    setSelectedRole(null)
    setFormValues(initialFormState)
    setFormErrorMessage(null)
    setIsModalOpen(false)
  }

  const handleSubmit = async () => {
    setFormErrorMessage(null)
    setIsSaving(true)

    try {
      if (formMode === 'create') {
        const payload: CreateRolePayload = {
          code: formValues.code.trim(),
          name: formValues.name.trim(),
          status: formValues.status,
        }
        await createRole(payload)
      } else if (selectedRole) {
        const payload: UpdateRolePayload = {
          name: formValues.name.trim(),
          status: formValues.status,
        }
        await updateRole(selectedRole.id, payload)
      }

      resetForm()
      await loadData()
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>
      setFormErrorMessage(axiosError.response?.data?.message ?? 'Failed to save role.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleEdit = (role: RoleRecord) => {
    setSelectedRole(role)
    setFormMode('edit')
    setFormValues({
      code: role.code,
      name: role.name,
      status: role.status,
    })
    setFormErrorMessage(null)
    setIsModalOpen(true)
  }

  const handleDelete = async (role: RoleRecord) => {
    if (!globalThis.confirm(`Delete role "${role.name}"?`)) {
      return
    }

    try {
      await deleteRole(role.id)
      await loadData()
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
            setFormMode('create')
            setSelectedRole(null)
            setFormValues(initialFormState)
            setFormErrorMessage(null)
            setIsModalOpen(true)
          }}
        >
          Create Role
        </Button>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={resetForm}
        title={formMode === 'create' ? 'Create Role' : `Edit ${selectedRole?.name}`}
        description="Roles control access to modules."
      >
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="role-code">Code</Label>
              <Input
                id="role-code"
                value={formValues.code}
                disabled={formMode === 'edit'}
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
            <Button type="button" disabled={isSaving} onClick={() => void handleSubmit()}>
              {submitLabel}
            </Button>
            <Button type="button" variant="outline" onClick={resetForm}>
              Cancel
            </Button>
          </div>
        </div>
      </Modal>

      <Card>
        <CardHeader>
          <CardTitle>Existing Roles</CardTitle>
          <CardDescription>Manage roles and assign modules.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {errorMessage ? (
            <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {errorMessage}
            </p>
          ) : null}

          {isLoading && <p className="text-sm text-muted-foreground">Loading roles...</p>}
          {!isLoading && roles.length > 0 && <RolesTable roles={roles} onEdit={handleEdit} onDelete={handleDelete} />}
          {!isLoading && roles.length === 0 && (
            <p className="text-sm text-muted-foreground">No roles found.</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}