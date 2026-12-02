<script setup>
import { onMounted, ref } from 'vue'
import AlertaMensagem from '../components/AlertaMensagem.vue'
import FilmeCard from '../components/FilmeCard.vue'
import { favoritosApi, mensagemDeErro } from '../services/api'

const favoritos = ref([])
const carregando = ref(true)
const favoritoEmRemocao = ref(null)
const mensagem = ref({ tipo: 'sucesso', texto: '' })

async function carregarFavoritos() {
  carregando.value = true
  try {
    const { data } = await favoritosApi.listar()
    favoritos.value = data
  } catch (erro) {
    mensagem.value = { tipo: 'erro', texto: mensagemDeErro(erro, 'Não foi possível carregar seus favoritos.') }
  } finally {
    carregando.value = false
  }
}

async function removerFavorito(favorito) {
  favoritoEmRemocao.value = favorito.id
  try {
    await favoritosApi.remover(favorito.id)
    favoritos.value = favoritos.value.filter((item) => item.id !== favorito.id)
    mensagem.value = { tipo: 'sucesso', texto: `"${favorito.filme.titulo}" removido dos favoritos.` }
  } catch (erro) {
    mensagem.value = { tipo: 'erro', texto: mensagemDeErro(erro) }
  } finally {
    favoritoEmRemocao.value = null
  }
}

onMounted(carregarFavoritos)
</script>

<template>
  <section class="pagina">
    <header class="pagina__cabecalho">
      <div>
        <h1>Meus favoritos</h1>
        <p class="texto-suave">Os filmes que você salvou ficam guardados na sua conta.</p>
      </div>
    </header>

    <AlertaMensagem :tipo="mensagem.tipo" :mensagem="mensagem.texto" />

    <p v-if="carregando" class="texto-suave">Carregando favoritos...</p>

    <div v-else-if="favoritos.length === 0" class="estado-vazio" data-testid="sem-favoritos">
      <p>Você ainda não tem filmes favoritos.</p>
      <RouterLink to="/filmes" class="botao botao--primario">Explorar o catálogo</RouterLink>
    </div>

    <div v-else class="grade-filmes" data-testid="grade-favoritos">
      <FilmeCard
        v-for="favorito in favoritos"
        :key="favorito.id"
        :filme="favorito.filme"
        favoritado
        compacto
        :carregando="favoritoEmRemocao === favorito.id"
        @alternar-favorito="removerFavorito(favorito)"
      />
    </div>
  </section>
</template>
