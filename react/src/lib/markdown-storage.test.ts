import { renderMarkdown } from './markdown';
import { loadNotes, saveNotes, STORAGE_KEY } from './storage';

describe('renderMarkdown', () => {
  it('converte títulos, listas e parágrafos', () => {
    expect(renderMarkdown('# Compras\n- pão\n- leite\n\nPassar no mercado')).toBe(
      '<h3>Compras</h3><ul><li>pão</li><li>leite</li></ul><p>Passar no mercado</p>',
    );
  });

  it('aplica negrito, itálico e código', () => {
    expect(renderMarkdown('**forte** e *leve* com `npm test`')).toBe(
      '<p><strong>forte</strong> e <em>leve</em> com <code>npm test</code></p>',
    );
  });

  it('mantém quebras de linha dentro do parágrafo', () => {
    expect(renderMarkdown('linha 1\nlinha 2')).toBe('<p>linha 1<br>linha 2</p>');
  });

  it('escapa HTML para não permitir injeção de código', () => {
    const html = renderMarkdown('<img src=x onerror="alert(1)"> & <script>');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('<script');
    expect(html).toContain('&lt;img src=x onerror=&quot;alert(1)&quot;&gt; &amp; &lt;script&gt;');
  });

  it('retorna vazio para texto vazio', () => {
    expect(renderMarkdown('')).toBe('');
  });
});

describe('armazenamento', () => {
  beforeEach(() => localStorage.clear());

  it('salva e carrega as notas', () => {
    const notes = [
      { id: '1', title: 'A', content: '', tags: ['x'], pinned: true, createdAt: 'c', updatedAt: 'u' },
    ];
    saveNotes(notes);
    expect(loadNotes()).toEqual(notes);
  });

  it('ignora JSON quebrado e itens inválidos', () => {
    localStorage.setItem(STORAGE_KEY, '[');
    expect(loadNotes()).toEqual([]);
    localStorage.setItem(STORAGE_KEY, JSON.stringify([{ id: '1', tags: 'x' }]));
    expect(loadNotes()).toEqual([]);
  });
});
