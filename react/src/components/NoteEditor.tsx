import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { NoteData } from '../hooks/useNotes'
import { renderMarkdown } from '../lib/markdown'
import type { Note, NoteDraft, NoteErrors } from '../lib/models'
import { draftFromNote, EMPTY_DRAFT, validateNote } from '../lib/notes'

interface Props {
  note: Note | null
  onSave: (data: NoteData) => void
  onCancel: () => void
}

const fieldClass =
  'mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-stone-900 outline-none transition focus:border-amber-500 focus:ring-4 focus:ring-amber-100 aria-[invalid=true]:border-rose-400'

export function NoteEditor({ note, onSave, onCancel }: Props) {
  const [draft, setDraft] = useState<NoteDraft>(() => (note ? draftFromNote(note) : EMPTY_DRAFT))
  const [errors, setErrors] = useState<NoteErrors>({})
  const [preview, setPreview] = useState(false)
  const titleInput = useRef<HTMLInputElement>(null)

  useEffect(() => titleInput.current?.focus(), [])

  function change(field: keyof NoteDraft, value: string) {
    setDraft((d) => ({ ...d, [field]: value }))
    setErrors({})
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const result = validateNote(draft)
    setErrors(result.errors)
    if (Object.keys(result.errors).length > 0) return
    onSave({ title: draft.title.trim(), content: draft.content.trim(), tags: result.tags })
  }

  return (
    <section
      aria-labelledby="editor-titulo"
      className="rounded-3xl border border-amber-200 bg-amber-50/60 p-5 shadow-sm"
      onKeyDown={(e) => {
        if (e.key === 'Escape') onCancel()
      }}
    >
      <h2 id="editor-titulo" className="text-lg font-bold text-stone-900">
        {note ? 'Editar nota' : 'Nova nota'}
      </h2>
      <form noValidate onSubmit={submit} className="mt-4 space-y-4">
        <div>
          <label htmlFor="note-title" className="text-sm font-medium text-stone-700">
            Título
          </label>
          <input
            ref={titleInput}
            id="note-title"
            value={draft.title}
            onChange={(e) => change('title', e.target.value)}
            placeholder="Sobre o que é a nota?"
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={errors.title ? 'note-title-erro' : undefined}
            className={fieldClass}
          />
          {errors.title && (
            <p id="note-title-erro" className="mt-1 text-sm text-rose-600">
              {errors.title}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="note-content" className="text-sm font-medium text-stone-700">
              Conteúdo
            </label>
            <div className="flex rounded-lg bg-stone-200/70 p-0.5 text-xs font-medium">
              <button
                type="button"
                aria-pressed={!preview}
                onClick={() => setPreview(false)}
                className="rounded-md px-2.5 py-1 text-stone-600 aria-pressed:bg-white aria-pressed:text-stone-900 aria-pressed:shadow-sm focus-visible:outline-2 focus-visible:outline-amber-500"
              >
                Escrever
              </button>
              <button
                type="button"
                aria-pressed={preview}
                onClick={() => setPreview(true)}
                className="rounded-md px-2.5 py-1 text-stone-600 aria-pressed:bg-white aria-pressed:text-stone-900 aria-pressed:shadow-sm focus-visible:outline-2 focus-visible:outline-amber-500"
              >
                Visualizar
              </button>
            </div>
          </div>
          {preview ? (
            <div
              data-testid="preview"
              className="note-markdown mt-1 min-h-40 rounded-xl border border-stone-200 bg-white px-4 py-3"
              dangerouslySetInnerHTML={{
                __html: renderMarkdown(draft.content) || '<p class="text-stone-400">Nada para mostrar ainda.</p>',
              }}
            />
          ) : (
            <textarea
              id="note-content"
              value={draft.content}
              onChange={(e) => change('content', e.target.value)}
              rows={7}
              placeholder="Escreva aqui. Dá para usar # título, - lista, **negrito**, *itálico* e `código`."
              aria-invalid={errors.content ? true : undefined}
              aria-describedby={errors.content ? 'note-content-erro' : undefined}
              className={`${fieldClass} resize-y font-mono text-sm`}
            />
          )}
          {errors.content && (
            <p id="note-content-erro" className="mt-1 text-sm text-rose-600">
              {errors.content}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="note-tags" className="text-sm font-medium text-stone-700">
            Etiquetas
          </label>
          <input
            id="note-tags"
            value={draft.tags}
            onChange={(e) => change('tags', e.target.value)}
            placeholder="trabalho, ideias"
            aria-invalid={errors.tags ? true : undefined}
            aria-describedby={errors.tags ? 'note-tags-erro' : 'note-tags-dica'}
            className={fieldClass}
          />
          {errors.tags ? (
            <p id="note-tags-erro" className="mt-1 text-sm text-rose-600">
              {errors.tags}
            </p>
          ) : (
            <p id="note-tags-dica" className="mt-1 text-xs text-stone-500">
              Separe por vírgula. Até 5 etiquetas.
            </p>
          )}
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="rounded-xl bg-amber-500 px-5 py-2.5 font-semibold text-stone-950 shadow-sm transition hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
          >
            Salvar nota
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl px-5 py-2.5 font-medium text-stone-600 transition hover:bg-stone-200/60 focus-visible:outline-2 focus-visible:outline-stone-400"
          >
            Cancelar
          </button>
        </div>
      </form>
    </section>
  )
}
