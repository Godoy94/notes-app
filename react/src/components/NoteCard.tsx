import type { Note } from '../lib/models'
import { excerpt, formatUpdatedAt } from '../lib/notes'

interface Props {
  note: Note
  onEdit: () => void
  onTogglePin: () => void
  onDelete: () => void
  onTagClick: (tag: string) => void
}

export function NoteCard({ note, onEdit, onTogglePin, onDelete, onTagClick }: Props) {
  const title = note.title || 'Sem título'

  return (
    <article
      aria-label={title}
      className={`flex h-full flex-col rounded-2xl border bg-white p-4 shadow-sm transition hover:shadow-md ${
        note.pinned ? 'border-amber-300 ring-1 ring-amber-200' : 'border-stone-200'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className={`font-semibold ${note.title ? 'text-stone-900' : 'italic text-stone-400'}`}>{title}</h3>
        <button
          type="button"
          onClick={onTogglePin}
          aria-pressed={note.pinned}
          aria-label={note.pinned ? `Desafixar ${title}` : `Fixar ${title}`}
          title={note.pinned ? 'Desafixar' : 'Fixar no topo'}
          className={`shrink-0 rounded-lg p-1.5 text-lg leading-none transition hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-amber-500 ${
            note.pinned ? '' : 'opacity-40 grayscale hover:opacity-100'
          }`}
        >
          📌
        </button>
      </div>

      {note.content && <p className="mt-2 flex-1 text-sm text-stone-600">{excerpt(note.content)}</p>}

      {note.tags.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Etiquetas da nota">
          {note.tags.map((tag) => (
            <li key={tag}>
              <button
                type="button"
                onClick={() => onTagClick(tag)}
                className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-amber-500"
              >
                #{tag}
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3">
        <span className="text-xs text-stone-400">Editada em {formatUpdatedAt(note.updatedAt)}</span>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Editar ${title}`}
            className="rounded-lg px-2 py-1 text-sm text-stone-600 transition hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-amber-500"
          >
            Editar
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Excluir ${title}`}
            className="rounded-lg px-2 py-1 text-sm text-rose-600 transition hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-rose-500"
          >
            Excluir
          </button>
        </div>
      </div>
    </article>
  )
}
