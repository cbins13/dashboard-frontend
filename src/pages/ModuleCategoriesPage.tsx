import { useEffect, useState, startTransition } from 'react'
import type { AxiosError } from 'axios'
import { useAuth } from '@/context/AuthContext'
import {
  createModuleCategory,
  deleteModuleCategory,
  listModuleCategories,
  updateModuleCategory,
} from '@/lib/modules'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Modal from '@/components/ui/Modal'
import ModuleCategoriesTable from '@/components/modules/ModuleCategoriesTable'
import type {
  CreateModuleCategoryPayload,
  ModuleCategoryRecord,
  UpdateModuleCategoryPayload,
} from '@/types/modules'

type FormMode = 'create' | 'edit'

type CategoryFormState = {
  code: string
  name: string
  sortOrder: string
  status: 'ACTIVE' | 'INACTIVE'
}

const initialFormState: CategoryFormState = {
  code: '',
  name: '',
  sortOrder: '1',
  status: 'ACTIVE',
}

export default function ModuleCategoriesPage() {
  const { state } = useAuth()
  const [categories, setCategories] = useState<ModuleCategoryRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [formErrorMessage, setFormErrorMessage] = useState<string | null>(null)
  const [formMode, setFormMode] = useState<FormMode>('create')
  const [selectedCategory, setSelectedCategory] = useState<ModuleCategoryRecord | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formValues, setFormValues] = useState<CategoryFormState>(initialFormState)

  let submitLabel = 'Save Category'
  if (isSaving) {
    submitLabel = 'Saving...'
  } else if (formMode === 'create') {
    submitLabel = 'Create Category'
  }

  const loadData = async () => {
    setErrorMessage(null)
    setIsLoading(true)

    try {
      const nextCategories = await listModuleCategories()
      startTransition(() => {
        setCategories(nextCategories)
      })
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>
      setErrorMessage(axiosError.response?.data?.message ?? 'Failed to load module categories.')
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
    setSelectedCategory(null)
    setFormValues(initialFormState)
    setFormErrorMessage(null)
    setIsModalOpen(false)
  }

  const handleSubmit = async () => {
    setFormErrorMessage(null)
    setIsSaving(true)

    try {
      if (formMode === 'create') {
        const payload: CreateModuleCategoryPayload = {
          code: formValues.code.trim(),
          name: formValues.name.trim(),
          sortOrder: Number(formValues.sortOrder) || 1,
          status: formValues.status,
        }
        await createModuleCategory(payload)
      } else if (selectedCategory) {
        const payload: UpdateModuleCategoryPayload = {
          name: formValues.name.trim(),
          sortOrder: Number(formValues.sortOrder) || 1,
          status: formValues.status,
        }
        await updateModuleCategory(selectedCategory.id, payload)
      }

      resetForm()
      await loadData()
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>
      setFormErrorMessage(axiosError.response?.data?.message ?? 'Failed to save module category.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleEdit = (category: ModuleCategoryRecord) => {
    setFormMode('edit')
    setSelectedCategory(category)
    setFormValues({
      code: category.code,
      name: category.name,
      sortOrder: String(category.sortOrder),
      status: category.status,
    })
    setFormErrorMessage(null)
    setIsModalOpen(true)
  }

  const handleDelete = async (category: ModuleCategoryRecord) => {
    if (!globalThis.confirm(`Delete category "${category.name}"? This cannot be undone.`)) {
      return
    }

    try {
      await deleteModuleCategory(category.id)
      await loadData()
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>
      setErrorMessage(axiosError.response?.data?.message ?? 'Failed to delete module category.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Module Categories</h1>
          <p className="text-sm text-muted-foreground">Manage module categories and their display order.</p>
        </div>
        <Button
          type="button"
          onClick={() => {
            setFormMode('create')
            setSelectedCategory(null)
            setFormValues(initialFormState)
            setFormErrorMessage(null)
            setIsModalOpen(true)
          }}
        >
          Create Category
        </Button>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={resetForm}
        title={formMode === 'create' ? 'Create Module Category' : `Edit ${selectedCategory?.name}`}
        description="Module categories group related modules together."
      >
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="category-code">Code</Label>
              <Input
                id="category-code"
                value={formValues.code}
                disabled={formMode === 'edit'}
                onChange={(event) => setFormValues((current) => ({ ...current, code: event.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category-name">Name</Label>
              <Input
                id="category-name"
                value={formValues.name}
                onChange={(event) => setFormValues((current) => ({ ...current, name: event.target.value }))}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="category-sort-order">Sort Order</Label>
              <Input
                id="category-sort-order"
                type="number"
                min={1}
                value={formValues.sortOrder}
                onChange={(event) => setFormValues((current) => ({ ...current, sortOrder: event.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category-status">Status</Label>
              <select
                id="category-status"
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
          <CardTitle>Module Categories</CardTitle>
          <CardDescription>All module categories sorted by display order.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {errorMessage ? (
            <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {errorMessage}
            </p>
          ) : null}

          {isLoading && <p className="text-sm text-muted-foreground">Loading module categories...</p>}
          {!isLoading && categories.length > 0 && (
            <ModuleCategoriesTable
              categories={categories}
              canEdit={true}
              canDelete={true}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          )}
          {!isLoading && categories.length === 0 && (
            <p className="text-sm text-muted-foreground">No module categories found.</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
