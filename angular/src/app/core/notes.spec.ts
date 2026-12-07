import type { Note } from './models';
import {
  excerpt,
  filterNotes,
  formatUpdatedAt,
  normalizeText,
  parseTags,
  sortNotes,
  tagCounts,
  validateNote,
} from './notes';

const note = (partial: Partial<Note> & Pick<Note, 'id'>): Note => ({
  title: '',
  content: '',
  tags: [],
  pinned: false,
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-01T10:00:00.000Z',
  ...partial,
});

const notes: Note[] = [
  note({ id: '1', title: 'Reunião de equipe', content: 'Falar sobre o deploy', tags: ['trabalho'], updatedAt: '2026-12-03T10:00:00.000Z' }),
  note({ id: '2', title: 'Lista de compras', content: 'Café, pão e leite', tags: ['casa'], updatedAt: '2026-12-05T10:00:00.000Z' }),
  note({ id: '3', title: 'Ideias de app', content: 'Um app de hábitos', tags: ['ideias', 'trabalho'], pinned: true, updatedAt: '2026-12-01T10:00:00.000Z' }),
];

describe('parseTags', () => {
  it('separa por vírgula, tira o # e remove repetidas', () => {
    expect(parseTags('Trabalho, #ideias, trabalho ,  ')).toEqual(['trabalho', 'ideias']);
  });

  it('troca espaços por hífen e limita o tamanho', () => {
    expect(parseTags('lista de compras')).toEqual(['lista-de-compras']);
    expect(parseTags('a'.repeat(30))[0]).toHaveLength(20);
  });

  it('retorna lista vazia para texto vazio', () => {
    expect(parseTags('')).toEqual([]);
  });
});

describe('validateNote', () => {
  it('exige título ou conteúdo', () => {
    expect(validateNote({ title: ' ', content: ' ', tags: '' }).errors.content).toBe(
      'Escreva um título ou algum conteúdo.',
    );
    expect(validateNote({ title: 'Só título', content: '', tags: '' }).errors).toEqual({});
    expect(validateNote({ title: '', content: 'Só texto', tags: '' }).errors).toEqual({});
  });

  it('limita título e quantidade de etiquetas', () => {
    expect(validateNote({ title: 'x'.repeat(81), content: '', tags: '' }).errors.title).toBeDefined();
    expect(validateNote({ title: 'Ok', content: '', tags: 'a,b,c,d,e,f' }).errors.tags).toBe(
      'Use no máximo 5 etiquetas.',
    );
  });

  it('devolve as etiquetas já tratadas', () => {
    expect(validateNote({ title: 'Ok', content: '', tags: '#Estudo, js' }).tags).toEqual(['estudo', 'js']);
  });
});

describe('busca e filtros', () => {
  it('normaliza acentos e maiúsculas', () => {
    expect(normalizeText('Reunião ÀS 10')).toBe('reuniao as 10');
  });

  it('ordena com as fixadas primeiro e depois pela edição mais recente', () => {
    expect(sortNotes(notes).map((n) => n.id)).toEqual(['3', '2', '1']);
  });

  it('busca no título, no conteúdo e nas etiquetas ignorando acentos', () => {
    expect(filterNotes(notes, { query: 'reuniao', tag: null }).map((n) => n.id)).toEqual(['1']);
    expect(filterNotes(notes, { query: 'CAFÉ', tag: null }).map((n) => n.id)).toEqual(['2']);
    expect(filterNotes(notes, { query: 'casa', tag: null }).map((n) => n.id)).toEqual(['2']);
  });

  it('exige todas as palavras da busca', () => {
    expect(filterNotes(notes, { query: 'app hábitos', tag: null }).map((n) => n.id)).toEqual(['3']);
    expect(filterNotes(notes, { query: 'app compras', tag: null })).toEqual([]);
  });

  it('filtra por etiqueta e combina com a busca', () => {
    expect(filterNotes(notes, { query: '', tag: 'trabalho' }).map((n) => n.id)).toEqual(['3', '1']);
    expect(filterNotes(notes, { query: 'deploy', tag: 'trabalho' }).map((n) => n.id)).toEqual(['1']);
  });

  it('conta as etiquetas em ordem alfabética', () => {
    expect(tagCounts(notes)).toEqual([
      { tag: 'casa', count: 1 },
      { tag: 'ideias', count: 1 },
      { tag: 'trabalho', count: 2 },
    ]);
  });
});

describe('textos do card', () => {
  it('gera um resumo sem markdown e corta textos longos', () => {
    expect(excerpt('# Título\n- **item** um\n- `código`')).toBe('Título item um código');
    expect(excerpt('palavra '.repeat(40), 20)).toBe('palavra palavra pala…');
  });

  it('formata a data de edição', () => {
    const iso = new Date(2026, 11, 7, 9, 5).toISOString();
    expect(formatUpdatedAt(iso)).toBe('07/12/2026 às 09:05');
  });
});
