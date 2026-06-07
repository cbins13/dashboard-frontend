export type FinanceHomeLoadStatus = 'idle' | 'loading' | 'success' | 'error'
export type FinanceHomeSaveStatus = 'idle' | 'saving' | 'success' | 'error'

export type FinanceTrendDirection = 'UP' | 'DOWN' | 'FLAT'

export interface FinanceHomeKpi {
  code: string
  title: string
  value: number
  direction: FinanceTrendDirection
  deltaPercent: number
}

export interface FinanceHomePreferences {
  fiscalYear: number
  highlightThreshold: number
}

export interface FinanceHomeDataRequest {
  fiscalYear: number
}

export interface FinanceHomeDataResponse {
  fiscalYear: number
  generatedAt: string
  summary: FinanceHomeKpi[]
  preferences: FinanceHomePreferences
}

export interface SaveFinanceHomePreferencesRequest {
  fiscalYear: number
  highlightThreshold: number
}

export interface SaveFinanceHomePreferencesResponse {
  message: string
  preferences: FinanceHomePreferences
}
