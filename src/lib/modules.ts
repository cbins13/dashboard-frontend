import { api } from '@/lib/api'
import type {
  CreateModuleCategoryPayload,
  CreateModulePayload,
  ModuleCategoryRecord,
  ModuleRecord,
  UpdateModuleCategoryPayload,
  UpdateModulePayload,
} from '@/types/modules'

interface ApiResponse<T> {
  success: boolean
  data: T
}

export async function listModuleCategories() {
  const { data } = await api.get<ApiResponse<ModuleCategoryRecord[]>>('/modules')
  return data.data
}

export async function getModuleCategory(categoryId: number) {
  const { data } = await api.get<ApiResponse<ModuleCategoryRecord>>(`/modules/${categoryId}`)
  return data.data
}

export async function createModule(categoryId: number, payload: CreateModulePayload) {
  const { data } = await api.post<ApiResponse<ModuleRecord>>(`/modules/${categoryId}/modules`, payload)
  return data.data
}

export async function updateModule(moduleId: number, payload: UpdateModulePayload) {
  const { data } = await api.patch<ApiResponse<ModuleRecord>>(`/modules/module/${moduleId}`, payload)
  return data.data
}

export async function deleteModule(moduleId: number) {
  await api.delete(`/modules/module/${moduleId}`)
}

export async function createModuleCategory(payload: CreateModuleCategoryPayload) {
  const { data } = await api.post<ApiResponse<ModuleCategoryRecord>>('/modules/categories', payload)
  return data.data
}

export async function updateModuleCategory(categoryId: number, payload: UpdateModuleCategoryPayload) {
  const { data } = await api.patch<ApiResponse<ModuleCategoryRecord>>(`/modules/categories/${categoryId}`, payload)
  return data.data
}

export async function deleteModuleCategory(categoryId: number) {
  await api.delete(`/modules/categories/${categoryId}`)
}