import type { Note } from './models';

export const STORAGE_KEY = 'notas:lista';

function isNote(value: unknown): value is Note {
  if (typeof value !== 'object' || value === null) return false;
  const n = value as Record<string, unknown>;
  return (
    typeof n['id'] === 'string' &&
    typeof n['title'] === 'string' &&
    typeof n['content'] === 'string' &&
    Array.isArray(n['tags']) &&
    n['tags'].every((t) => typeof t === 'string') &&
    typeof n['pinned'] === 'boolean' &&
    typeof n['createdAt'] === 'string' &&
    typeof n['updatedAt'] === 'string'
  );
}

export function loadNotes(storage: Storage = localStorage): Note[] {
  try {
    const data: unknown = JSON.parse(storage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(data) ? data.filter(isNote) : [];
  } catch {
    return [];
  }
}

export function saveNotes(notes: Note[], storage: Storage = localStorage): void {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // Sem localStorage as notas ficam só na memória.
  }
}

export function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
