import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AuthApiError } from './authApi.js'
import { createNote, deleteNote, getNotes, updateNote } from './notesApi.js'

function NoteIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M7 3.75h7.5L19 8.3v11.95H7a2 2 0 0 1-2-2v-12.5a2 2 0 0 1 2-2Z" />
      <path d="M14 4v5h5M8.5 13h7M8.5 16.5h7" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7">
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 4 4" />
    </svg>
  )
}

function formatUpdatedAt(value) {
  if (!value) return 'Recently updated'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Recently updated'
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date)
}

function getClickOrigin(event) {
  const bounds = event.currentTarget.getBoundingClientRect()
  return event.detail === 0
    ? { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 }
    : { x: event.clientX, y: event.clientY }
}

function NotesWorkspace({ session, isSigningOut, logoutError, onSignOut }) {
  const navigate = useNavigate()
  const { noteId } = useParams()
  const [notes, setNotes] = useState([])
  const [query, setQuery] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isDirty, setIsDirty] = useState(false)
  const [saveStatus, setSaveStatus] = useState('saved')
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [editorOrigin, setEditorOrigin] = useState(null)
  const [isClosingEditor, setIsClosingEditor] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [formErrors, setFormErrors] = useState([])
  const editVersionRef = useRef(0)
  const saveQueueRef = useRef(Promise.resolve())
  const validationMessages = [
    ...Object.entries(fieldErrors).flatMap(([field, messages]) => (
      Array.isArray(messages) ? messages.map((message) => `${field}: ${message}`) : []
    )),
    ...formErrors,
  ]

  function clearRequestErrors() {
    setError('')
    setFieldErrors({})
    setFormErrors([])
  }

  function handleRequestError(requestError) {
    if (requestError instanceof AuthApiError) {
      setFieldErrors(requestError.fieldErrors)
      setFormErrors(requestError.formErrors)
    } else {
      setFieldErrors({})
      setFormErrors([])
    }
    setError(requestError.message)
  }

  useEffect(() => {
    let active = true
    getNotes()
      .then((loadedNotes) => {
        if (active) setNotes(loadedNotes)
      })
      .catch((loadError) => {
        if (active) setError(loadError.message)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const selectedNote = notes.find((note) => String(note.id) === noteId)
  const visibleNotes = useMemo(() => {
    const search = query.trim().toLowerCase()
    if (!search) return notes
    return notes.filter((note) => `${note.title} ${note.content ?? ''}`.toLowerCase().includes(search))
  }, [notes, query])
  const isDetailView = Boolean(noteId)
  const isBusy = isCreating || isDeleting

  useEffect(() => {
    if (!isDetailView || !selectedNote || !isDirty) return undefined

    const noteIdToSave = selectedNote.id
    const title = selectedNote.title.trim()
    const content = selectedNote.content ?? ''
    const editVersion = editVersionRef.current
    const timeout = window.setTimeout(() => {
      saveQueueRef.current = saveQueueRef.current.then(async () => {
        setSaveStatus('saving')
        try {
          const savedNote = await updateNote(noteIdToSave, { title, content })
          setNotes((current) => current.map((note) => {
            if (note.id !== savedNote.id) return note
            if (editVersion !== editVersionRef.current) {
              return { ...savedNote, title: note.title, content: note.content }
            }
            return savedNote
          }))

          if (editVersion === editVersionRef.current) {
            setIsDirty(false)
            setSaveStatus('saved')
          } else {
            setSaveStatus('unsaved')
          }
        } catch (saveError) {
          handleRequestError(saveError)
          setSaveStatus('error')
        }
      })
    }, 700)

    return () => window.clearTimeout(timeout)
  }, [isDetailView, isDirty, selectedNote])

  async function handleCreateNote(event) {
    if (isDirty && !window.confirm('Discard your unsaved changes?')) return
    const origin = getClickOrigin(event)
    setIsCreating(true)
    clearRequestErrors()
    try {
      const note = await createNote({ title: 'Untitled note', content: '' })
      setNotes((current) => [note, ...current])
      setIsDirty(false)
      setSaveStatus('saved')
      setQuery('')
      setEditorOrigin(origin)
      setIsClosingEditor(false)
      navigate(`/notes/${note.id}`)
    } catch (createError) {
      handleRequestError(createError)
    } finally {
      setIsCreating(false)
    }
  }

  function handleOpenNote(id, event) {
    if (isDirty && !window.confirm('Discard your unsaved changes?')) return
    setEditorOrigin(getClickOrigin(event))
    setIsClosingEditor(false)
    setIsDirty(false)
    setSaveStatus('saved')
    clearRequestErrors()
    navigate(`/notes/${id}`)
  }

  function handleBackToGrid() {
    if (isClosingEditor) return
    if (isDirty && !window.confirm('Discard your unsaved changes?')) return
    setIsDirty(false)
    setSaveStatus('saved')
    clearRequestErrors()

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      navigate('/notes')
      return
    }

    setIsClosingEditor(true)
  }

  function handleEditorExitAnimationEnd(event) {
    if (
      event.target === event.currentTarget
      && event.animationName === 'note-editor-zoom-out'
      && isClosingEditor
    ) {
      navigate('/notes')
    }
  }

  function editSelectedNote(field, value) {
    setNotes((current) => current.map((note) => (
      String(note.id) === noteId ? { ...note, [field]: value } : note
    )))
    setFieldErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
    setFormErrors([])
    editVersionRef.current += 1
    setIsDirty(true)
    setSaveStatus('unsaved')
    setError('')
  }

  async function handleDeleteNote() {
    if (!selectedNote || !window.confirm('Delete this note? This cannot be undone.')) return
    setIsDeleting(true)
    clearRequestErrors()
    try {
      await deleteNote(selectedNote.id)
      setNotes((current) => current.filter((note) => note.id !== selectedNote.id))
      setIsDirty(false)
      setSaveStatus('saved')
      navigate('/notes', { replace: true })
    } catch (deleteError) {
      handleRequestError(deleteError)
    } finally {
      setIsDeleting(false)
    }
  }

  if (isDetailView) {
    if (isLoading) {
      return (
        <main className="grid min-h-screen place-items-center bg-[#111312] text-sm text-zinc-500">
          Loading note…
        </main>
      )
    }

    if (!selectedNote) {
      return (
        <main className="grid min-h-screen place-items-center bg-[#111312] px-5 text-center text-zinc-200">
          <div>
            <p className="text-sm text-zinc-300">This note could not be found.</p>
            <button
              type="button"
              onClick={() => navigate('/notes', { replace: true })}
              className="mt-4 rounded-lg border border-white/[0.1] px-4 py-2 text-xs text-zinc-300 hover:bg-white/[0.05]"
            >
              Back to all notes
            </button>
          </div>
        </main>
      )
    }

    return (
      <main
        className={`flex min-h-screen flex-col bg-[#111312] text-zinc-200 ${
          isClosingEditor ? 'note-editor-zoom-out' : editorOrigin ? 'note-editor-zoom-in' : ''
        }`}
        style={editorOrigin ? { transformOrigin: `${editorOrigin.x}px ${editorOrigin.y}px` } : undefined}
        onAnimationEnd={handleEditorExitAnimationEnd}
      >
        <header className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4 sm:px-8">
          <button
            type="button"
            onClick={handleBackToGrid}
            className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-xs text-zinc-400 transition hover:bg-white/[0.05] hover:text-zinc-100"
          >
            <span aria-hidden="true">←</span>
            All notes
          </button>
          <div className="flex items-center gap-3">
            <span className="hidden max-w-48 truncate text-xs text-zinc-600 sm:inline" title={session.email}>
              {session.email}
            </span>
            <button
              type="button"
              onClick={() => {
                if (!isDirty || window.confirm('Discard your unsaved changes and sign out?')) {
                  onSignOut()
                }
              }}
              disabled={isSigningOut}
              className="rounded-md px-2 py-1 text-xs text-zinc-500 transition hover:text-zinc-200 disabled:opacity-50"
            >
              {isSigningOut ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
        </header>

        {(error || logoutError || validationMessages.length > 0) && (
          <div role="alert" className="mx-auto mt-5 w-full max-w-4xl rounded-lg border border-red-400/20 bg-red-400/[0.07] px-3 py-2 text-xs text-red-200">
            <p>{error || logoutError || 'Please correct the highlighted fields.'}</p>
            {validationMessages.length > 0 && (
              <ul className="mt-1 list-inside list-disc">
                {validationMessages.map((message, index) => <li key={`${message}-${index}`}>{message}</li>)}
              </ul>
            )}
          </div>
        )}

        <section aria-label="Note editor" className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-5 py-8 sm:px-8 sm:py-12">
          <div className="flex items-center justify-between">
            <p className="text-[11px] text-zinc-600">
              {saveStatus === 'saving'
                ? 'Saving changes…'
                : saveStatus === 'error'
                  ? 'Autosave failed'
                  : isDirty
                    ? 'Changes will save automatically'
                    : `All changes saved · ${formatUpdatedAt(selectedNote.updatedAt)}`}
            </p>
            <button
              type="button"
              onClick={handleDeleteNote}
              disabled={isBusy}
              className="rounded-md px-2 py-1 text-xs text-zinc-600 transition hover:bg-red-400/10 hover:text-red-300 disabled:opacity-50"
            >
              {isDeleting ? 'Deleting…' : 'Delete'}
            </button>
          </div>
          <input
            aria-label="Note title"
            value={selectedNote.title}
            onChange={(event) => editSelectedNote('title', event.target.value)}
            maxLength={255}
            aria-invalid={Boolean(fieldErrors.title?.length)}
            aria-describedby={fieldErrors.title?.length ? 'note-title-error' : undefined}
            placeholder="Add a title..."
            className="mt-10 w-full bg-transparent text-3xl font-medium tracking-tight text-zinc-100 outline-none placeholder:text-zinc-700 sm:text-4xl"
          />
          {fieldErrors.title?.[0] && (
            <p id="note-title-error" className="mt-2 text-xs text-red-300">{fieldErrors.title[0]}</p>
          )}
          <textarea
            aria-label="Note content"
            value={selectedNote.content ?? ''}
            onChange={(event) => editSelectedNote('content', event.target.value)}
            aria-invalid={Boolean(fieldErrors.content?.length)}
            aria-describedby={fieldErrors.content?.length ? 'note-content-error' : undefined}
            placeholder="Start writing..."
            className="mt-7 min-h-[55vh] w-full flex-1 resize-none bg-transparent text-base leading-8 text-zinc-400 outline-none placeholder:text-zinc-700"
          />
          {fieldErrors.content?.[0] && (
            <p id="note-content-error" className="mt-2 text-xs text-red-300">{fieldErrors.content[0]}</p>
          )}
          <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4 text-[10px] text-zinc-600">
            <span>Changes save automatically</span>
            <span>{(selectedNote.content ?? '').length} characters</span>
          </div>
        </section>
      </main>
    )
  }

  return (
    <div className="min-h-screen bg-[#111312] text-zinc-200 md:flex">
      <aside
        className={`flex shrink-0 flex-col border-b border-white/[0.07] py-4 transition-[width,padding] duration-200 md:min-h-screen md:border-b-0 md:border-r ${
          isSidebarCollapsed ? 'items-center px-3 md:w-16' : 'px-5 md:w-60'
        }`}
      >
        <div className={`flex w-full items-center ${
          isSidebarCollapsed ? 'flex-col justify-center gap-2' : 'justify-between'
        }`}>
          <div className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-zinc-100">
            <span className="grid size-7 place-items-center rounded-lg bg-lime-200 text-[#171914]">
              <NoteIcon />
            </span>
            {!isSidebarCollapsed && <span>stillnote</span>}
          </div>
          <button
            type="button"
            onClick={() => setIsSidebarCollapsed((collapsed) => !collapsed)}
            aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!isSidebarCollapsed}
            title={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="grid size-7 shrink-0 place-items-center rounded-md text-zinc-500 transition hover:bg-white/[0.07] hover:text-zinc-200"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className={`size-4 transition-transform ${isSidebarCollapsed ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
        </div>

        <button
          type="button"
          onClick={handleCreateNote}
          aria-label="New note"
          title={isSidebarCollapsed ? 'New note' : undefined}
          disabled={isLoading || isBusy}
          className={`mt-8 flex h-10 items-center justify-center gap-2 rounded-lg bg-lime-200 text-sm font-medium text-[#1b1d17] transition hover:bg-lime-100 disabled:cursor-wait disabled:opacity-60 ${
            isSidebarCollapsed ? 'w-10 px-0' : 'w-full px-3'
          }`}
        >
          <span aria-hidden="true" className="text-lg leading-none">+</span>
          {!isSidebarCollapsed && (isCreating ? 'Creating…' : 'New note')}
        </button>

        <div className="mt-8 w-full">
          {!isSidebarCollapsed && (
            <p className="mb-3 px-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-600">Workspace</p>
          )}
          <div
            title={isSidebarCollapsed ? `All notes (${notes.length})` : undefined}
            className={`flex items-center rounded-lg bg-white/[0.06] py-2.5 text-sm text-zinc-200 ${
              isSidebarCollapsed ? 'justify-center px-0' : 'justify-between px-3'
            }`}
          >
            <span className={`flex items-center ${isSidebarCollapsed ? '' : 'gap-2.5'}`}>
              <NoteIcon />
              {!isSidebarCollapsed && 'All notes'}
            </span>
            {!isSidebarCollapsed && <span className="text-xs text-zinc-500">{notes.length}</span>}
          </div>
        </div>

        <div className={`mt-auto w-full border-t border-white/[0.07] pt-5 ${isSidebarCollapsed ? 'text-center' : ''}`}>
          {!isSidebarCollapsed && (
            <p className="truncate px-1 text-xs text-zinc-500" title={session.email}>{session.email}</p>
          )}
          <button
            type="button"
            onClick={() => {
              if (!isDirty || window.confirm('Discard your unsaved changes and sign out?')) {
                onSignOut()
              }
            }}
            aria-label="Sign out"
            title={isSidebarCollapsed ? 'Sign out' : undefined}
            disabled={isSigningOut}
            className={`mt-2 inline-flex items-center gap-2 rounded-md py-1 text-xs text-zinc-500 transition hover:text-zinc-200 disabled:opacity-50 ${
              isSidebarCollapsed ? 'justify-center px-2' : 'px-1'
            }`}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M10 17l5-5-5-5M15 12H3" />
              <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
            </svg>
            {!isSidebarCollapsed && (isSigningOut ? 'Signing out…' : 'Sign out')}
          </button>
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-col gap-5 border-b border-white/[0.07] px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <div>
            <h1 className="text-lg font-medium tracking-tight text-zinc-100">Your notes</h1>
            <p className="mt-1 text-xs text-zinc-500">A little space for what’s on your mind.</p>
          </div>
          <div className="flex w-full items-center gap-3 sm:w-auto">
            <label className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.025] px-3 text-zinc-500 sm:w-64 sm:flex-none">
              <SearchIcon />
              <input
                aria-label="Search notes"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search notes"
                className="min-w-0 flex-1 bg-transparent text-xs text-zinc-200 outline-none placeholder:text-zinc-600"
              />
            </label>
            <button
              type="button"
              onClick={handleCreateNote}
              disabled={isLoading || isBusy}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-lime-200 px-3 text-xs font-medium text-[#1b1d17] transition hover:bg-lime-100 disabled:opacity-50"
            >
              <span aria-hidden="true" className="text-base leading-none">+</span>
              New note
            </button>
          </div>
        </header>

        {(error || logoutError) && (
          <p role="alert" className="mx-5 mt-4 rounded-lg border border-red-400/20 bg-red-400/[0.07] px-3 py-2 text-xs text-red-200 sm:mx-8 lg:mx-10">
            {error || logoutError}
          </p>
        )}

        <section aria-label="All notes" className="flex-1 px-5 py-6 sm:px-8 sm:py-8 lg:px-10">
          <p className="mb-5 text-[11px] font-medium text-zinc-600">
            {isLoading ? 'Loading notes…' : `${visibleNotes.length} ${visibleNotes.length === 1 ? 'note' : 'notes'}`}
          </p>

          {isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {[0, 1, 2, 3].map((item) => (
                <div key={item} className="h-48 animate-pulse rounded-2xl border border-white/[0.05] bg-white/[0.02]" />
              ))}
            </div>
          ) : visibleNotes.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {visibleNotes.map((note) => (
                <button
                  type="button"
                  key={note.id}
                  onClick={(event) => handleOpenNote(note.id, event)}
                  className="group flex min-h-48 flex-col rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 text-left transition duration-200 hover:-translate-y-0.5 hover:border-lime-200/20 hover:bg-white/[0.045] hover:shadow-xl hover:shadow-black/10"
                >
                  <span className="mb-5 flex items-center justify-between">
                    <span className="size-1.5 rounded-full bg-lime-200/80" />
                    <span className="text-[10px] text-zinc-600">{formatUpdatedAt(note.updatedAt)}</span>
                  </span>
                  <span className="block truncate text-sm font-medium text-zinc-200 group-hover:text-lime-100">
                    {note.title || 'No title'}
                  </span>
                  <span className="mt-2 line-clamp-4 flex-1 whitespace-pre-line text-xs leading-5 text-zinc-500">
                    {note.content || 'No additional text'}
                  </span>
                  <span className="mt-5 text-[10px] text-zinc-700">
                    {(note.content ?? '').length} characters
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
              <span className="grid size-11 place-items-center rounded-xl border border-white/[0.08] text-zinc-600">
                <NoteIcon />
              </span>
              <p className="mt-4 text-sm text-zinc-300">
                {query ? 'No notes match your search.' : 'Your notes will live here.'}
              </p>
              <p className="mt-1 max-w-xs text-xs leading-5 text-zinc-600">
                {query ? 'Try another search term.' : 'Create your first note and give your ideas a place to land.'}
              </p>
              {!query && (
                <button
                  type="button"
                  onClick={handleCreateNote}
                  disabled={isBusy}
                  className="mt-5 rounded-lg bg-lime-200 px-4 py-2.5 text-xs font-medium text-[#1b1d17] transition hover:bg-lime-100 disabled:opacity-50"
                >
                  Create your first note
                </button>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default NotesWorkspace
