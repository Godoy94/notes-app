import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';
import { Note } from './core/models';
import { STORAGE_KEY } from './core/storage';

const normalize = (text: string | null | undefined) => (text ?? '').replace(/\s+/g, ' ').trim();

const note = (partial: Partial<Note> & Pick<Note, 'id' | 'title'>): Note => ({
  content: '',
  tags: [],
  pinned: false,
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-01T10:00:00.000Z',
  ...partial,
});

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let el: HTMLElement;

  const $ = <T extends HTMLElement = HTMLElement>(selector: string) => el.querySelector<T>(selector);
  const cardTitles = () => Array.from(el.querySelectorAll('article')).map((a) => a.getAttribute('aria-label'));
  const card = (title: string) => el.querySelector<HTMLElement>(`article[aria-label="${title}"]`)!;

  function button(label: string, root: ParentNode = el): HTMLButtonElement {
    const found = Array.from(root.querySelectorAll('button')).find(
      (b) => b.getAttribute('aria-label') === label || normalize(b.textContent) === label,
    );
    if (!found) throw new Error(`Botão "${label}" não encontrado`);
    return found;
  }

  async function click(label: string, root: ParentNode = el) {
    button(label, root).click();
    await fixture.whenStable();
  }

  async function type(selector: string, value: string) {
    const field = $<HTMLInputElement | HTMLTextAreaElement>(selector)!;
    field.value = value;
    field.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function createNote(data: { title?: string; content?: string; tags?: string }) {
    await click('+ Nova nota');
    if (data.title) await type('#note-title', data.title);
    if (data.content) await type('#note-content', data.content);
    if (data.tags) await type('#note-tags', data.tags);
    await click('Salvar nota');
  }

  async function render(seed?: Note[]) {
    if (seed) localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
    fixture = TestBed.createComponent(App);
    el = fixture.nativeElement;
    document.body.appendChild(el);
    await fixture.whenStable();
  }

  beforeEach(() => localStorage.clear());
  afterEach(() => el?.remove());

  it('mostra o estado vazio', async () => {
    await render();
    expect(normalize($('[data-testid=empty]')?.textContent)).toContain('Nenhuma nota ainda');
  });

  it('cria uma nota com etiquetas e salva no localStorage', async () => {
    await render();
    await createNote({ title: 'Estudar Angular', content: 'Ver signals', tags: 'Estudo, #front' });

    const created = card('Estudar Angular');
    expect(created.textContent).toContain('Ver signals');
    expect(button('#estudo', created)).toBeTruthy();
    expect($('[role=status]')?.textContent).toContain('Nota criada.');
    expect($('#editor-titulo')).toBeNull();

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(saved[0]).toMatchObject({ title: 'Estudar Angular', tags: ['estudo', 'front'], pinned: false });
  });

  it('foca o título ao abrir o editor e fecha com Esc', async () => {
    await render();
    await click('+ Nova nota');
    expect(document.activeElement?.id).toBe('note-title');
    $('#note-title')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect($('#note-title')).toBeNull();
  });

  it('não salva nota vazia nem com etiquetas demais', async () => {
    await render();
    await click('+ Nova nota');
    await click('Salvar nota');
    expect(el.textContent).toContain('Escreva um título ou algum conteúdo.');

    await type('#note-title', 'Muitas');
    await type('#note-tags', 'a, b, c, d, e, f');
    await click('Salvar nota');
    expect(el.textContent).toContain('Use no máximo 5 etiquetas.');
    expect($('#note-tags')?.getAttribute('aria-invalid')).toBe('true');
    expect($('[data-testid=empty]')).toBeTruthy();
  });

  it('mostra a pré-visualização do markdown', async () => {
    await render();
    await click('+ Nova nota');
    await type('#note-content', '# Compras\n- **pão**\n- leite');
    await click('Visualizar');

    const preview = $('[data-testid=preview]')!;
    expect(preview.querySelector('h3')?.textContent).toBe('Compras');
    expect(preview.querySelectorAll('li')).toHaveLength(2);
    expect(preview.querySelector('strong')?.textContent).toBe('pão');

    await click('Escrever');
    expect($<HTMLTextAreaElement>('#note-content')!.value).toBe('# Compras\n- **pão**\n- leite');
  });

  it('edita uma nota existente', async () => {
    await render([note({ id: '1', title: 'Rascunho', content: 'texto antigo', tags: ['ideias'] })]);
    await click('Editar Rascunho');
    expect($<HTMLInputElement>('#note-tags')!.value).toBe('ideias');
    await type('#note-title', 'Versão final');
    await click('Salvar nota');

    expect(cardTitles()).toEqual(['Versão final']);
    expect($('[role=status]')?.textContent).toContain('Nota atualizada.');
  });

  it('fixa notas no topo e desafixa', async () => {
    await render([
      note({ id: '1', title: 'Antiga', updatedAt: '2026-12-01T10:00:00.000Z' }),
      note({ id: '2', title: 'Recente', updatedAt: '2026-12-05T10:00:00.000Z' }),
    ]);
    expect(cardTitles()).toEqual(['Recente', 'Antiga']);

    await click('Fixar Antiga');
    expect(cardTitles()).toEqual(['Antiga', 'Recente']);
    expect($('#fixadas')).toBeTruthy();
    expect(button('Desafixar Antiga').getAttribute('aria-pressed')).toBe('true');

    await click('Desafixar Antiga');
    expect(cardTitles()).toEqual(['Recente', 'Antiga']);
    expect($('#fixadas')).toBeNull();
  });

  it('exclui e permite desfazer', async () => {
    await render([note({ id: '1', title: 'Importante' })]);
    await click('Excluir Importante');
    expect(cardTitles()).toEqual([]);
    expect(normalize($('[role=alert]')?.textContent)).toContain('Nota "Importante" excluída.');
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual([]);

    await click('Desfazer');
    expect(cardTitles()).toEqual(['Importante']);
    expect($('[role=alert]')).toBeNull();
  });

  it('busca por texto ignorando acentos', async () => {
    await render([
      note({ id: '1', title: 'Reunião', content: 'pauta do sprint' }),
      note({ id: '2', title: 'Mercado', content: 'café e pão' }),
    ]);
    await type('#search', 'cafe');
    expect(cardTitles()).toEqual(['Mercado']);

    await type('#search', 'xyz');
    expect($('[data-testid=no-results]')).toBeTruthy();
  });

  it('filtra por etiqueta pela lateral e pelo card', async () => {
    await render([
      note({ id: '1', title: 'Deploy', tags: ['trabalho'] }),
      note({ id: '2', title: 'Viagem', tags: ['pessoal'] }),
      note({ id: '3', title: 'Planejamento', tags: ['trabalho', 'pessoal'] }),
    ]);
    const sidebar = $('nav[aria-label="Filtrar por etiqueta"]')!;

    await click('#trabalho (2)', sidebar);
    expect(cardTitles().sort()).toEqual(['Deploy', 'Planejamento']);

    await click('Todas', sidebar);
    expect(cardTitles()).toHaveLength(3);

    await click('#pessoal', card('Viagem'));
    expect(cardTitles().sort()).toEqual(['Planejamento', 'Viagem']);
    expect(button('#pessoal (2)', sidebar).getAttribute('aria-pressed')).toBe('true');
  });
});
