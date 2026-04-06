import { api } from '@/lib/api'
import type { AssignRolePayload, CreateUserPayload, UpdateUserPayload, UserRecord } from '@/types/users'

interface ApiResponse<T> {
  success: boolean
  data: T
}

export async function listUsers() {
  const { data } = await api.get<ApiResponse<UserRecord[]>>('/users')
  return data.data
}

export async function getUser(userId: number) {
  const { data } = await api.get<ApiResponse<UserRecord>>(`/users/${userId}`)
  return data.data
}

export async function createUser(payload: CreateUserPayload) {
  const { data } = await api.post<ApiResponse<UserRecord>>('/users', payload)
  return data.data
}

export async function updateUser(userId: number, payload: UpdateUserPayload) {
  const { data } = await api.patch<ApiResponse<UserRecord>>(`/users/${userId}`, payload)
  return data.data
}

export async function deleteUser(userId: number) {
  await api.delete(`/users/${userId}`)
}

export async function assignRole(userId: number, payload: AssignRolePayload) {
  const { data } = await api.post<ApiResponse<UserRecord>>(`/users/${userId}/roles`, payload)
  return data.data
}

export async function revokeRole(userId: number, roleId: number) {
  await api.delete(`/users/${userId}/roles/${roleId}`)
}