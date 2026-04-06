export interface RoleModuleRecord {
  id: number
  code: string
  name: string
  route: string | null
  ctrl: string
}

export interface RoleCategoryRecord {
  id: number
  code: string
  name: string
  sortOrder?: number
  modules: RoleModuleRecord[]
}

export interface RoleRecord {
  id: number
  code: string
  name: string
  status: 'ACTIVE' | 'INACTIVE'
  categories: RoleCategoryRecord[]
}

export interface CreateRolePayload {
  code: string
  name: string
  status?: 'ACTIVE' | 'INACTIVE'
}

export interface UpdateRolePayload {
  name?: string
  status?: 'ACTIVE' | 'INACTIVE'
}

export interface AssignModulePayload {
  moduleId: number
  ctrl?: string
}

export interface SyncModuleEntry {
  moduleId: number
  ctrl: string
}

export interface SyncModulesPayload {
  modules: SyncModuleEntry[]
}