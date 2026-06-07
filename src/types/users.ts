export interface UserRoleSummary {
  id: number
  code: string
  name: string
  status: 'ACTIVE' | 'INACTIVE'
}

export interface UserRecord {
  id: number
  username: string
  displayname: string
  userstatus: 'ACTIVE' | 'INACTIVE'
  archived: 0 | 1
  createdon: string
  updatedon: string
  roles?: UserRoleSummary[]
}

export interface CreateUserPayload {
  username: string
  password: string
  displayname: string
  userstatus: 'ACTIVE' | 'INACTIVE'
  archived: 0 | 1
}

export interface UpdateUserPayload {
  username?: string
  password?: string
  displayname?: string
  userstatus?: 'ACTIVE' | 'INACTIVE'
  archived?: 0 | 1
  roleId?: number
}

export interface AssignRolePayload {
  roleId: number
}