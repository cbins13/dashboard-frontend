import { api } from '@/lib/api'
import type {
  FinanceHomeDataRequest,
  FinanceHomeDataResponse,
  SaveFinanceHomePreferencesRequest,
  SaveFinanceHomePreferencesResponse,
} from '@/types/financeHome'

interface ApiResponse<TData> {
  success: boolean
  data: TData
}

const BASE_PATH = '/finance/home'

export async function fetchFinanceHomeData(payload: FinanceHomeDataRequest) {
  const { data } = await api.get<ApiResponse<FinanceHomeDataResponse>>(BASE_PATH, {
    params: payload,
  })

  return data.data
}

export async function saveFinanceHomePreferences(payload: SaveFinanceHomePreferencesRequest) {
  const { data } = await api.put<ApiResponse<SaveFinanceHomePreferencesResponse>>(
    `${BASE_PATH}/preferences`,
    payload,
  )

  return data.data
}
