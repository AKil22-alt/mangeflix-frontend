// Simula a API Django em memória, interceptando as requisições do navegador.
const API = '**/api'

const FILMES_INICIAIS = [
  { id: 1, titulo: 'Matrix', sinopse: 'Um hacker descobre a verdade.', genero: 'Ficção científica', ano_lancamento: 1999 },
  { id: 2, titulo: 'Toy Story', sinopse: 'Brinquedos ganham vida.', genero: 'Animação', ano_lancamento: 1995 },
  { id: 3, titulo: 'Cidade de Deus', sinopse: 'A história de Buscapé.', genero: 'Drama', ano_lancamento: 2002 },
].map((filme) => ({ ...filme, imagem: '', imagem_url: null }))

export async function simularApi(page) {
  const estado = {
    usuarios: [{ id: 1, nome: 'ana', email: 'ana@email.com', senha: 'SenhaForte@2026' }],
    favoritos: [], // { id, usuarioId, filmeId }
    proximoFavoritoId: 1,
  }

  const responder = (route, status, corpo) =>
    route.fulfill({ status, contentType: 'application/json', body: corpo === undefined ? '' : JSON.stringify(corpo) })

  const usuarioDoToken = (route) => {
    const cabecalho = route.request().headers()['authorization'] || ''
    const id = Number(cabecalho.replace('Bearer token-', ''))
    return estado.usuarios.find((usuario) => usuario.id === id)
  }

  const filmeComFavorito = (filme, usuario) => {
    const favorito = usuario && estado.favoritos.find((f) => f.usuarioId === usuario.id && f.filmeId === filme.id)
    return { ...filme, favorito_id: favorito ? favorito.id : null }
  }

  await page.route(`${API}/cadastro/`, (route) => {
    const dados = route.request().postDataJSON()
    if (estado.usuarios.some((u) => u.email === dados.email)) {
      return responder(route, 400, { email: ['Este e-mail já está cadastrado.'] })
    }
    const usuario = { id: estado.usuarios.length + 1, nome: dados.nome, email: dados.email, senha: dados.senha }
    estado.usuarios.push(usuario)
    return responder(route, 201, { id: usuario.id, nome: usuario.nome, email: usuario.email })
  })

  await page.route(`${API}/login/`, (route) => {
    const { usuario, senha } = route.request().postDataJSON()
    const encontrado = estado.usuarios.find((u) => (u.nome === usuario || u.email === usuario) && u.senha === senha)
    if (!encontrado) return responder(route, 401, { detail: 'Usuário/e-mail ou senha inválidos.' })
    return responder(route, 200, {
      access: `token-${encontrado.id}`,
      refresh: 'refresh',
      usuario: { id: encontrado.id, nome: encontrado.nome, email: encontrado.email },
    })
  })

  await page.route(`${API}/filmes/generos/`, (route) =>
    responder(route, 200, [...new Set(FILMES_INICIAIS.map((f) => f.genero))].sort()),
  )

  await page.route(`${API}/filmes/`, (route) => {
    const usuario = usuarioDoToken(route)
    return responder(route, 200, FILMES_INICIAIS.map((f) => filmeComFavorito(f, usuario)))
  })

  await page.route(`${API}/favoritos/**`, (route) => {
    const usuario = usuarioDoToken(route)
    if (!usuario) return responder(route, 401, { detail: 'Não autenticado.' })

    const metodo = route.request().method()
    const url = new URL(route.request().url())
    const idNaUrl = Number(url.pathname.split('/').filter(Boolean).pop())

    if (metodo === 'GET') {
      const lista = estado.favoritos
        .filter((f) => f.usuarioId === usuario.id)
        .map((f) => ({ id: f.id, filme: filmeComFavorito(FILMES_INICIAIS.find((x) => x.id === f.filmeId), usuario) }))
      return responder(route, 200, lista)
    }
    if (metodo === 'POST') {
      const { filme_id: filmeId } = route.request().postDataJSON()
      if (estado.favoritos.some((f) => f.usuarioId === usuario.id && f.filmeId === filmeId)) {
        return responder(route, 400, { filme_id: ['Este filme já está nos seus favoritos.'] })
      }
      const favorito = { id: estado.proximoFavoritoId++, usuarioId: usuario.id, filmeId }
      estado.favoritos.push(favorito)
      return responder(route, 201, { id: favorito.id, filme: FILMES_INICIAIS.find((x) => x.id === filmeId) })
    }
    if (metodo === 'DELETE') {
      estado.favoritos = estado.favoritos.filter((f) => !(f.id === idNaUrl && f.usuarioId === usuario.id))
      return responder(route, 204)
    }
    return responder(route, 405, {})
  })

  return estado
}
