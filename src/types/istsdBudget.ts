export type ISTSDBudgetStatus = 'DRAFT' | 'APPROVED' | 'RELEASED'

export interface ISTSDBudgetRecord {
  id: number
  fiscalYear: number
  itemCode: string
  description: string
  amount: number
  status: ISTSDBudgetStatus
  createdon: string
  updatedon: string
}

export interface CreateISTSDBudgetPayload {
  fiscalYear: number
  itemCode: string
  description: string
  amount: number
  status: ISTSDBudgetStatus
}

export interface UpdateISTSDBudgetPayload {
  fiscalYear?: number
  itemCode?: string
  description?: string
  amount?: number
  status?: ISTSDBudgetStatus
}
