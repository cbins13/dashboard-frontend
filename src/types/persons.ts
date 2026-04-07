export interface PersonRecord {
  id: number
  name: string
  age: number | null
  height: number | null
}

export interface CreatePersonPayload {
  name: string
  age?: number | null
  height?: number | null
}

export interface UpdatePersonPayload {
  name?: string
  age?: number | null
  height?: number | null
}
