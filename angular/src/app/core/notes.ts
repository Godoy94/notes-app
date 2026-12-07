import type { Note, NoteDraft, NoteErrors, NoteFilters } from './models';

export const MAX_TAGS = 5;
export const MAX_TITLE = 80;

/** Remove acentos e deixa minúsculo, para a busca achar "reuniao" em "Reunião". */
export function normalizeText(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/** "Trabalho, #ideias, trabalho" -> ["trabalho", "ideias"] */
export function parseTags(input: string): string[] {
  const tags = input
    .split(',')
    .map((tag) => tag.trim().replace(/^#+/, '').replace(/\s+/g, '-').toLowerCase().slice(0, 20))
    .filter(Boolean);
  return [...new Set(tags)];
}

export function validateNote(draft: NoteDraft): { errors: NoteErrors; tags: string[] } {
  const errors: NoteErrors = {};
  const tags = parseTags(draft.tags);
  if (!draft.title.trim() && !draft.content.trim()) {
    errors.content = 'Escreva um título ou algum conteúdo.';
  }
  if (draft.title.trim().length > MAX_TITLE) {
    errors.title = `Use no máximo ${MAX_TITLE} caracteres no título.`;
  }
  if (tags.length > MAX_TAGS) {
    errors.tags = `Use no máximo ${MAX_TAGS} etiquetas.`;
  }
  return { errors, tags };
}

export function draftFromNote(note: Note): NoteDraft {
  return { title: note.title, content: note.content, tags: note.tags.join(', ') };
}

export const EMPTY_DRAFT: NoteDraft = { title: '', content: '', tags: '' };

/** Fixadas primeiro; dentro de cada grupo, a editada mais recentemente vem antes. */
export function sortNotes(notes: Note[]): Note[] {
  return [...notes].sort(
    (a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt.localeCompare(a.updatedAt),
  );
}

export function filterNotes(notes: Note[], filters: NoteFilters): Note[] {
  const terms = normalizeText(filters.query).split(/\s+/).filter(Boolean);
  return sortNotes(
    notes.filter((note) => {
      if (filters.tag && !note.tags.includes(filters.tag)) return false;
      const haystack = normalizeText(`${note.title} ${note.content} ${note.tags.join(' ')}`);
      return terms.every((term) => haystack.includes(term));
    }),
  );
}

export function tagCounts(notes: Note[]): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const note of notes) {
    for (const tag of note.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => a.tag.localeCompare(b.tag, 'pt-BR'));
}

/** Texto curto para o card, sem os símbolos de markdown. */
export function excerpt(content: string, size = 140): string {
  const plain = content
    .replace(/^#{1,3}\s+/gm, '')
    .replace(/^[-*]\s+/gm, '')
    .replace(/[*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return plain.length > size ? `${plain.slice(0, size).trimEnd()}…` : plain;
}

export function formatUpdatedAt(iso: string): string {
  const date = new Date(iso);
  const day = date.toLocaleDateString('pt-BR');
  const time = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return `${day} às ${time}`;
}
