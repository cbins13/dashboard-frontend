import { useEffect, useState, startTransition } from 'react'
import type { AxiosError } from 'axios'
import { useAuth } from '@/context/AuthContext'
import {
  createISTSDBudget,
  deleteISTSDBudget,
  listISTSDBudgets,
  updateISTSDBudget,
} from '@/lib/istsdBudget'
import type {
  CreateISTSDBudgetPayload,
  ISTSDBudgetRecord,
  ISTSDBudgetStatus,
  UpdateISTSDBudgetPayload,
} from '@/types/istsdBudget'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Modal from '@/components/ui/Modal'

type FormMode = 'create' | 'edit'

type BudgetFormState = {
  fiscalYear: string
  itemCode: string
  description: string
  amount: string
  status: ISTSDBudgetStatus
}

const initialFormState: BudgetFormState = {
  fiscalYear: String(new Date().getFullYear()),
  itemCode: '',
  description: '',
  amount: '',
  status: 'DRAFT',
}

const toPayload = (values: BudgetFormState): CreateISTSDBudgetPayload => ({
  fiscalYear: Number(values.fiscalYear),
  itemCode: values.itemCode.trim(),
  description: values.description.trim(),
  amount: Number(values.amount),
  status: values.status,
})

export default function ISTSDBudgetPage() {
  const { state } = useAuth()
  const [records, setRecords] = useState<ISTSDBudgetRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [formErrorMessage, setFormErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formMode, setFormMode] = useState<FormMode>('create')
  const [selectedRecord, setSelectedRecord] = useState<ISTSDBudgetRecord | null>(null)
  const [formValues, setFormValues] = useState<BudgetFormState>(initialFormState)

  const loadBudgets = async () => {
    setErrorMessage(null)
    setIsLoading(true)

    try {
      const nextRecords = await listISTSDBudgets()
      startTransition(() => {
        setRecords(nextRecords)
      })
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>
      setErrorMessage(axiosError.response?.data?.message ?? 'Failed to load ISTSD budgets.')
    } finally {
      setIsLoading(false)
    }
  }

  const scheduleSuccessMessageClear = () => {
    globalThis.setTimeout(() => setSuccessMessage(null), 3000)
  }

  useEffect(() => {
    if (state.isLoading || !state.isAuthenticated) {
      return
    }

    void loadBudgets()
  }, [state.isLoading, state.isAuthenticated])

  const resetForm = () => {
    setFormMode('create')
    setSelectedRecord(null)
    setFormValues(initialFormState)
    setFormErrorMessage(null)
    setIsModalOpen(false)
  }

  const handleSubmit = async () => {
    setFormErrorMessage(null)
    setSuccessMessage(null)

    if (!formValues.itemCode.trim() || !formValues.description.trim() || !formValues.amount.trim()) {
      setFormErrorMessage('Item code, description, and amount are required.')
      return
    }

    setIsSaving(true)

    try {
      if (formMode === 'create') {
        await createISTSDBudget(toPayload(formValues))
        setSuccessMessage('ISTSD budget created successfully.')
      } else if (selectedRecord) {
        const payload: UpdateISTSDBudgetPayload = toPayload(formValues)
        await updateISTSDBudget(selectedRecord.id, payload)
        setSuccessMessage('ISTSD budget updated successfully.')
      }

      resetForm()
      await loadBudgets()
      scheduleSuccessMessageClear()
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>
      setFormErrorMessage(axiosError.response?.data?.message ?? 'Failed to save ISTSD budget.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleEdit = (record: ISTSDBudgetRecord) => {
    setFormMode('edit')
    setSelectedRecord(record)
    setFormErrorMessage(null)
    setFormValues({
      fiscalYear: String(record.fiscalYear),
      itemCode: record.itemCode,
      description: record.description,
      amount: String(record.amount),
      status: record.status,
    })
    setIsModalOpen(true)
  }

  const handleDelete = async (record: ISTSDBudgetRecord) => {
    if (!globalThis.confirm(`Delete budget item "${record.itemCode}"?`)) {
      return
    }

    setErrorMessage(null)
    setSuccessMessage(null)

    try {
      await deleteISTSDBudget(record.id)
      await loadBudgets()
      setSuccessMessage('ISTSD budget deleted successfully.')
      scheduleSuccessMessageClear()
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>
      setErrorMessage(axiosError.response?.data?.message ?? 'Failed to delete ISTSD budget.')
    }
  }

  return (
    <div className="mx-auto w-full max-w-8xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">ISTSD Budget</h1>
          <p className="text-sm text-muted-foreground">Manage ISTSD budget allocations and lifecycle states.</p>
        </div>
        <Button
          type="button"
          onClick={() => {
            setFormMode('create')
            setSelectedRecord(null)
            setFormValues(initialFormState)
            setFormErrorMessage(null)
            setIsModalOpen(true)
          }}
        >
          Create ISTSD Budget
        </Button>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={resetForm}
        title={formMode === 'create' ? 'Create ISTSD Budget' : `Edit ${selectedRecord?.itemCode}`}
        description="Capture annual budget entries for ISTSD programs."
      >
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="fiscal-year">Fiscal Year</Label>
              <Input
                id="fiscal-year"
                type="number"
                min={2000}
                max={3000}
                value={formValues.fiscalYear}
                onChange={(event) => setFormValues((current) => ({ ...current, fiscalYear: event.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
                value={formValues.status}
                onChange={(event) =>
                  setFormValues((current) => ({
                    ...current,
                    status: event.target.value as ISTSDBudgetStatus,
                  }))
                }
              >
                <option value="DRAFT">DRAFT</option>
                <option value="APPROVED">APPROVED</option>
                <option value="RELEASED">RELEASED</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="item-code">Item Code</Label>
            <Input
              id="item-code"
              value={formValues.itemCode}
              onChange={(event) => setFormValues((current) => ({ ...current, itemCode: event.target.value }))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              value={formValues.description}
              onChange={(event) => setFormValues((current) => ({ ...current, description: event.target.value }))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <Input
              id="amount"
              type="number"
              min={0}
              step="0.01"
              value={formValues.amount}
              onChange={(event) => setFormValues((current) => ({ ...current, amount: event.target.value }))}
            />
          </div>

          {formErrorMessage ? (
            <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {formErrorMessage}
            </p>
          ) : null}

          <div className="flex gap-2">
            <Button type="button" disabled={isSaving} onClick={() => void handleSubmit()}>
              {isSaving ? 'Saving...' : formMode === 'create' ? 'Create Budget' : 'Save Changes'}
            </Button>
            <Button type="button" variant="outline" onClick={resetForm}>
              Cancel
            </Button>
          </div>
        </div>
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
              content = <p className="text-sm text-muted-foreground">Loading ISTSD budgets...</p>
            } else if (records.length === 0) {
              content = <p className="text-sm text-muted-foreground">No ISTSD budget records found.</p>
            } else {
              content = (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-left text-muted-foreground">
                        <th className="px-3 py-2 font-medium">Year</th>
                        <th className="px-3 py-2 font-medium">Item Code</th>
                        <th className="px-3 py-2 font-medium">Description</th>
                        <th className="px-3 py-2 font-medium">Amount</th>
                        <th className="px-3 py-2 font-medium">Status</th>
                        <th className="px-3 py-2 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {records.map((record) => (
                        <tr key={record.id} className="border-b last:border-0">
                          <td className="px-3 py-2">{record.fiscalYear}</td>
                          <td className="px-3 py-2">{record.itemCode}</td>
                          <td className="px-3 py-2">{record.description}</td>
                          <td className="px-3 py-2">{record.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                          <td className="px-3 py-2">{record.status}</td>
                          <td className="px-3 py-2">
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline" onClick={() => handleEdit(record)}>
                                Edit
                              </Button>
                              <Button size="sm" variant="destructive" onClick={() => void handleDelete(record)}>
                                Delete
                              </Button>
                            </div>
                          </td>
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
