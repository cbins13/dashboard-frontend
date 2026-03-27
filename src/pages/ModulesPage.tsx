import { useEffect, useState, startTransition } from 'react'
import type { AxiosError } from 'axios'
import { useAuth } from '@/context/AuthContext'
import { createModule, deleteModule, listModuleCategories, updateModule } from '@/lib/modules'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Modal from '@/components/ui/Modal'
import ModulesTable from '@/components/modules/ModulesTable'
import type { CreateModulePayload, ModuleCategoryRecord, ModuleRecord, UpdateModulePayload } from '@/types/modules'

type FormMode = 'create' | 'edit'

const initialFormState = {
  categoryId: '',
  code: '',
  name: '',
  route: '',
}

export default function ModulesPage() {
  const { state } = useAuth()
  const [categories, setCategories] = useState<ModuleCategoryRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [formErrorMessage, setFormErrorMessage] = useState<string | null>(null)
  const [formMode, setFormMode] = useState<FormMode>('create')
  const [selectedModule, setSelectedModule] = useState<ModuleRecord | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formValues, setFormValues] = useState(initialFormState)
  let submitLabel = 'Save Module'
  if (isSaving) {
    submitLabel = 'Saving...'
  } else if (formMode === 'create') {
    submitLabel = 'Create Module'
  }

  const loadCategories = async () => {
    setErrorMessage(null)
    setIsLoading(true)

    try {
      const nextCategories = await listModuleCategories()
      startTransition(() => {
        setCategories(nextCategories)
      })
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>
      setErrorMessage(axiosError.response?.data?.message ?? 'Failed to load modules.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (state.isLoading || !state.isAuthenticated) {
      return
    }

    void loadCategories()
  }, [state.isLoading, state.isAuthenticated])

  const resetForm = () => {
    setFormMode('create')
    setSelectedModule(null)
    setFormValues(initialFormState)
    setFormErrorMessage(null)
    setIsModalOpen(false)
  }

  const handleSubmit = async () => {
    setFormErrorMessage(null)
    setIsSaving(true)

    try {
      if (formMode === 'create') {
        const payload: CreateModulePayload = {
          code: formValues.code.trim(),
          name: formValues.name.trim(),
          route: formValues.route.trim() || null,
        }
        await createModule(Number(formValues.categoryId), payload)
      } else if (selectedModule) {
        const payload: UpdateModulePayload = {
          name: formValues.name.trim(),
          route: formValues.route.trim() || null,
        }
        await updateModule(selectedModule.id, payload)
      }

      resetForm()
      await loadCategories()
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>
      setFormErrorMessage(axiosError.response?.data?.message ?? 'Failed to save module.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleEdit = (categoryId: number, module: ModuleRecord) => {
    setFormMode('edit')
    setSelectedModule(module)
    setFormValues({
      categoryId: String(categoryId),
      code: module.code,
      name: module.name,
      route: module.route ?? '',
    })
    setIsModalOpen(true)
  }

  const handleDelete = async (module: ModuleRecord) => {
    if (!globalThis.confirm(`Delete module "${module.name}"?`)) {
      return
    }

    try {
      await deleteModule(module.id)
      await loadCategories()
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>
      setErrorMessage(axiosError.response?.data?.message ?? 'Failed to delete module.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Modules</h1>
          <p className="text-sm text-muted-foreground">Manage modules within each module category.</p>
        </div>
        <Button
          type="button"
          onClick={() => {
            setFormMode('create')
            setSelectedModule(null)
            setFormValues(initialFormState)
            setFormErrorMessage(null)
            setIsModalOpen(true)
          }}
        >
          Create Module
        </Button>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={resetForm}
        title={formMode === 'create' ? 'Create Module' : `Edit ${selectedModule?.name}`}
        description="Each module belongs to a module category."
      >
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="module-category">Category</Label>
              <select
                id="module-category"
                disabled={formMode === 'edit'}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
                value={formValues.categoryId}
                onChange={(event) => setFormValues((current) => ({ ...current, categoryId: event.target.value }))}
              >
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="module-code">Code</Label>
              <Input
                id="module-code"
                value={formValues.code}
                disabled={formMode === 'edit'}
                onChange={(event) => setFormValues((current) => ({ ...current, code: event.target.value }))}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="module-name">Name</Label>
              <Input
                id="module-name"
                value={formValues.name}
                onChange={(event) => setFormValues((current) => ({ ...current, name: event.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="module-route">Route</Label>
              <Input
                id="module-route"
                value={formValues.route}
                onChange={(event) => setFormValues((current) => ({ ...current, route: event.target.value }))}
              />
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
          <CardTitle>Modules</CardTitle>
          <CardDescription>All modules organized by category.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {errorMessage ? (
            <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {errorMessage}
            </p>
          ) : null}

          {isLoading && <p className="text-sm text-muted-foreground">Loading modules...</p>}
          {!isLoading && categories.some((c) => c.modules.length > 0) && (
            <ModulesTable
              categories={categories}
              canEdit={true}
              canDelete={true}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          )}
          {!isLoading && !categories.some((c) => c.modules.length > 0) && (
            <p className="text-sm text-muted-foreground">No modules found.</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}