import { useMemo, useState } from 'react'
import { NoteCard } from './components/NoteCard'
import { NoteEditor } from './components/NoteEditor'
import { useNotes, type NoteData } from './hooks/useNotes'
import type { Note } from './lib/models'
import { filterNotes, tagCounts } from './lib/notes'

type Editor = { mode: 'closed' } | { mode: 'new' } | { mode: 'edit'; note: Note }

export default function App() {
  const { notes, add, update, togglePin, remove, restore } = useNotes()
  const [query, setQuery] = useState('')
  const [tag, setTag] = useState<string | null>(null)
  const [editor, setEditor] = useState<Editor>({ mode: 'closed' })
  const [deleted, setDeleted] = useState<Note | null>(null)
  const [message, setMessage] = useState('')

  const visible = useMemo(() => filterNotes(notes, { query, tag }), [notes, query, tag])
  const tags = useMemo(() => tagCounts(notes), [notes])
  const pinned = visible.filter((n) => n.pinned)
  const others = visible.filter((n) => !n.pinned)

  function save(data: NoteData) {
    if (editor.mode === 'edit') {
      update(editor.note.id, data)
      setMessage('Nota atualizada.')
    } else {
      add(data)
      setMessage('Nota criada.')
    }
    setEditor({ mode: 'closed' })
  }

  function handleDelete(note: Note) {
    remove(note.id)
    setDeleted(note)
    if (editor.mode === 'edit' && editor.note.id === note.id) setEditor({ mode: 'closed' })
  }

  function undo() {
    if (!deleted) return
    restore(deleted)
    setDeleted(null)
    setMessage('Nota restaurada.')
  }

  const renderGrid = (list: Note[]) => (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {list.map((note) => (
        <li key={note.id}>
          <NoteCard
            note={note}
            onEdit={() => setEditor({ mode: 'edit', note })}
            onTogglePin={() => togglePin(note.id)}
            onDelete={() => handleDelete(note)}
            onTagClick={setTag}
          />
        </li>
      ))}
    </ul>
  )

  return (
    <div className="min-h-screen bg-stone-100">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-stone-900">
              <span aria-hidden="true">🗒️ </span>Minhas Notas
            </h1>
            <p className="text-sm text-stone-500">
              {notes.length === 0 ? 'Nenhuma nota ainda' : `${notes.length} ${notes.length === 1 ? 'nota' : 'notas'}`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEditor({ mode: 'new' })}
            className="rounded-xl bg-stone-900 px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-stone-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
          >
            + Nova nota
          </button>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 md:grid-cols-[240px_1fr]">
        <aside className="space-y-5" aria-label="Busca e etiquetas">
          <div>
            <label htmlFor="search" className="text-sm font-semibold text-stone-700">
              Buscar notas
            </label>
            <input
              id="search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Título, texto ou etiqueta"
              className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 outline-none transition focus:border-amber-500 focus:ring-4 focus:ring-amber-100"
            />
          </div>
          <nav aria-label="Filtrar por etiqueta">
            <h2 className="text-sm font-semibold text-stone-700">Etiquetas</h2>
            <ul className="mt-2 flex flex-wrap gap-2 md:flex-col md:items-stretch">
              <li>
                <button
                  type="button"
                  aria-pressed={tag === null}
                  onClick={() => setTag(null)}
                  className="w-full rounded-lg px-3 py-1.5 text-left text-sm text-stone-600 transition hover:bg-white aria-pressed:bg-amber-100 aria-pressed:font-semibold aria-pressed:text-amber-900 focus-visible:outline-2 focus-visible:outline-amber-500"
                >
                  Todas
                </button>
              </li>
              {tags.map((t) => (
                <li key={t.tag}>
                  <button
                    type="button"
                    aria-pressed={tag === t.tag}
                    aria-label={`#${t.tag} (${t.count})`}
                    onClick={() => setTag(tag === t.tag ? null : t.tag)}
                    className="flex w-full justify-between gap-3 rounded-lg px-3 py-1.5 text-left text-sm text-stone-600 transition hover:bg-white aria-pressed:bg-amber-100 aria-pressed:font-semibold aria-pressed:text-amber-900 focus-visible:outline-2 focus-visible:outline-amber-500"
                  >
                    <span>#{t.tag}</span>
                    <span className="text-stone-400">{t.count}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <main className="space-y-6">
          <p role="status" aria-live="polite" className="sr-only">
            {message}
          </p>

          {deleted && (
            <div className="flex items-center justify-between gap-3 rounded-xl bg-stone-900 px-4 py-3 text-sm text-white" role="alert">
              <span>Nota "{deleted.title || 'Sem título'}" excluída.</span>
              <div className="flex gap-2">
                <button type="button" onClick={undo} className="font-semibold text-amber-300 hover:underline focus-visible:outline-2 focus-visible:outline-amber-300">
                  Desfazer
                </button>
                <button type="button" aria-label="Fechar aviso" onClick={() => setDeleted(null)} className="px-1 text-stone-400 hover:text-white">
                  ✕
                </button>
              </div>
            </div>
          )}

          {editor.mode !== 'closed' && (
            <NoteEditor
              key={editor.mode === 'edit' ? editor.note.id : 'nova'}
              note={editor.mode === 'edit' ? editor.note : null}
              onSave={save}
              onCancel={() => setEditor({ mode: 'closed' })}
            />
          )}

          {notes.length === 0 ? (
            <div className="rounded-3xl border-2 border-dashed border-stone-300 p-10 text-center text-stone-500" data-testid="empty">
              Nenhuma nota ainda. Clique em <strong>Nova nota</strong> para começar.
            </div>
          ) : visible.length === 0 ? (
            <div className="rounded-3xl border-2 border-dashed border-stone-300 p-10 text-center text-stone-500" data-testid="no-results">
              Nada encontrado para essa busca.
            </div>
          ) : (
            <>
              {pinned.length > 0 && (
                <section aria-labelledby="fixadas">
                  <h2 id="fixadas" className="mb-3 text-xs font-bold uppercase tracking-wider text-stone-500">
                    Fixadas
                  </h2>
                  {renderGrid(pinned)}
                </section>
              )}
              {others.length > 0 && (
                <section aria-labelledby="outras">
                  <h2 id="outras" className="mb-3 text-xs font-bold uppercase tracking-wider text-stone-500">
                    {pinned.length > 0 ? 'Outras' : 'Notas'}
                  </h2>
                  {renderGrid(others)}
                </section>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  )
}
