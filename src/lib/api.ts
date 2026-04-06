import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'

// ─── Module-level auth state (never touches localStorage/sessionStorage) ─────
let _accessToken: string | null = null
let _csrfToken: string | null = null
let _sessionId: string | null = null
let _isAuthBootstrapping = true
let _bootstrapQueue: Array<() => void> = []

// Callbacks registered by AuthContext so api.ts never imports from context
let _onLogout: (() => void) | null = null
let _onCsrfUpdate: ((csrfToken: string) => void) | null = null

export function setApiAuth(accessToken: string, csrfToken: string, sessionId: string) {
  _accessToken = accessToken
  _csrfToken = csrfToken
  _sessionId = sessionId
}

export function clearApiAuth() {
  _accessToken = null
  _csrfToken = null
  _sessionId = null
}

function flushBootstrapQueue() {
  _bootstrapQueue.forEach((resolve) => resolve())
  _bootstrapQueue = []
}

async function waitForBootstrapCompletion() {
  if (!_isAuthBootstrapping) {
    return
  }

  await new Promise<void>((resolve) => {
    _bootstrapQueue.push(resolve)
  })
}

export function setApiBootstrapState(isBootstrapping: boolean) {
  _isAuthBootstrapping = isBootstrapping

  if (!isBootstrapping) {
    flushBootstrapQueue()
  }
}

export function registerApiCallbacks(
  onLogout: () => void,
  onCsrfUpdate: (csrfToken: string) => void,
) {
  _onLogout = onLogout
  _onCsrfUpdate = onCsrfUpdate
}

// ─── Axios instance ───────────────────────────────────────────────────────────
export const api = axios.create({
  baseURL: 'http://localhost:3005/api/v1',
  withCredentials: true, // ensures httpOnly cookies are sent automatically
})

// ─── Request interceptor — attach auth headers ────────────────────────────────
api.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  const isAuthRoute = config.url?.startsWith('/auth/')
  if (!isAuthRoute) {
    await waitForBootstrapCompletion()
  }

  if (_accessToken) {
    config.headers['Authorization'] = `Bearer ${_accessToken}`
  }

  const mutatingMethods = ['post', 'put', 'patch', 'delete']
  if (
    mutatingMethods.includes(config.method?.toLowerCase() ?? '') &&
    !isAuthRoute &&
    _csrfToken &&
    _sessionId
  ) {
    config.headers['x-csrf-token'] = _csrfToken
    config.headers['x-session-id'] = _sessionId
  }

  return config
})

// ─── Silent refresh infrastructure ───────────────────────────────────────────
let _isRefreshing = false
let _failedQueue: Array<{
  resolve: (token: string) => void
  reject: (err: unknown) => void
}> = []

function processQueue(error: Error | null, token: string | null = null) {
  _failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error)
    } else {
      resolve(token ?? '')
    }
  })
  _failedQueue = []
}

function applyCsrfFromHeaders(headers?: Record<string, unknown>) {
  const newCsrf = headers?.['x-csrf-token']
  if (typeof newCsrf === 'string' && newCsrf.length > 0) {
    _csrfToken = newCsrf
    _onCsrfUpdate?.(newCsrf)
  }
}

async function refreshSessionTokens() {
  const response = await api.post<{
    success: boolean
    data: {
      accessToken: string
      csrfToken: string
      sessionId: string
      familyId: string
    }
  }>('/auth/refresh')

  const { accessToken, csrfToken, sessionId } = response.data.data
  _accessToken = accessToken
  _csrfToken = csrfToken
  _sessionId = sessionId
  _onCsrfUpdate?.(csrfToken)

  return accessToken
}

// ─── Response interceptor — CSRF rotation + auth recovery ────────────────────
api.interceptors.response.use(
  (response) => {
    applyCsrfFromHeaders(response.headers as Record<string, unknown> | undefined)
    return response
  },
  async (error: AxiosError<{ message?: string }>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean
      _csrfRetry?: boolean
    }

    applyCsrfFromHeaders(error.response?.headers as Record<string, unknown> | undefined)

    const isAuthEndpoint = originalRequest?.url?.startsWith('/auth/') ?? false
    const is401 = error.response?.status === 401
    const is403 = error.response?.status === 403
    const responseMessage = error.response?.data?.message ?? ''
    const isCsrfFailure =
      is403 &&
      (responseMessage === 'Invalid CSRF token.' ||
        responseMessage === 'Missing CSRF token or session context.')

    if (isCsrfFailure && originalRequest && !isAuthEndpoint && !originalRequest._csrfRetry) {
      originalRequest._csrfRetry = true

      try {
        await refreshSessionTokens()
        return api(originalRequest)
      } catch (refreshError) {
        _onLogout?.()
        throw refreshError
      }
    }

    // Don't retry the refresh endpoint itself — that would cause an infinite loop
    if (!is401 || !originalRequest || isAuthEndpoint || originalRequest._retry) {
      throw error
    }

    if (_isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        _failedQueue.push({ resolve, reject })
      })
        .then((newToken) => {
          originalRequest.headers['Authorization'] = `Bearer ${newToken}`
          return api(originalRequest)
        })
        .catch((err) => {
          throw err
        })
    }

    originalRequest._retry = true
    _isRefreshing = true

    try {
      const accessToken = await refreshSessionTokens()

      processQueue(null, accessToken)
      originalRequest.headers['Authorization'] = `Bearer ${accessToken}`
      return api(originalRequest)
    } catch (refreshError) {
      processQueue(refreshError as Error)
      _onLogout?.()
      throw refreshError
    } finally {
      _isRefreshing = false
    }
  },
)
