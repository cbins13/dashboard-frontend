export interface AuthModule {
  id: number
  code: string
  name: string
  route: string | null
  ctrl: string
}

export interface AuthModuleCategory {
  id: number
  code: string
  name: string
  sortOrder: number
  modules: AuthModule[]
}

export interface AuthRole {
  id: number
  code: string
  name: string
  categories: AuthModuleCategory[]
}

export interface AuthUser {
  id: number
  username: string
  roles: AuthRole[]
}

export interface AuthState {
  user: AuthUser | null
  accessToken: string | null
  csrfToken: string | null
  sessionId: string | null
  familyId: string | null
  sessionNotice: string | null
  isLoading: boolean
  isAuthenticated: boolean
}

export interface LoginCredentials {
  username: string
  password: string
}

export type AuthAction =
  | { type: 'SET_LOADING' }
  | {
      type: 'LOGIN_SUCCESS'
      payload: {
        user: AuthUser
        accessToken: string
        csrfToken: string
        sessionId: string
        familyId: string
      }
    }
  | {
      type: 'REFRESH_SUCCESS'
      payload: {
        user: AuthUser
        accessToken: string
        csrfToken: string
        sessionId: string
        familyId: string
      }
    }
  | { type: 'UPDATE_CSRF'; payload: { csrfToken: string } }
  | { type: 'SET_SESSION_NOTICE'; payload: { message: string } }
  | { type: 'CLEAR_SESSION_NOTICE' }
  | { type: 'LOGOUT' }
