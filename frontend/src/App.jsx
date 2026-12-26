import { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import AuthPage from './AuthPage.jsx'
import HomePage from './HomePage.jsx'
import NotesWorkspace from './NotesWorkspace.jsx'
import { AuthApiError, getCurrentUser, refreshSession, signOut } from './authApi.js'

function SessionLoading() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#111312] text-sm text-zinc-500">
      Checking your session…
    </main>
  )
}

function App() {
  const [session, setSession] = useState(null)
  const [isRestoringSession, setIsRestoringSession] = useState(true)
  const [restoreError, setRestoreError] = useState('')
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    let isActive = true

    async function restoreSession() {
      try {
        let currentUser
        try {
          currentUser = await getCurrentUser()
        } catch (error) {
          if (!(error instanceof AuthApiError) || error.status !== 401) {
            throw error
          }

          await refreshSession()
          currentUser = await getCurrentUser()
        }

        if (isActive) setSession(currentUser)
      } catch (error) {
        if (!isActive) return

        const noSession = error instanceof AuthApiError
          && (error.status === 400 || error.status === 401)
        if (!noSession) setRestoreError(error.message)
      } finally {
        if (isActive) setIsRestoringSession(false)
      }
    }

    restoreSession()
    return () => {
      isActive = false
    }
  }, [])

  async function handleSignOut() {
    setIsSigningOut(true)
    setLogoutError('')
    try {
      await signOut()
      setSession(null)
      navigate('/home', { replace: true })
    } catch (error) {
      setLogoutError(error.message)
    } finally {
      setIsSigningOut(false)
    }
  }

  const protectedNotesPage = isRestoringSession
    ? <SessionLoading />
    : session
      ? (
        <NotesWorkspace
          key={session.id}
          session={session}
          isSigningOut={isSigningOut}
          logoutError={logoutError}
          onSignOut={handleSignOut}
        />
      )
      : <Navigate to="/login" state={{ from: location }} replace />

  return (
    <div className="min-h-screen">
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route
          path="/home"
          element={<HomePage session={session} isLoading={isRestoringSession} />}
        />
        <Route
          path="/login"
          element={isRestoringSession
            ? <SessionLoading />
            : session
              ? <Navigate to="/notes" replace />
              : <AuthPage
                mode="login"
                onAuthenticated={setSession}
                initialError={restoreError}
              />}
        />
        <Route
          path="/register"
          element={isRestoringSession
            ? <SessionLoading />
            : session
              ? <Navigate to="/notes" replace />
              : <AuthPage mode="register" initialError={restoreError} />}
        />
        <Route path="/notes" element={protectedNotesPage} />
        <Route path="/notes/:noteId" element={protectedNotesPage} />
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
    </div>
  )
}

export default App
