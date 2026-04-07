import { useEffect, useState, startTransition } from 'react'
import type { AxiosError } from 'axios'
import { useAuth } from '@/context/AuthContext'
import { createPerson, deletePerson, listPersons, updatePerson } from '@/lib/persons'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import Modal from '@/components/ui/Modal'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { CreatePersonPayload, PersonRecord, UpdatePersonPayload } from '@/types/persons'

type FormMode = 'create' | 'edit'

export default function PersonsPage() {
  const { state, canAccessCategory } = useAuth()
  const [persons, setPersons] = useState<PersonRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [formErrorMessage, setFormErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [formMode, setFormMode] = useState<FormMode>('create')
  const [selectedPerson, setSelectedPerson] = useState<PersonRecord | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const canManage = canAccessCategory('PERSON_MANAGEMENT')

  const loadPersons = async () => {
    setErrorMessage(null)
    setIsLoading(true)
    try {
      const data = await listPersons()
      startTransition(() => setPersons(data))
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>
      setErrorMessage(axiosError.response?.data?.message ?? 'Failed to load persons.')
    } finally {
      setIsLoading(false)
    }
  }

  const scheduleSuccessMessageClear = () => {
    globalThis.setTimeout(() => setSuccessMessage(null), 3000)
  }

  useEffect(() => {
    if (state.isLoading || !state.isAuthenticated) return
    void loadPersons()
  }, [state.isLoading, state.isAuthenticated])

  const resetForm = () => {
    setFormMode('create')
    setSelectedPerson(null)
    setFormErrorMessage(null)
    setIsModalOpen(false)
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormErrorMessage(null)
    setSuccessMessage(null)
    setIsSaving(true)

    const formData = new FormData(event.currentTarget)
    const name = (formData.get('name') as string).trim()
    const ageRaw = (formData.get('age') as string).trim()
    const heightRaw = (formData.get('height') as string).trim()

    const payload: CreatePersonPayload | UpdatePersonPayload = {
      name,
      age: ageRaw ? Number(ageRaw) : null,
      height: heightRaw ? Number(heightRaw) : null,
    }

    try {
      if (formMode === 'create') {
        await createPerson(payload as CreatePersonPayload)
      } else if (selectedPerson) {
        await updatePerson(selectedPerson.id, payload as UpdatePersonPayload)
      }
      resetForm()
      await loadPersons()
      setSuccessMessage(formMode === 'create' ? 'Person created successfully.' : 'Person updated successfully.')
      scheduleSuccessMessageClear()
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>
      setFormErrorMessage(axiosError.response?.data?.message ?? 'Failed to save person.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleEdit = (person: PersonRecord) => {
    setFormMode('edit')
    setSelectedPerson(person)
    setFormErrorMessage(null)
    setIsModalOpen(true)
  }

  const handleDelete = async (person: PersonRecord) => {
    if (!globalThis.confirm(`Delete person "${person.name}"?`)) return
    setErrorMessage(null)
    setSuccessMessage(null)
    try {
      await deletePerson(person.id)
      await loadPersons()
      setSuccessMessage('Person deleted successfully.')
      scheduleSuccessMessageClear()
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>
      setErrorMessage(axiosError.response?.data?.message ?? 'Failed to delete person.')
    }
  }

  return (
    <div className="mx-auto w-full max-w-8xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Persons</h1>
          <p className="text-sm text-muted-foreground">Manage person records.</p>
        </div>
        {canManage ? (
          <Button
            type="button"
            onClick={() => {
              setFormMode('create')
              setSelectedPerson(null)
              setFormErrorMessage(null)
              setIsModalOpen(true)
            }}
          >
            Create Person
          </Button>
        ) : null}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={resetForm}
        title={formMode === 'create' ? 'Create Person' : `Edit ${selectedPerson?.name}`}
        description={formMode === 'create' ? 'Add a new person record.' : 'Update person details.'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formErrorMessage ? (
            <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {formErrorMessage}
            </p>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              name="name"
              required
              defaultValue={selectedPerson?.name ?? ''}
              className="border-2"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="age">Age</Label>
            <Input
              id="age"
              name="age"
              type="number"
              min={0}
              max={200}
              defaultValue={selectedPerson?.age ?? ''}
              className="border-2"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="height">Height</Label>
            <Input
              id="height"
              name="height"
              type="number"
              step="0.01"
              min={0}
              max={999.99}
              defaultValue={selectedPerson?.height ?? ''}
              className="border-2"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={resetForm}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? 'Saving...' : formMode === 'create' ? 'Create' : 'Update'}
            </Button>
          </div>
        </form>
      </Modal>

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
              content = <p className="text-sm text-muted-foreground">Loading persons...</p>
            } else if (persons.length === 0) {
              content = <p className="text-sm text-muted-foreground">No persons found.</p>
            } else {
              content = (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-left text-muted-foreground">
                        <th className="px-3 py-2 font-medium">ID</th>
                        <th className="px-3 py-2 font-medium">Name</th>
                        <th className="px-3 py-2 font-medium">Age</th>
                        <th className="px-3 py-2 font-medium">Height</th>
                        {canManage ? <th className="px-3 py-2 font-medium">Actions</th> : null}
                      </tr>
                    </thead>
                    <tbody>
                      {persons.map((person) => (
                        <tr key={person.id} className="border-b last:border-0">
                          <td className="px-3 py-2">{person.id}</td>
                          <td className="px-3 py-2">{person.name}</td>
                          <td className="px-3 py-2">{person.age ?? '—'}</td>
                          <td className="px-3 py-2">{person.height ?? '—'}</td>
                          {canManage ? (
                            <td className="px-3 py-2">
                              <div className="flex gap-2">
                                <Button size="sm" variant="outline" onClick={() => handleEdit(person)}>
                                  Edit
                                </Button>
                                <Button size="sm" variant="destructive" onClick={() => handleDelete(person)}>
                                  Delete
                                </Button>
                              </div>
                            </td>
                          ) : null}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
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
