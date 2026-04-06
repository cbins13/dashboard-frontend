import { useEffect, useState, startTransition } from 'react'
import type { AxiosError } from 'axios'
import { useAuth } from '@/context/AuthContext'
import { assignRole, createUser, deleteUser, listUsers, revokeRole, updateUser } from '@/lib/users'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import Modal from '@/components/ui/Modal'
import UserForm from '@/components/users/UserForm'
import UsersTable from '@/components/users/UsersTable'
import type { CreateUserPayload, UpdateUserPayload, UserRecord } from '@/types/users'

type FormMode = 'create' | 'edit'

const replaceUserInCollection = (users: UserRecord[], nextUser: UserRecord) =>
  users.map((currentUser) => (currentUser.id === nextUser.id ? nextUser : currentUser))

const syncCurrentUser = (currentUser: UserRecord | null, nextUser: UserRecord) =>
  currentUser?.id === nextUser.id ? nextUser : currentUser

export default function UsersPage() {
  const { state, canAccessCategory } = useAuth()
  const [users, setUsers] = useState<UserRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isRoleSaving, setIsRoleSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [formErrorMessage, setFormErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [formMode, setFormMode] = useState<FormMode>('create')
  const [selectedUser, setSelectedUser] = useState<UserRecord | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const canManageUsers = canAccessCategory('USER_MANAGEMENT')

  const loadUsers = async () => {
    setErrorMessage(null)
    setIsLoading(true)

    try {
      const nextUsers = await listUsers()
      startTransition(() => {
        setUsers(nextUsers)
      })
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>
      setErrorMessage(axiosError.response?.data?.message ?? 'Failed to load users.')
    } finally {
      setIsLoading(false)
    }
  }

  const scheduleSuccessMessageClear = () => {
    globalThis.setTimeout(() => setSuccessMessage(null), 3000)
  }

  const replaceUser = (nextUser: UserRecord) => {
    startTransition(() => {
      setUsers((currentUsers) => replaceUserInCollection(currentUsers, nextUser))
      setSelectedUser((currentSelectedUser) => syncCurrentUser(currentSelectedUser, nextUser))
    })
  }

  useEffect(() => {
    if (state.isLoading || !state.isAuthenticated) {
      return
    }

    void loadUsers()
  }, [state.isLoading, state.isAuthenticated])

  const resetForm = () => {
    setFormMode('create')
    setSelectedUser(null)
    setFormErrorMessage(null)
    setIsModalOpen(false)
  }

  const handleSubmit = async (payload: CreateUserPayload | UpdateUserPayload) => {
    setFormErrorMessage(null)
    setSuccessMessage(null)
    setIsSaving(true)

    try {
      if (formMode === 'create') {
        await createUser(payload as CreateUserPayload)
      } else if (selectedUser) {
        await updateUser(selectedUser.id, payload as UpdateUserPayload)
      }

      resetForm()
      await loadUsers()
      setSuccessMessage(formMode === 'create' ? 'User created successfully.' : 'User updated successfully.')
      scheduleSuccessMessageClear()
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>
      setFormErrorMessage(axiosError.response?.data?.message ?? 'Failed to save user.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleEdit = (user: UserRecord) => {
    setFormMode('edit')
    setSelectedUser(user)
    setFormErrorMessage(null)
    setIsModalOpen(true)
  }

  const handleDelete = async (user: UserRecord) => {
    if (!globalThis.confirm(`Delete user "${user.username}"?`)) {
      return
    }

    setErrorMessage(null)
    setSuccessMessage(null)

    try {
      await deleteUser(user.id)
      await loadUsers()
      setSuccessMessage('User deleted successfully.')
      scheduleSuccessMessageClear()
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>
      setErrorMessage(axiosError.response?.data?.message ?? 'Failed to delete user.')
    }
  }

  const handleAssignRole = async (roleId: number) => {
    if (!selectedUser) {
      throw new Error('No user selected for role assignment.')
    }

    setSuccessMessage(null)
    setIsRoleSaving(true)

    try {
      const updatedUser = await assignRole(selectedUser.id, { roleId })
      replaceUser(updatedUser)
      setSuccessMessage('Role assigned successfully.')
      scheduleSuccessMessageClear()
      return updatedUser
    } finally {
      setIsRoleSaving(false)
    }
  }

  const handleRevokeRole = async (roleId: number) => {
    if (!selectedUser) {
      throw new Error('No user selected for role removal.')
    }

    setSuccessMessage(null)
    setIsRoleSaving(true)

    try {
      await revokeRole(selectedUser.id, roleId)
      const updatedUser = {
        ...selectedUser,
        roles: (selectedUser.roles ?? []).filter((role) => role.id !== roleId),
      }

      replaceUser(updatedUser)
      setSuccessMessage('Role removed successfully.')
      scheduleSuccessMessageClear()
      return updatedUser
    } finally {
      setIsRoleSaving(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-8xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Users</h1>
          <p className="text-sm text-muted-foreground">Manage application users and account status.</p>
        </div>
        {canManageUsers ? (
          <Button
            type="button"
            onClick={() => {
              setFormMode('create')
              setSelectedUser(null)
              setFormErrorMessage(null)
              setIsModalOpen(true)
            }}
          >
            Create User
          </Button>
        ) : null}
      </div>

      {(canManageUsers || selectedUser) && (
        <Modal
          isOpen={isModalOpen}
          onClose={resetForm}
          title={formMode === 'create' ? 'Create User' : `Edit ${selectedUser?.username}`}
          description={
            formMode === 'create'
              ? 'Add a new user account.'
              : 'Update user account details and manage role assignments.'
          }
        >
          <UserForm
            mode={formMode}
            initialUser={selectedUser}
            isSubmitting={isSaving}
            isRoleSubmitting={isRoleSaving}
            errorMessage={formErrorMessage}
            onSubmit={handleSubmit}
            onAssignRole={handleAssignRole}
            onRevokeRole={handleRevokeRole}
            onCancel={resetForm}
          />
        </Modal>
      )}

      <Card size="sm">
        <CardContent className="space-y-4">
          {successMessage ? (
            <p className="rounded-md border border-emerald-300/70 bg-emerald-50 px-3 py-2 text-sm text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
              {successMessage}
            </p>
          ) : null}
          {(() => {
            let content: React.ReactNode

            if (isLoading) {
              content = <p className="text-sm text-muted-foreground">Loading users...</p>
            } else if (users.length === 0) {
              content = <p className="text-sm text-muted-foreground">No users found.</p>
            } else {
              content = (
                <UsersTable
                  users={users}
                  canUpdate={canManageUsers}
                  canDelete={canManageUsers}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              )
            }

            return content
          })()}
          {errorMessage ? (
            <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {errorMessage}
            </p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  )
}