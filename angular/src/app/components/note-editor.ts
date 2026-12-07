import { Component, ElementRef, afterNextRender, computed, input, linkedSignal, output, signal, viewChild } from '@angular/core';
import { renderMarkdown } from '../core/markdown';
import { Note, NoteDraft, NoteErrors } from '../core/models';
import { draftFromNote, EMPTY_DRAFT, validateNote } from '../core/notes';
import { NoteData } from '../notes-store';

@Component({
  selector: 'app-note-editor',
  host: { class: 'block', '(keydown.escape)': 'cancelled.emit()' },
  templateUrl: './note-editor.html',
})
export class NoteEditor {
  readonly note = input<Note | null>(null);
  readonly saved = output<NoteData>();
  readonly cancelled = output<void>();

  protected readonly draft = linkedSignal<NoteDraft>(() => {
    const note = this.note();
    return note ? draftFromNote(note) : EMPTY_DRAFT;
  });
  protected readonly errors = signal<NoteErrors>({});
  protected readonly preview = signal(false);
  protected readonly previewHtml = computed(
    () => renderMarkdown(this.draft().content) || '<p class="text-stone-400">Nada para mostrar ainda.</p>',
  );
  protected readonly fieldClass =
    'mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-stone-900 outline-none transition focus:border-amber-500 focus:ring-4 focus:ring-amber-100 aria-[invalid=true]:border-rose-400';

  private readonly titleInput = viewChild.required<ElementRef<HTMLInputElement>>('titleInput');

  constructor() {
    afterNextRender(() => this.titleInput().nativeElement.focus());
  }

  protected change(field: keyof NoteDraft, event: Event): void {
    const value = (event.target as HTMLInputElement | HTMLTextAreaElement).value;
    this.draft.update((d) => ({ ...d, [field]: value }));
    this.errors.set({});
  }

  protected submit(event: Event): void {
    event.preventDefault();
    const draft = this.draft();
    const result = validateNote(draft);
    this.errors.set(result.errors);
    if (Object.keys(result.errors).length > 0) return;
    this.saved.emit({ title: draft.title.trim(), content: draft.content.trim(), tags: result.tags });
  }
}
