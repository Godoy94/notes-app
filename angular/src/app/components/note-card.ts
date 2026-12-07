import { Component, computed, input, output } from '@angular/core';
import { Note } from '../core/models';
import { excerpt, formatUpdatedAt } from '../core/notes';

@Component({
  selector: 'app-note-card',
  host: { class: 'block h-full' },
  template: `
    <article
      [attr.aria-label]="title()"
      class="flex h-full flex-col rounded-2xl border bg-white p-4 shadow-sm transition hover:shadow-md"
      [class]="note().pinned ? 'border-amber-300 ring-1 ring-amber-200' : 'border-stone-200'"
    >
      <div class="flex items-start justify-between gap-2">
        <h3 class="font-semibold" [class]="note().title ? 'text-stone-900' : 'italic text-stone-400'">{{ title() }}</h3>
        <button
          type="button"
          (click)="togglePin.emit()"
          [attr.aria-pressed]="note().pinned"
          [attr.aria-label]="(note().pinned ? 'Desafixar ' : 'Fixar ') + title()"
          [title]="note().pinned ? 'Desafixar' : 'Fixar no topo'"
          class="shrink-0 rounded-lg p-1.5 text-lg leading-none transition hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-amber-500"
          [class]="note().pinned ? '' : 'opacity-40 grayscale hover:opacity-100'"
        >📌</button>
      </div>

      @if (note().content) {
        <p class="mt-2 flex-1 text-sm text-stone-600">{{ summary() }}</p>
      }

      @if (note().tags.length > 0) {
        <ul class="mt-3 flex flex-wrap gap-1.5" aria-label="Etiquetas da nota">
          @for (tag of note().tags; track tag) {
            <li>
              <button
                type="button"
                (click)="tagClick.emit(tag)"
                class="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-amber-500"
              >#{{ tag }}</button>
            </li>
          }
        </ul>
      }

      <div class="mt-4 flex items-center justify-between border-t border-stone-100 pt-3">
        <span class="text-xs text-stone-400">Editada em {{ updated() }}</span>
        <div class="flex gap-1">
          <button
            type="button"
            (click)="edit.emit()"
            [attr.aria-label]="'Editar ' + title()"
            class="rounded-lg px-2 py-1 text-sm text-stone-600 transition hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-amber-500"
          >Editar</button>
          <button
            type="button"
            (click)="remove.emit()"
            [attr.aria-label]="'Excluir ' + title()"
            class="rounded-lg px-2 py-1 text-sm text-rose-600 transition hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-rose-500"
          >Excluir</button>
        </div>
      </div>
    </article>
  `,
})
export class NoteCard {
  readonly note = input.required<Note>();
  readonly edit = output<void>();
  readonly togglePin = output<void>();
  readonly remove = output<void>();
  readonly tagClick = output<string>();

  protected readonly title = computed(() => this.note().title || 'Sem título');
  protected readonly summary = computed(() => excerpt(this.note().content));
  protected readonly updated = computed(() => formatUpdatedAt(this.note().updatedAt));
}
