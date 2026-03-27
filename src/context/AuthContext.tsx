import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react'
import type { AxiosError } from 'axios'
import { api, setApiAuth, clearApiAuth, registerApiCallbacks, setApiBootstrapState } from '@/lib/api'
import type { AuthState, AuthAction, AuthUser, LoginCredentials } from '@/types/auth'

type RefreshPayload = {
  accessToken: string
  csrfToken: string
  sessionId: string
  familyId: string
  user: AuthUser
}

let initialRefreshPromise: Promise<RefreshPayload> | null = null
let initialRefreshResult: RefreshPayload | null = null
let initialRefreshError: AxiosError<{ code?: string; message?: string }> | null = null

function getInitialRefreshPromise() {
  if (initialRefreshResult) {
    return Promise.resolve(initialRefreshResult)
  }

  if (initialRefreshError) {
    return Promise.reject(initialRefreshError)
  }

  if (initialRefreshPromise === null) {
    setApiBootstrapState(true)

    initialRefreshPromise = api
      .post<{
        success: boolean
        data: RefreshPayload
      }>('/auth/refresh')
      .then(({ data: body }) => {
        initialRefreshResult = body.data
        return body.data
      })
      .catch((error: AxiosError<{ code?: string; message?: string }>) => {
        initialRefreshError = error
        throw error
      })
      .finally(() => {
        setApiBootstrapState(false)
        initialRefreshPromise = null
      })
  }

  return initialRefreshPromise
}

// ─── Reducer ─────────────────────────────────────────────────────────────────
const initialState: AuthState = {
  user: null,
  accessToken: null,
  csrfToken: null,
  sessionId: null,
  familyId: null,
  sessionNotice: null,
  isLoading: true,
  isAuthenticated: false,
}

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: true }

    case 'LOGIN_SUCCESS':
    case 'REFRESH_SUCCESS':
      return {
        ...state,
        ...action.payload,
        sessionNotice: null,
        isLoading: false,
        isAuthenticated: true,
      }

    case 'UPDATE_CSRF':
      return { ...state, csrfToken: action.payload.csrfToken }

    case 'SET_SESSION_NOTICE':
      return { ...state, sessionNotice: action.payload.message }

    case 'CLEAR_SESSION_NOTICE':
      return { ...state, sessionNotice: null }

    case 'LOGOUT':
      return { ...initialState, isLoading: false }

    default:
      return state
  }
}

// ─── Context ─────────────────────────────────────────────────────────────────
interface AuthContextValue {
  state: AuthState
  login: (credentials: LoginCredentials) => Promise<void>
  logout: () => Promise<void>
  hasRole: (roleCode: string) => boolean
  canAccessModule: (moduleCode: string) => boolean
  canAccessCategory: (categoryCode: string) => boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)

// ─── Provider ─────────────────────────────────────────────────────────────────
export function AuthProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [state, dispatch] = useReducer(authReducer, initialState)

  // Update CSRF token in state when api.ts rotates it
  const handleCsrfUpdate = useCallback((newCsrfToken: string) => {
    dispatch({ type: 'UPDATE_CSRF', payload: { csrfToken: newCsrfToken } })
  }, [])

  const handleLogout = useCallback(() => {
    clearApiAuth()
    dispatch({ type: 'LOGOUT' })
  }, [])

  // Register Axios callbacks once on mount
  useEffect(() => {
    registerApiCallbacks(handleLogout, handleCsrfUpdate)
  }, [handleLogout, handleCsrfUpdate])

  // Silent refresh on mount — restores session from the httpOnly cookie
  useEffect(() => {
    let isActive = true

    void getInitialRefreshPromise()
      .then(({ accessToken, csrfToken, sessionId, familyId, user }) => {
        if (!isActive) {
          return
        }

        setApiAuth(accessToken, csrfToken, sessionId)
        dispatch({
          type: 'REFRESH_SUCCESS',
          payload: { user, accessToken, csrfToken, sessionId, familyId },
        })
      })
      .catch((error: AxiosError<{ code?: string; message?: string }>) => {
        if (!isActive) {
          return
        }

        dispatch({ type: 'LOGOUT' })

        if (error.response?.data?.code === 'REFRESH_COOKIE_INVALID') {
          dispatch({
            type: 'SET_SESSION_NOTICE',
            payload: {
              message:
                error.response?.data?.message ??
                'Session cookie is invalid. Please refresh the page and sign in again.',
            },
          })
        }
      })

    return () => {
      isActive = false
    }
  }, [])

  const login = useCallback(async (credentials: LoginCredentials) => {
    dispatch({ type: 'CLEAR_SESSION_NOTICE' })

    const { data: body } = await api.post<{
      success: boolean
      data: {
        accessToken: string
        csrfToken: string
        sessionId: string
        familyId: string
        user: AuthUser
      }
    }>('/auth/login', credentials)

    const { accessToken, csrfToken, sessionId, familyId, user } = body.data
    setApiAuth(accessToken, csrfToken, sessionId)
    dispatch({
      type: 'LOGIN_SUCCESS',
      payload: { user, accessToken, csrfToken, sessionId, familyId },
    })
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout', { familyId: state.familyId })
    } catch {
      // Proceed with client-side logout even if the server call fails
    }
    clearApiAuth()
    dispatch({ type: 'LOGOUT' })
  }, [state.familyId])

  const hasRole = useCallback(
    (roleCode: string) =>
      !!state.user?.roles?.some((role) => role.code.toUpperCase() === roleCode.toUpperCase()),
    [state.user],
  )

  const canAccessModule = useCallback(
    (moduleCode: string) => {
      const targetModule = moduleCode.toUpperCase()

      for (const role of state.user?.roles ?? []) {
        for (const category of role.categories ?? []) {
          for (const module of category.modules ?? []) {
            if (module.code.toUpperCase() === targetModule) {
              return true
            }
          }
        }
      }

      return false
    },
    [state.user],
  )

  const canAccessCategory = useCallback(
    (categoryCode: string) => {
      const targetCategory = categoryCode.toUpperCase()

      for (const role of state.user?.roles ?? []) {
        for (const category of role.categories ?? []) {
          if (category.code.toUpperCase() === targetCategory) {
            return true
          }
        }
      }

      return false
    },
    [state.user],
  )

  const contextValue = useMemo(
    () => ({ state, login, logout, hasRole, canAccessModule, canAccessCategory }),
    [state, login, logout, hasRole, canAccessModule, canAccessCategory],
  )

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  )
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
