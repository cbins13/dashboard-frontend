import { api } from '@/lib/api'
import type { AssignModulePayload, CreateRolePayload, RoleRecord, SyncModulesPayload, UpdateRolePayload } from '@/types/roles'

interface ApiResponse<T> {
  success: boolean
  data: T
}

export async function listRoles() {
  const { data } = await api.get<ApiResponse<RoleRecord[]>>('/roles')
  return data.data
}

export async function getRole(roleId: number) {
  const { data } = await api.get<ApiResponse<RoleRecord>>(`/roles/${roleId}`)
  return data.data
}

export async function createRole(payload: CreateRolePayload) {
  const { data } = await api.post<ApiResponse<RoleRecord>>('/roles', payload)
  return data.data
}

export async function updateRole(roleId: number, payload: UpdateRolePayload) {
  const { data } = await api.patch<ApiResponse<RoleRecord>>(`/roles/${roleId}`, payload)
  return data.data
}

export async function deleteRole(roleId: number) {
  await api.delete(`/roles/${roleId}`)
}

export async function assignModule(roleId: number, payload: AssignModulePayload) {
  const { data } = await api.post<ApiResponse<RoleRecord>>(`/roles/${roleId}/modules`, payload)
  return data.data
}

export async function revokeModule(roleId: number, moduleId: number) {
  await api.delete(`/roles/${roleId}/modules/${moduleId}`)
}

export async function syncModules(roleId: number, payload: SyncModulesPayload) {
  const { data } = await api.put<ApiResponse<RoleRecord>>(`/roles/${roleId}/modules`, payload)
  return data.data
}