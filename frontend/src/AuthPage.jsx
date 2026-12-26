import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthApiError, getCurrentUser, signIn, signUp } from './authApi.js'

function Brand() {
  return (
    <Link to="/home" className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-zinc-100">
      <span className="grid size-8 place-items-center rounded-lg bg-lime-200 text-[#171914]">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M7 3.75h7.5L19 8.3v11.95H7a2 2 0 0 1-2-2v-12.5a2 2 0 0 1 2-2Z" />
          <path d="M14 4v5h5M8.5 13h7M8.5 16.5h7" />
        </svg>
      </span>
      stillnote
    </Link>
  )
}

function AuthPage({ mode, onAuthenticated, initialError = '' }) {
  const location = useLocation()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState(initialError)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formErrors, setFormErrors] = useState([])
  const [notice, setNotice] = useState(location.state?.message ?? '')
  const isRegistering = mode === 'register'

  function clearFieldError(field) {
    setFieldErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  function renderFieldError(field) {
    const message = fieldErrors[field]?.[0]
    return message ? (
      <p id={`${field}-error`} role="alert" className="mt-1.5 text-xs text-red-300">
        {message}
      </p>
    ) : null
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setIsSubmitting(true)
    setError('')
    setFieldErrors({})
    setFormErrors([])
    setNotice('')

    try {
      if (isRegistering) {
        await signUp({ username, email, password })
        navigate('/login', {
          replace: true,
          state: { message: 'Account created. Sign in to continue.' },
        })
      } else {
        await signIn({ email, password })
        const currentUser = await getCurrentUser()
        onAuthenticated(currentUser)
        const destination = location.state?.from?.pathname
        navigate(destination && destination !== '/login' ? destination : '/notes', { replace: true })
      }
    } catch (requestError) {
      if (requestError instanceof AuthApiError) {
        setFieldErrors(requestError.fieldErrors)
        setFormErrors(requestError.formErrors)
        setError(
          Object.keys(requestError.fieldErrors).length || requestError.formErrors.length
            ? ''
            : requestError.message,
        )
      } else {
        setError(requestError.message)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#111312] px-5 py-10 text-zinc-200">
      <div className="w-full max-w-[410px]">
        <Brand />

        <section className="mt-10 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6 shadow-2xl shadow-black/20 sm:p-8">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-lime-200/75">
            {isRegistering ? 'Get started' : 'Welcome back'}
          </p>
          <h1 className="mt-3 text-2xl font-medium tracking-tight text-zinc-100">
            {isRegistering ? 'Create your account' : 'Sign in to stillnote'}
          </h1>
          <p className="mt-2 text-sm leading-6 text-zinc-500">
            {isRegistering
              ? 'A quiet place to keep the things on your mind.'
              : 'Pick up right where your thoughts left off.'}
          </p>

          {(error || formErrors.length > 0) && (
            <p role="alert" className="mt-5 rounded-lg border border-red-400/20 bg-red-400/[0.07] px-3 py-2.5 text-xs leading-5 text-red-200">
              {error || formErrors.join(' ')}
            </p>
          )}
          {notice && (
            <p role="status" className="mt-5 rounded-lg border border-lime-300/20 bg-lime-300/[0.06] px-3 py-2.5 text-xs leading-5 text-lime-100">
              {notice}
            </p>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {isRegistering && (
              <label className="block">
                <span className="mb-2 block text-xs font-medium text-zinc-400">Username</span>
                <input
                  autoComplete="username"
                  required
                  value={username}
                  aria-invalid={Boolean(fieldErrors.username?.length)}
                  aria-describedby={fieldErrors.username?.length ? 'username-error' : undefined}
                  onChange={(event) => {
                    setUsername(event.target.value)
                    clearFieldError('username')
                  }}
                  className="h-11 w-full rounded-lg border border-white/[0.09] bg-black/10 px-3 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-700 focus:border-lime-200/50"
                  placeholder="Your name"
                />
                {renderFieldError('username')}
              </label>
            )}

            <label className="block">
              <span className="mb-2 block text-xs font-medium text-zinc-400">Email</span>
              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                aria-invalid={Boolean(fieldErrors.email?.length)}
                aria-describedby={fieldErrors.email?.length ? 'email-error' : undefined}
                onChange={(event) => {
                  setEmail(event.target.value)
                  clearFieldError('email')
                }}
                className="h-11 w-full rounded-lg border border-white/[0.09] bg-black/10 px-3 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-700 focus:border-lime-200/50"
                placeholder="you@example.com"
              />
              {renderFieldError('email')}
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-medium text-zinc-400">Password</span>
              <input
                type="password"
                autoComplete={isRegistering ? 'new-password' : 'current-password'}
                required
                value={password}
                aria-invalid={Boolean(fieldErrors.password?.length)}
                aria-describedby={fieldErrors.password?.length ? 'password-error' : undefined}
                onChange={(event) => {
                  setPassword(event.target.value)
                  clearFieldError('password')
                }}
                className="h-11 w-full rounded-lg border border-white/[0.09] bg-black/10 px-3 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-700 focus:border-lime-200/50"
                placeholder="Enter your password"
              />
              {renderFieldError('password')}
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 flex h-11 w-full items-center justify-center rounded-lg bg-lime-200 px-4 text-sm font-medium text-[#1b1d17] transition hover:bg-lime-100 disabled:cursor-wait disabled:opacity-60"
            >
              {isSubmitting
                ? (isRegistering ? 'Creating account…' : 'Signing in…')
                : (isRegistering ? 'Create account' : 'Sign in')}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-zinc-500">
            {isRegistering ? 'Already have an account?' : 'New to stillnote?'}{' '}
            <Link
              to={isRegistering ? '/login' : '/register'}
              state={location.state}
              className="font-medium text-lime-200/90 hover:text-lime-100"
            >
              {isRegistering ? 'Sign in' : 'Create an account'}
            </Link>
          </p>
        </section>

        <p className="mt-5 text-center text-[10px] leading-5 text-zinc-600">
          Your notes stay yours. Authentication is handled by your backend.
        </p>
      </div>
    </main>
  )
}

export default AuthPage
