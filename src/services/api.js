import axios from 'axios'
import router from '../router'
import { auth, encerrarSessao } from './auth'

// Instância do Axios apontando para a API Django
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api',
})

// Envia o token JWT em todas as requisições, quando o usuário está logado
api.interceptors.request.use((config) => {
  if (auth.token) {
    config.headers.Authorization = `Bearer ${auth.token}`
  }
  return config
})

// Se o token expirar ou for inválido, encerra a sessão e volta ao login
api.interceptors.response.use(
  (resposta) => resposta,
  (erro) => {
    const rotaPublica = ['/login/', '/cadastro/'].some((rota) => erro.config?.url?.includes(rota))
    if (erro.response?.status === 401 && !rotaPublica) {
      encerrarSessao()
      router.push({ name: 'login', query: { expirado: '1' } })
    }
    return Promise.reject(erro)
  },
)

/** Converte a resposta de erro da API em uma mensagem amigável. */
export function mensagemDeErro(erro, padrao = 'Não foi possível completar a operação.') {
  if (!erro.response) return 'Não foi possível conectar ao servidor. Verifique se o backend está rodando.'
  const dados = erro.response.data
  if (typeof dados === 'string') return padrao
  if (dados?.detail) return dados.detail
  const primeiroCampo = dados && Object.values(dados)[0]
  if (Array.isArray(primeiroCampo)) return primeiroCampo[0]
  if (typeof primeiroCampo === 'string') return primeiroCampo
  return padrao
}

// Funções de acesso à API, usadas pelas telas
export const autenticacaoApi = {
  login: (usuario, senha) => api.post('/login/', { usuario, senha }),
  cadastrar: (dados) => api.post('/cadastro/', dados),
}

export const filmesApi = {
  listar: (filtros = {}) => api.get('/filmes/', { params: filtros }),
  consultar: (id) => api.get(`/filmes/${id}/`),
  generos: () => api.get('/filmes/generos/'),
}

export const favoritosApi = {
  listar: () => api.get('/favoritos/'),
  adicionar: (filmeId) => api.post('/favoritos/', { filme_id: filmeId }),
  remover: (favoritoId) => api.delete(`/favoritos/${favoritoId}/`),
}

export default api
