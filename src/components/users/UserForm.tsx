import { useEffect, useState } from 'react'
import type { AxiosError } from 'axios'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { listRoles } from '@/lib/roles'
import type { RoleRecord } from '@/types/roles'
import type { CreateUserPayload, UpdateUserPayload, UserRecord, UserRoleSummary } from '@/types/users'

const baseSchema = z.object({
  username: z.string().trim().min(1, 'Username is required').max(255),
  displayname: z.string().trim().min(1, 'Display name is required').max(255),
  userstatus: z.enum(['ACTIVE', 'INACTIVE']),
  archived: z.boolean(),
  password: z.string(),
})

const createSchema = baseSchema.extend({
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

const updateSchema = baseSchema.extend({
  password: z.string(),
})

type UserFormValues = z.infer<typeof baseSchema>

interface UserFormProps {
  mode: 'create' | 'edit'
  initialUser?: UserRecord | null
  onSubmit: (payload: CreateUserPayload | UpdateUserPayload) => Promise<void>
  onCancel?: () => void
  isSubmitting: boolean
  isRoleSubmitting?: boolean
  errorMessage?: string | null
  onAssignRole?: (roleId: number) => Promise<UserRecord>
  onRevokeRole?: (roleId: number) => Promise<UserRecord>
}

interface RoleManagementSectionProps {
  user: UserRecord
  isSubmitting: boolean
  onAssignRole: (roleId: number) => Promise<UserRecord>
  onRevokeRole: (roleId: number) => Promise<UserRecord>
  onPendingRoleChange?: (roleId: number | null) => void
}

const getErrorMessage = (error: unknown, fallback: string) => {
  const axiosError = error as AxiosError<{ message?: string }>
  return axiosError.response?.data?.message ?? fallback
}

const buildDefaultValues = (user?: UserRecord | null): UserFormValues => ({
  username: user?.username ?? '',
  password: '',
  displayname: user?.displayname ?? '',
  userstatus: user?.userstatus ?? 'ACTIVE',
  archived: user?.archived === 1,
})

const getSubmitLabel = (mode: UserFormProps['mode'], isSubmitting: boolean) => {
  if (isSubmitting) {
    return 'Saving...'
  }

  return mode === 'create' ? 'Create User' : 'Save Changes'
}

function RoleManagementSection({
  user,
  isSubmitting,
  onAssignRole,
  onRevokeRole,
  onPendingRoleChange,
}: Readonly<RoleManagementSectionProps>) {
  const [roles, setRoles] = useState<RoleRecord[]>([])
  const [assignedRoles, setAssignedRoles] = useState<UserRoleSummary[]>(() => user.roles ?? [])
  const [selectedRoleId, setSelectedRoleId] = useState('')
  const [isRolesLoading, setIsRolesLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const assignedRoleIds = new Set(assignedRoles.map((role) => role.id))
  const availableRoles = roles.filter((role) => !assignedRoleIds.has(role.id))

  useEffect(() => {
    setAssignedRoles(user.roles ?? [])
    setSelectedRoleId('')
    setErrorMessage(null)
  }, [user.id])

  useEffect(() => {
    onPendingRoleChange?.(selectedRoleId ? Number(selectedRoleId) : null)
  }, [onPendingRoleChange, selectedRoleId])

  useEffect(() => {
    let isActive = true

    const loadRoles = async () => {
      setIsRolesLoading(true)
      setErrorMessage(null)

      try {
        const allRoles = await listRoles()

        if (!isActive) {
          return
        }

        setRoles(allRoles)
      } catch (error) {
        if (!isActive) {
          return
        }

        setErrorMessage(getErrorMessage(error, 'Failed to load roles.'))
      } finally {
        if (isActive) {
          setIsRolesLoading(false)
        }
      }
    }

    void loadRoles()

    return () => {
      isActive = false
    }
  }, [user.id])

  const handleAssignRole = async () => {
    if (!selectedRoleId) {
      setErrorMessage('Please select a role to assign.')
      return
    }

    setErrorMessage(null)

    try {
      const updatedUser = await onAssignRole(Number(selectedRoleId))
      setAssignedRoles(updatedUser.roles ?? [])
      setSelectedRoleId('')
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Failed to assign role.'))
    }
  }

  const handleRevokeRole = async (role: UserRoleSummary) => {
    if (!globalThis.confirm(`Remove ${role.name} from "${user.username}"?`)) {
      return
    }

    setErrorMessage(null)

    try {
      const updatedUser = await onRevokeRole(role.id)
      setAssignedRoles(updatedUser.roles ?? [])
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Failed to remove role.'))
    }
  }

  let roleSelectorContent: React.ReactNode

  if (isRolesLoading) {
    roleSelectorContent = <div className="h-9 animate-pulse rounded-md border border-input bg-background" />
  } else if (availableRoles.length > 0) {
    roleSelectorContent = (
      <select
        id="role-selector"
        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
        value={selectedRoleId}
        onChange={(event) => setSelectedRoleId(event.target.value)}
        disabled={isSubmitting}
      >
        <option value="">Select a role</option>
        {availableRoles.map((role) => (
          <option key={role.id} value={role.id}>
            {role.code} - {role.name}
          </option>
        ))}
      </select>
    )
  } else {
    roleSelectorContent = (
      <div className="rounded-md border border-dashed border-muted-foreground/50 px-3 py-2 text-sm text-muted-foreground">
        All available roles are already assigned.
      </div>
    )
  }

  return (
    <div className="space-y-3 rounded-lg border border-border bg-muted/20 p-4">
      <div className="space-y-1">
        <h2 className="text-sm font-semibold text-foreground">Roles</h2>
        <p className="text-sm text-muted-foreground">
          Add or remove roles for this account without leaving the edit modal.
        </p>
      </div>

      {errorMessage ? (
        <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {errorMessage}
        </p>
      ) : null}

      <div className="space-y-2">
        <Label>Assigned Roles</Label>
        {assignedRoles.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {assignedRoles.map((role) => (
              <Button
                key={role.id}
                type="button"
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() => void handleRevokeRole(role)}
                disabled={isSubmitting}
                aria-label={`Remove ${role.name}`}
              >
                <span>{role.code}</span>
                <X size={12} />
              </Button>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No roles assigned.</p>
        )}
      </div>

      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <div className="space-y-2">
          <Label htmlFor="role-selector">Add Role</Label>
          {roleSelectorContent}
        </div>

        <Button
          type="button"
          onClick={() => void handleAssignRole()}
          disabled={isSubmitting || isRolesLoading || !selectedRoleId || availableRoles.length === 0}
        >
          Add Role
        </Button>
      </div>
    </div>
  )
}

export default function UserForm({
  mode,
  initialUser,
  onSubmit,
  onCancel,
  isSubmitting,
  isRoleSubmitting = false,
  errorMessage,
  onAssignRole,
  onRevokeRole,
}: Readonly<UserFormProps>) {
  const initialUserId = initialUser?.id ?? null
  const form = useForm<UserFormValues>({
    resolver: zodResolver(mode === 'create' ? createSchema : updateSchema),
    defaultValues: buildDefaultValues(initialUser),
  })

  const canManageRoles = mode === 'edit' && initialUserId !== null && !!onAssignRole && !!onRevokeRole
  const submitLabel = getSubmitLabel(mode, isSubmitting)
  const [pendingRoleId, setPendingRoleId] = useState<number | null>(null)

  useEffect(() => {
    form.reset(buildDefaultValues(initialUser))
    setPendingRoleId(null)
  }, [form, initialUserId, mode])

  const handleSubmit = async (values: UserFormValues) => {
    if (mode === 'create') {
      await onSubmit({
        username: values.username,
        password: values.password,
        displayname: values.displayname,
        userstatus: values.userstatus,
        archived: values.archived ? 1 : 0,
      })
      return
    }

    const payload: UpdateUserPayload = {
      username: values.username,
      displayname: values.displayname,
      userstatus: values.userstatus,
      archived: values.archived ? 1 : 0,
    }

    if (pendingRoleId) {
      payload.roleId = pendingRoleId
    }

    if (values.password.trim()) {
      payload.password = values.password
    }

    await onSubmit(payload)
  }

  return (
    <form className="space-y-4" onSubmit={form.handleSubmit(handleSubmit)}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="username">Username</Label>
          <Input id="username" {...form.register('username')} />
          {form.formState.errors.username && <p className="text-sm text-destructive">{form.formState.errors.username.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="displayname">Display Name</Label>
          <Input id="displayname" {...form.register('displayname')} />
          {form.formState.errors.displayname && <p className="text-sm text-destructive">{form.formState.errors.displayname.message}</p>}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="password">{mode === 'create' ? 'Password' : 'Password (optional)'}</Label>
          <Input id="password" type="password" {...form.register('password')} />
          {form.formState.errors.password && <p className="text-sm text-destructive">{form.formState.errors.password.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="userstatus">Status</Label>
          <select
            id="userstatus"
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
            {...form.register('userstatus')}
          >
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
          </select>
        </div>
      </div>

      {canManageRoles && initialUser ? (
        <RoleManagementSection
          user={initialUser}
          isSubmitting={isRoleSubmitting}
          onAssignRole={onAssignRole}
          onRevokeRole={onRevokeRole}
          onPendingRoleChange={setPendingRoleId}
        />
      ) : null}

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" {...form.register('archived')} />
        <span>Archived</span>
      </label>

      {errorMessage ? (
        <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {errorMessage}
        </p>
      ) : null}

      <div className="flex gap-2">
        <Button type="submit" disabled={isSubmitting || isRoleSubmitting}>{submitLabel}</Button>
        {onCancel ? (
          <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting || isRoleSubmitting}>
            Cancel
          </Button>
        ) : null}
      </div>
    </form>
  )
}