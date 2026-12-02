import { reactive } from 'vue'

// Estado de autenticação compartilhado entre os componentes.
// O token JWT fica salvo no localStorage para manter o login ao recarregar a página.
const CHAVE_ACCESS = 'mangeflix_access'
const CHAVE_REFRESH = 'mangeflix_refresh'
const CHAVE_USUARIO = 'mangeflix_usuario'

function lerUsuarioSalvo() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_USUARIO))
  } catch {
    return null
  }
}

export const auth = reactive({
  token: localStorage.getItem(CHAVE_ACCESS),
  usuario: lerUsuarioSalvo(),
})

export function estaLogado() {
  return Boolean(auth.token)
}

export function salvarSessao({ access, refresh, usuario }) {
  localStorage.setItem(CHAVE_ACCESS, access)
  localStorage.setItem(CHAVE_REFRESH, refresh)
  localStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuario))
  auth.token = access
  auth.usuario = usuario
}

export function encerrarSessao() {
  localStorage.removeItem(CHAVE_ACCESS)
  localStorage.removeItem(CHAVE_REFRESH)
  localStorage.removeItem(CHAVE_USUARIO)
  auth.token = null
  auth.usuario = null
}
