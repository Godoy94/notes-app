import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { NoteCard } from './components/note-card';
import { NoteEditor } from './components/note-editor';
import { Note } from './core/models';
import { filterNotes, tagCounts } from './core/notes';
import { NoteData, NotesStore } from './notes-store';

type Editor = { mode: 'closed' } | { mode: 'new' } | { mode: 'edit'; note: Note };

@Component({
  selector: 'app-root',
  imports: [NgTemplateOutlet, NoteCard, NoteEditor],
  templateUrl: './app.html',
})
export class App {
  private readonly store = inject(NotesStore);

  protected readonly notes = this.store.notes;
  protected readonly query = signal('');
  protected readonly tag = signal<string | null>(null);
  protected readonly editor = signal<Editor>({ mode: 'closed' });
  protected readonly deleted = signal<Note | null>(null);
  protected readonly message = signal('');

  protected readonly visible = computed(() =>
    filterNotes(this.notes(), { query: this.query(), tag: this.tag() }),
  );
  protected readonly tags = computed(() => tagCounts(this.notes()));
  protected readonly pinned = computed(() => this.visible().filter((n) => n.pinned));
  protected readonly others = computed(() => this.visible().filter((n) => !n.pinned));
  protected readonly editingNote = computed(() => {
    const editor = this.editor();
    return editor.mode === 'edit' ? editor.note : null;
  });

  protected onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected toggleTag(tag: string): void {
    this.tag.set(this.tag() === tag ? null : tag);
  }

  protected save(data: NoteData): void {
    const editing = this.editingNote();
    if (editing) {
      this.store.update(editing.id, data);
      this.message.set('Nota atualizada.');
    } else {
      this.store.add(data);
      this.message.set('Nota criada.');
    }
    this.editor.set({ mode: 'closed' });
  }

  protected togglePin(note: Note): void {
    this.store.togglePin(note.id);
  }

  protected remove(note: Note): void {
    this.store.remove(note.id);
    this.deleted.set(note);
    if (this.editingNote()?.id === note.id) this.editor.set({ mode: 'closed' });
  }

  protected undo(): void {
    const note = this.deleted();
    if (!note) return;
    this.store.restore(note);
    this.deleted.set(null);
    this.message.set('Nota restaurada.');
  }
}
