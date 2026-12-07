import { Injectable, signal } from '@angular/core';
import { Note } from './core/models';
import { createId, loadNotes, saveNotes } from './core/storage';

export type NoteData = Pick<Note, 'title' | 'content' | 'tags'>;

@Injectable({ providedIn: 'root' })
export class NotesStore {
  private readonly list = signal<Note[]>(loadNotes());
  readonly notes = this.list.asReadonly();

  add(data: NoteData): void {
    const now = new Date().toISOString();
    this.commit([...this.list(), { ...data, id: createId(), pinned: false, createdAt: now, updatedAt: now }]);
  }

  update(id: string, data: NoteData): void {
    const now = new Date().toISOString();
    this.commit(this.list().map((n) => (n.id === id ? { ...n, ...data, updatedAt: now } : n)));
  }

  togglePin(id: string): void {
    this.commit(this.list().map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)));
  }

  remove(id: string): void {
    this.commit(this.list().filter((n) => n.id !== id));
  }

  restore(note: Note): void {
    if (this.list().some((n) => n.id === note.id)) return;
    this.commit([...this.list(), note]);
  }

  private commit(next: Note[]): void {
    this.list.set(next);
    saveNotes(next);
  }
}
