export interface UserRecord {
  id: number
  username: string
  displayname: string
  userstatus: 'ACTIVE' | 'INACTIVE'
  archived: 0 | 1
  createdon: string
  updatedon: string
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
}