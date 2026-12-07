import { useEffect, useState } from 'react'
import type { Note } from '../lib/models'
import { createId, loadNotes, saveNotes } from '../lib/storage'

export type NoteData = Pick<Note, 'title' | 'content' | 'tags'>

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>(() => loadNotes())

  useEffect(() => {
    saveNotes(notes)
  }, [notes])

  function add(data: NoteData): Note {
    const now = new Date().toISOString()
    const note: Note = { ...data, id: createId(), pinned: false, createdAt: now, updatedAt: now }
    setNotes((list) => [...list, note])
    return note
  }

  function update(id: string, data: NoteData) {
    const now = new Date().toISOString()
    setNotes((list) => list.map((n) => (n.id === id ? { ...n, ...data, updatedAt: now } : n)))
  }

  function togglePin(id: string) {
    setNotes((list) => list.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)))
  }

  function remove(id: string) {
    setNotes((list) => list.filter((n) => n.id !== id))
  }

  function restore(note: Note) {
    setNotes((list) => (list.some((n) => n.id === note.id) ? list : [...list, note]))
  }

  return { notes, add, update, togglePin, remove, restore }
}
