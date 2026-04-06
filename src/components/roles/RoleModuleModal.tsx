import { useEffect, useState } from 'react'
import type { AxiosError } from 'axios'
import Modal from '@/components/ui/Modal'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { listModuleCategories } from '@/lib/modules'
import type { ModuleRecord } from '@/types/modules'
import type { AssignModulePayload } from '@/types/roles'

interface RoleModuleModalProps {
  isOpen: boolean
  onClose: () => void
  selectedRoleId: number | null
  alreadyAssignedModuleIds: Set<number>
  onSubmit: (payload: AssignModulePayload) => Promise<void>
  isSubmitting: boolean
}

export default function RoleModuleModal({
  isOpen,
  onClose,
  alreadyAssignedModuleIds,
  onSubmit,
  isSubmitting,
}: Readonly<RoleModuleModalProps>) {
  const [modules, setModules] = useState<ModuleRecord[]>([])
  const [selectedModuleId, setSelectedModuleId] = useState<string>('')
  const [controlLevel, setControlLevel] = useState<'VIEW' | 'CREATE' | 'EDIT' | 'DELETE'>('VIEW')
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!isOpen) {
      setSelectedModuleId('')
      setControlLevel('VIEW')
      setErrorMessage(null)
      return
    }

    const loadModules = async () => {
      setIsLoading(true)
      setErrorMessage(null)

      try {
        const categories = await listModuleCategories()
        // Flatten modules from categories
        const allModules: ModuleRecord[] = []
        for (const category of categories) {
          if (category.modules) {
            allModules.push(...category.modules)
          }
        }
        setModules(allModules)
      } catch (error) {
        const axiosError = error as AxiosError<{ message?: string }>
        setErrorMessage(axiosError.response?.data?.message ?? 'Failed to load modules.')
      } finally {
        setIsLoading(false)
      }
    }

    void loadModules()
  }, [isOpen])

  const handleSubmit = async () => {
    if (!selectedModuleId) {
      setErrorMessage('Please select a module.')
      return
    }

    setErrorMessage(null)

    try {
      await onSubmit({
        moduleId: Number(selectedModuleId),
        ctrl: controlLevel,
      })
      setSelectedModuleId('')
      setControlLevel('VIEW')
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>
      setErrorMessage(axiosError.response?.data?.message ?? 'Failed to assign module.')
    }
  }

  // Filter out already assigned modules
  const availableModules = modules.filter((mod) => !alreadyAssignedModuleIds.has(mod.id))

  const selectedModule = modules.find((mod) => mod.id === Number(selectedModuleId))

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Assign Module to Role"
      description="Select a module and set its control level."
    >
      <div className="space-y-4">
        {/* Error Alert */}
        {errorMessage && (
          <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            {errorMessage}
          </div>
        )}

        {/* Module Selector */}
        <div className="space-y-2">
          <Label htmlFor="module-select">Module</Label>
          {isLoading ? (
            <div className="h-10 rounded border border-input bg-background animate-pulse" />
          ) : availableModules.length > 0 ? (
            <Select value={selectedModuleId} onValueChange={setSelectedModuleId} id="module-select">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {availableModules.map((module) => (
                  <SelectItem key={module.id} value={module.id.toString()}>
                    {module.code} - {module.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <div className="rounded border border-dashed border-muted-foreground p-3 text-center text-sm text-muted-foreground">
              All modules are already assigned to this role.
            </div>
          )}
        </div>

        {/* Control Level Selector */}
        {availableModules.length > 0 && (
          <div className="space-y-2">
            <Label htmlFor="control-level">Control Level</Label>
            <Select
              value={controlLevel}
              onValueChange={(value: string) => setControlLevel(value as typeof controlLevel)}
              id="control-level"
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="VIEW">View Only</SelectItem>
                <SelectItem value="CREATE">Create</SelectItem>
                <SelectItem value="EDIT">Edit</SelectItem>
                <SelectItem value="DELETE">Delete</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {controlLevel === 'VIEW' && 'Users can only view this module.'}
              {controlLevel === 'CREATE' && 'Users can view and create within this module.'}
              {controlLevel === 'EDIT' && 'Users can view, create, and edit within this module.'}
              {controlLevel === 'DELETE' && 'Users have full access including delete within this module.'}
            </p>
          </div>
        )}

        {/* Info Display */}
        {selectedModule && (
          <div className="rounded-md bg-muted p-3">
            <p className="text-sm font-medium">{selectedModule.name}</p>
            <p className="text-xs text-muted-foreground">{selectedModule.code}</p>
            {selectedModule.route && (
              <p className="text-xs text-muted-foreground font-mono mt-1">Route: {selectedModule.route}</p>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2 justify-end pt-4">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || !selectedModuleId || availableModules.length === 0}
          >
            {isSubmitting ? 'Assigning...' : 'Assign Module'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
