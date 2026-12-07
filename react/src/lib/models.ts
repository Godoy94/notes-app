export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  pinned: boolean;
  /** Datas em ISO. */
  createdAt: string;
  updatedAt: string;
}

export interface NoteDraft {
  title: string;
  content: string;
  /** Etiquetas como o usuário digitou, separadas por vírgula. */
  tags: string;
}

export type NoteErrors = Partial<Record<'title' | 'content' | 'tags', string>>;

export interface NoteFilters {
  query: string;
  /** Etiqueta selecionada ou null para todas. */
  tag: string | null;
}
