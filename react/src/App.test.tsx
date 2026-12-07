import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import type { Note } from './lib/models'
import { STORAGE_KEY } from './lib/storage'

type User = ReturnType<typeof userEvent.setup>

const note = (partial: Partial<Note> & Pick<Note, 'id' | 'title'>): Note => ({
  content: '',
  tags: [],
  pinned: false,
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-01T10:00:00.000Z',
  ...partial,
})

function seed(notes: Note[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes))
}

const cardTitles = () => screen.queryAllByRole('article').map((a) => a.getAttribute('aria-label'))

async function createNote(user: User, data: { title?: string; content?: string; tags?: string }) {
  await user.click(screen.getByRole('button', { name: '+ Nova nota' }))
  if (data.title) await user.type(screen.getByLabelText('Título'), data.title)
  if (data.content) await user.type(screen.getByLabelText('Conteúdo'), data.content)
  if (data.tags) await user.type(screen.getByLabelText('Etiquetas'), data.tags)
  await user.click(screen.getByRole('button', { name: 'Salvar nota' }))
}

describe('App', () => {
  it('mostra o estado vazio', () => {
    render(<App />)
    expect(screen.getByTestId('empty')).toHaveTextContent('Nenhuma nota ainda')
  })

  it('cria uma nota com etiquetas e salva no localStorage', async () => {
    const user = userEvent.setup()
    render(<App />)
    await createNote(user, { title: 'Estudar Angular', content: 'Ver signals', tags: 'Estudo, #front' })

    const card = screen.getByRole('article', { name: 'Estudar Angular' })
    expect(card).toHaveTextContent('Ver signals')
    expect(within(card).getByRole('button', { name: '#estudo' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Nota criada.')
    expect(screen.queryByRole('heading', { name: 'Nova nota' })).not.toBeInTheDocument()

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!)
    expect(saved[0]).toMatchObject({ title: 'Estudar Angular', tags: ['estudo', 'front'], pinned: false })
  })

  it('foca o título ao abrir o editor e fecha com Esc', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: '+ Nova nota' }))
    expect(screen.getByLabelText('Título')).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.queryByLabelText('Título')).not.toBeInTheDocument()
  })

  it('não salva nota vazia nem com etiquetas demais', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: '+ Nova nota' }))
    await user.click(screen.getByRole('button', { name: 'Salvar nota' }))
    expect(screen.getByText('Escreva um título ou algum conteúdo.')).toBeInTheDocument()

    await user.type(screen.getByLabelText('Título'), 'Muitas')
    await user.type(screen.getByLabelText('Etiquetas'), 'a, b, c, d, e, f')
    await user.click(screen.getByRole('button', { name: 'Salvar nota' }))
    expect(screen.getByText('Use no máximo 5 etiquetas.')).toBeInTheDocument()
    expect(screen.getByLabelText('Etiquetas')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByTestId('empty')).toBeInTheDocument()
  })

  it('mostra a pré-visualização do markdown', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: '+ Nova nota' }))
    await user.type(screen.getByLabelText('Conteúdo'), '# Compras{Enter}- **pão**{Enter}- leite')
    await user.click(screen.getByRole('button', { name: 'Visualizar' }))

    const preview = screen.getByTestId('preview')
    expect(within(preview).getByRole('heading', { name: 'Compras' })).toBeInTheDocument()
    expect(within(preview).getAllByRole('listitem')).toHaveLength(2)
    expect(preview.querySelector('strong')).toHaveTextContent('pão')

    await user.click(screen.getByRole('button', { name: 'Escrever' }))
    expect(screen.getByLabelText('Conteúdo')).toHaveValue('# Compras\n- **pão**\n- leite')
  })

  it('edita uma nota existente', async () => {
    seed([note({ id: '1', title: 'Rascunho', content: 'texto antigo', tags: ['ideias'] })])
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Editar Rascunho' }))
    expect(screen.getByLabelText('Etiquetas')).toHaveValue('ideias')
    await user.clear(screen.getByLabelText('Título'))
    await user.type(screen.getByLabelText('Título'), 'Versão final')
    await user.click(screen.getByRole('button', { name: 'Salvar nota' }))

    expect(cardTitles()).toEqual(['Versão final'])
    expect(screen.getByRole('status')).toHaveTextContent('Nota atualizada.')
  })

  it('fixa notas no topo e desafixa', async () => {
    seed([
      note({ id: '1', title: 'Antiga', updatedAt: '2026-12-01T10:00:00.000Z' }),
      note({ id: '2', title: 'Recente', updatedAt: '2026-12-05T10:00:00.000Z' }),
    ])
    const user = userEvent.setup()
    render(<App />)
    expect(cardTitles()).toEqual(['Recente', 'Antiga'])

    await user.click(screen.getByRole('button', { name: 'Fixar Antiga' }))
    expect(cardTitles()).toEqual(['Antiga', 'Recente'])
    expect(screen.getByRole('heading', { name: 'Fixadas' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Desafixar Antiga' })).toHaveAttribute('aria-pressed', 'true')

    await user.click(screen.getByRole('button', { name: 'Desafixar Antiga' }))
    expect(cardTitles()).toEqual(['Recente', 'Antiga'])
    expect(screen.queryByRole('heading', { name: 'Fixadas' })).not.toBeInTheDocument()
  })

  it('exclui e permite desfazer', async () => {
    seed([note({ id: '1', title: 'Importante' })])
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Excluir Importante' }))
    expect(cardTitles()).toEqual([])
    expect(screen.getByRole('alert')).toHaveTextContent('Nota "Importante" excluída.')
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual([])

    await user.click(screen.getByRole('button', { name: 'Desfazer' }))
    expect(cardTitles()).toEqual(['Importante'])
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('busca por texto ignorando acentos', async () => {
    seed([
      note({ id: '1', title: 'Reunião', content: 'pauta do sprint' }),
      note({ id: '2', title: 'Mercado', content: 'café e pão' }),
    ])
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText('Buscar notas'), 'cafe')
    expect(cardTitles()).toEqual(['Mercado'])

    await user.clear(screen.getByLabelText('Buscar notas'))
    await user.type(screen.getByLabelText('Buscar notas'), 'xyz')
    expect(screen.getByTestId('no-results')).toBeInTheDocument()
  })

  it('filtra por etiqueta pela lateral e pelo card', async () => {
    seed([
      note({ id: '1', title: 'Deploy', tags: ['trabalho'] }),
      note({ id: '2', title: 'Viagem', tags: ['pessoal'] }),
      note({ id: '3', title: 'Planejamento', tags: ['trabalho', 'pessoal'] }),
    ])
    const user = userEvent.setup()
    render(<App />)
    const sidebar = screen.getByRole('navigation', { name: 'Filtrar por etiqueta' })

    expect(within(sidebar).getByRole('button', { name: '#trabalho (2)' })).toBeInTheDocument()
    await user.click(within(sidebar).getByRole('button', { name: '#trabalho (2)' }))
    expect(cardTitles().sort()).toEqual(['Deploy', 'Planejamento'])

    await user.click(within(sidebar).getByRole('button', { name: 'Todas' }))
    expect(cardTitles()).toHaveLength(3)

    const viagem = screen.getByRole('article', { name: 'Viagem' })
    await user.click(within(viagem).getByRole('button', { name: '#pessoal' }))
    expect(cardTitles().sort()).toEqual(['Planejamento', 'Viagem'])
    expect(within(sidebar).getByRole('button', { name: '#pessoal (2)' })).toHaveAttribute('aria-pressed', 'true')
  })
})
