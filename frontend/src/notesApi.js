import { requestProtected } from './authApi.js'

export async function getNotes() {
  const response = await requestProtected('/notes', { method: 'GET' })
  if (!Array.isArray(response.data)) {
    throw new Error('The notes endpoint returned an unexpected response.')
  }
  return response.data
}

export async function createNote({ title, content }) {
  const response = await requestProtected('/notes', {
    method: 'POST',
    payload: { title, content },
  })
  return response.data
}

export async function updateNote(noteId, changes) {
  const response = await requestProtected(`/notes/${noteId}`, {
    method: 'PATCH',
    payload: changes,
  })
  return response.data
}

export function deleteNote(noteId) {
  return requestProtected(`/notes/${noteId}`, { method: 'DELETE' })
}
