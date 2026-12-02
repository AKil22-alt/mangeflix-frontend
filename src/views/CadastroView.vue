<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import AlertaMensagem from '../components/AlertaMensagem.vue'
import { autenticacaoApi, mensagemDeErro } from '../services/api'

const router = useRouter()
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const formulario = reactive({ nome: '', email: '', senha: '', confirmacao_senha: '' })
const errosCampos = reactive({ nome: '', email: '', senha: '', confirmacao_senha: '' })
const mensagemErro = ref('')
const mensagemSucesso = ref('')
const carregando = ref(false)

function validarFormulario() {
  errosCampos.nome = formulario.nome.trim() ? '' : 'Informe o nome de usuário.'
  errosCampos.email = !formulario.email.trim()
    ? 'Informe o e-mail.'
    : REGEX_EMAIL.test(formulario.email.trim())
      ? ''
      : 'Informe um e-mail válido.'
  errosCampos.senha = !formulario.senha
    ? 'Informe a senha.'
    : formulario.senha.length < 8
      ? 'A senha deve ter pelo menos 8 caracteres.'
      : ''
  errosCampos.confirmacao_senha = !formulario.confirmacao_senha
    ? 'Confirme a senha.'
    : formulario.confirmacao_senha !== formulario.senha
      ? 'As senhas não conferem.'
      : ''
  return Object.values(errosCampos).every((erro) => !erro)
}

async function cadastrar() {
  mensagemErro.value = ''
  mensagemSucesso.value = ''
  if (!validarFormulario()) return

  carregando.value = true
  try {
    await autenticacaoApi.cadastrar({
      nome: formulario.nome.trim(),
      email: formulario.email.trim(),
      senha: formulario.senha,
      confirmacao_senha: formulario.confirmacao_senha,
    })
    mensagemSucesso.value = 'Cadastro realizado com sucesso! Redirecionando para o login...'
    setTimeout(() => router.push({ name: 'login', query: { cadastrado: '1' } }), 1500)
  } catch (erro) {
    // Mostra os erros devolvidos pela API em cada campo
    const dados = erro.response?.data || {}
    for (const campo of Object.keys(errosCampos)) {
      if (dados[campo]) errosCampos[campo] = [].concat(dados[campo])[0]
    }
    mensagemErro.value = mensagemDeErro(erro, 'Não foi possível realizar o cadastro.')
  } finally {
    carregando.value = false
  }
}
</script>

<template>
  <section class="tela-auth">
    <form class="cartao-auth" novalidate data-testid="form-cadastro" @submit.prevent="cadastrar">
      <h1 class="logo logo--grande">MangeFlix</h1>
      <h2>Criar conta</h2>

      <AlertaMensagem tipo="sucesso" :mensagem="mensagemSucesso" />
      <AlertaMensagem tipo="erro" :mensagem="mensagemErro" />

      <div class="campo">
        <label for="nome">Nome de usuário</label>
        <input id="nome" v-model="formulario.nome" type="text" autocomplete="username"
          :class="{ 'campo--invalido': errosCampos.nome }" data-testid="input-nome" />
        <small v-if="errosCampos.nome" class="campo__erro">{{ errosCampos.nome }}</small>
      </div>

      <div class="campo">
        <label for="email">E-mail</label>
        <input id="email" v-model="formulario.email" type="email" autocomplete="email"
          :class="{ 'campo--invalido': errosCampos.email }" data-testid="input-email" />
        <small v-if="errosCampos.email" class="campo__erro">{{ errosCampos.email }}</small>
      </div>

      <div class="campo">
        <label for="senha">Senha</label>
        <input id="senha" v-model="formulario.senha" type="password" autocomplete="new-password"
          :class="{ 'campo--invalido': errosCampos.senha }" data-testid="input-senha" />
        <small v-if="errosCampos.senha" class="campo__erro">{{ errosCampos.senha }}</small>
      </div>

      <div class="campo">
        <label for="confirmacao">Confirmação de senha</label>
        <input id="confirmacao" v-model="formulario.confirmacao_senha" type="password" autocomplete="new-password"
          :class="{ 'campo--invalido': errosCampos.confirmacao_senha }" data-testid="input-confirmacao" />
        <small v-if="errosCampos.confirmacao_senha" class="campo__erro">{{ errosCampos.confirmacao_senha }}</small>
      </div>

      <button type="submit" class="botao botao--primario botao--bloco" :disabled="carregando" data-testid="botao-cadastrar">
        {{ carregando ? 'Cadastrando...' : 'Cadastrar' }}
      </button>

      <p class="cartao-auth__rodape">
        Já tem conta? <RouterLink to="/login">Entrar</RouterLink>
      </p>
    </form>
  </section>
</template>
