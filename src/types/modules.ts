export interface ModuleRecord {
  id: number
  code: string
  name: string
  route: string | null
  status: 'ACTIVE' | 'INACTIVE'
}

export interface ModuleCategoryRecord {
  id: number
  code: string
  name: string
  sortOrder: number
  modules: ModuleRecord[]
}

export interface CreateModulePayload {
  code: string
  name: string
  route?: string | null
}

export interface UpdateModulePayload {
  name?: string
  route?: string | null
  status?: 'ACTIVE' | 'INACTIVE'
}