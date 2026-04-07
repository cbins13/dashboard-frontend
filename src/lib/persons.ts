import { api } from '@/lib/api'
import type { CreatePersonPayload, PersonRecord, UpdatePersonPayload } from '@/types/persons'

interface ApiResponse<T> {
  success: boolean
  data: T
}

export async function listPersons() {
  const { data } = await api.get<ApiResponse<PersonRecord[]>>('/persons')
  return data.data
}

export async function getPerson(personId: number) {
  const { data } = await api.get<ApiResponse<PersonRecord>>(`/persons/${personId}`)
  return data.data
}

export async function createPerson(payload: CreatePersonPayload) {
  const { data } = await api.post<ApiResponse<PersonRecord>>('/persons', payload)
  return data.data
}

export async function updatePerson(personId: number, payload: UpdatePersonPayload) {
  const { data } = await api.patch<ApiResponse<PersonRecord>>(`/persons/${personId}`, payload)
  return data.data
}

export async function deletePerson(personId: number) {
  await api.delete(`/persons/${personId}`)
}
