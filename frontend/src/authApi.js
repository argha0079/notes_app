const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '')
let refreshRequest

export class AuthApiError extends Error {
  constructor(message, status, fieldErrors = {}, formErrors = []) {
    super(message)
    this.name = 'AuthApiError'
    this.status = status
    this.fieldErrors = fieldErrors
    this.formErrors = formErrors
  }
}

async function requestApi(path, { method = 'POST', payload } = {}) {
  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      credentials: 'include',
      ...(payload !== undefined ? {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      } : {}),
    })
  } catch {
    throw new Error('Could not reach the backend. Check that it is running and that VITE_BACKEND_ORIGIN is correct.')
  }

  const responseText = await response.text()
  let data = {}
  if (responseText) {
    try {
      data = JSON.parse(responseText)
    } catch {
      throw new Error(`The backend returned an unreadable response (${response.status}).`)
    }
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error(`The backend returned an unexpected response (${response.status}).`)
  }

  if (!response.ok || data.success === false) {
    const fieldErrors = data.details
      && typeof data.details === 'object'
      && !Array.isArray(data.details)
      ? data.details
      : {}
    const formErrors = Array.isArray(data.formErrors) ? data.formErrors : []
    throw new AuthApiError(
      data.message || `The request failed (${response.status}).`,
      response.status,
      fieldErrors,
      formErrors,
    )
  }

  return data
}

function requestAuth(path, options) {
  return requestApi(`/auth/${path}`, options)
}

export function signIn(credentials) {
  return requestAuth('login', { payload: credentials })
}

export function signUp(user) {
  return requestAuth('register', { payload: user })
}

export async function getCurrentUser() {
  const response = await requestAuth('me', { method: 'GET' })
  return response.data
}

export function refreshSession() {
  if (!refreshRequest) {
    refreshRequest = requestAuth('refresh').finally(() => {
      refreshRequest = undefined
    })
  }
  return refreshRequest
}

export async function requestProtected(path, options) {
  try {
    return await requestApi(path, options)
  } catch (error) {
    if (!(error instanceof AuthApiError) || error.status !== 401) throw error
    await refreshSession()
    return requestApi(path, options)
  }
}

export function signOut() {
  return requestAuth('logout')
}
