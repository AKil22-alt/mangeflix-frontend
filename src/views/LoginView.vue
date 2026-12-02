<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AlertaMensagem from '../components/AlertaMensagem.vue'
import { autenticacaoApi, mensagemDeErro } from '../services/api'
import { salvarSessao } from '../services/auth'

const router = useRouter()
const rota = useRoute()

const formulario = reactive({ usuario: '', senha: '' })
const errosCampos = reactive({ usuario: '', senha: '' })
const mensagemErro = ref('')
const mensagemInfo = ref(
  rota.query.cadastrado
    ? 'Cadastro realizado com sucesso! Faça login para continuar.'
    : rota.query.expirado
      ? 'Sua sessão expirou. Faça login novamente.'
      : '',
)
const carregando = ref(false)

function validarFormulario() {
  errosCampos.usuario = formulario.usuario.trim() ? '' : 'Informe o usuário ou e-mail.'
  errosCampos.senha = formulario.senha ? '' : 'Informe a senha.'
  return !errosCampos.usuario && !errosCampos.senha
}

async function entrar() {
  mensagemErro.value = ''
  mensagemInfo.value = ''
  if (!validarFormulario()) return

  carregando.value = true
  try {
    const { data } = await autenticacaoApi.login(formulario.usuario.trim(), formulario.senha)
    salvarSessao(data)
    router.push({ name: 'filmes' })
  } catch (erro) {
    mensagemErro.value =
      erro.response?.status === 401
        ? 'Usuário/e-mail ou senha inválidos.'
        : mensagemDeErro(erro, 'Não foi possível fazer login.')
  } finally {
    carregando.value = false
  }
}
</script>

<template>
  <section class="tela-auth">
    <form class="cartao-auth" novalidate data-testid="form-login" @submit.prevent="entrar">
      <h1 class="logo logo--grande">MangeFlix</h1>
      <h2>Entrar</h2>

      <AlertaMensagem tipo="sucesso" :mensagem="mensagemInfo" />
      <AlertaMensagem tipo="erro" :mensagem="mensagemErro" />

      <div class="campo">
        <label for="usuario">Usuário ou e-mail</label>
        <input
          id="usuario"
          v-model="formulario.usuario"
          type="text"
          autocomplete="username"
          placeholder="seu_usuario ou voce@email.com"
          :class="{ 'campo--invalido': errosCampos.usuario }"
          data-testid="input-usuario"
        />
        <small v-if="errosCampos.usuario" class="campo__erro">{{ errosCampos.usuario }}</small>
      </div>

      <div class="campo">
        <label for="senha">Senha</label>
        <input
          id="senha"
          v-model="formulario.senha"
          type="password"
          autocomplete="current-password"
          placeholder="Sua senha"
          :class="{ 'campo--invalido': errosCampos.senha }"
          data-testid="input-senha"
        />
        <small v-if="errosCampos.senha" class="campo__erro">{{ errosCampos.senha }}</small>
      </div>

      <button type="submit" class="botao botao--primario botao--bloco" :disabled="carregando" data-testid="botao-entrar">
        {{ carregando ? 'Entrando...' : 'Entrar' }}
      </button>

      <p class="cartao-auth__rodape">
        Ainda não tem conta?
        <RouterLink to="/cadastro" data-testid="link-cadastro">Cadastre-se</RouterLink>
      </p>
    </form>
  </section>
</template>
