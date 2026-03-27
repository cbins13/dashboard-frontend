import { useEffect, useState, startTransition } from 'react'
import type { AxiosError } from 'axios'
import { useAuth } from '@/context/AuthContext'
import { createUser, deleteUser, listUsers, updateUser } from '@/lib/users'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Modal from '@/components/ui/Modal'
import UserForm from '@/components/users/UserForm'
import UsersTable from '@/components/users/UsersTable'
import type { CreateUserPayload, UpdateUserPayload, UserRecord } from '@/types/users'

type FormMode = 'create' | 'edit'

export default function UsersPage() {
  const { state, canAccessCategory } = useAuth()
  const [users, setUsers] = useState<UserRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [formErrorMessage, setFormErrorMessage] = useState<string | null>(null)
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
    setIsSaving(true)

    try {
      if (formMode === 'create') {
        await createUser(payload as CreateUserPayload)
      } else if (selectedUser) {
        await updateUser(selectedUser.id, payload as UpdateUserPayload)
      }

      resetForm()
      await loadUsers()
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

    try {
      await deleteUser(user.id)
      await loadUsers()
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>
      setErrorMessage(axiosError.response?.data?.message ?? 'Failed to delete user.')
    }
  }

  return (
    <div className="space-y-6">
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
            formMode === 'create' ? 'Add a new user account.' : 'Update user account details.'
          }
        >
          <UserForm
            mode={formMode}
            initialUser={selectedUser}
            isSubmitting={isSaving}
            errorMessage={formErrorMessage}
            onSubmit={handleSubmit}
            onCancel={resetForm}
          />
        </Modal>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Users</CardTitle>
          <CardDescription>Current application users.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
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