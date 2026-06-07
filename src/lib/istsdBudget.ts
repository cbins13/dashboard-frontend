import { api } from '@/lib/api'
import type {
  CreateISTSDBudgetPayload,
  ISTSDBudgetRecord,
  UpdateISTSDBudgetPayload,
} from '@/types/istsdBudget'

interface ApiResponse<T> {
  success: boolean
  data: T
}

const BASE_PATH = '/finance/budget/istsd'

export async function listISTSDBudgets() {
  const { data } = await api.get<ApiResponse<ISTSDBudgetRecord[]>>(BASE_PATH)
  return data.data
}

export async function createISTSDBudget(payload: CreateISTSDBudgetPayload) {
  const { data } = await api.post<ApiResponse<ISTSDBudgetRecord>>(BASE_PATH, payload)
  return data.data
}

export async function updateISTSDBudget(budgetId: number, payload: UpdateISTSDBudgetPayload) {
  const { data } = await api.patch<ApiResponse<ISTSDBudgetRecord>>(`${BASE_PATH}/${budgetId}`, payload)
  return data.data
}

export async function deleteISTSDBudget(budgetId: number) {
  await api.delete(`${BASE_PATH}/${budgetId}`)
}
