<script setup>
import { computed, onMounted, ref } from 'vue'
import AlertaMensagem from '../components/AlertaMensagem.vue'
import FilmeCard from '../components/FilmeCard.vue'
import { favoritosApi, filmesApi, mensagemDeErro } from '../services/api'

const filmes = ref([])
const generos = ref([])
const busca = ref('')
const generoSelecionado = ref('')
const carregando = ref(true)
const filmeEmAtualizacao = ref(null)
const mensagem = ref({ tipo: 'sucesso', texto: '' })

const filmesFiltrados = computed(() => {
  const termo = busca.value.trim().toLowerCase()
  return filmes.value.filter((filme) => {
    const combinaBusca = !termo || filme.titulo.toLowerCase().includes(termo)
    const combinaGenero = !generoSelecionado.value || filme.genero === generoSelecionado.value
    return combinaBusca && combinaGenero
  })
})

function mostrarMensagem(tipo, texto) {
  mensagem.value = { tipo, texto }
  setTimeout(() => {
    if (mensagem.value.texto === texto) mensagem.value.texto = ''
  }, 3000)
}

async function carregarFilmes() {
  carregando.value = true
  try {
    const [respostaFilmes, respostaGeneros] = await Promise.all([
      filmesApi.listar(),
      filmesApi.generos(),
    ])
    filmes.value = respostaFilmes.data
    generos.value = respostaGeneros.data
  } catch (erro) {
    mostrarMensagem('erro', mensagemDeErro(erro, 'Não foi possível carregar os filmes.'))
  } finally {
    carregando.value = false
  }
}

async function alternarFavorito(filme) {
  filmeEmAtualizacao.value = filme.id
  try {
    if (filme.favorito_id) {
      await favoritosApi.remover(filme.favorito_id)
      filme.favorito_id = null
      mostrarMensagem('sucesso', `"${filme.titulo}" removido dos favoritos.`)
    } else {
      const { data } = await favoritosApi.adicionar(filme.id)
      filme.favorito_id = data.id
      mostrarMensagem('sucesso', `"${filme.titulo}" adicionado aos favoritos!`)
    }
  } catch (erro) {
    mostrarMensagem('erro', mensagemDeErro(erro))
  } finally {
    filmeEmAtualizacao.value = null
  }
}

onMounted(carregarFilmes)
</script>

<template>
  <section class="pagina">
    <header class="pagina__cabecalho">
      <div>
        <h1>Catálogo de filmes</h1>
        <p class="texto-suave">Escolha seus filmes preferidos e monte sua lista de favoritos.</p>
      </div>

      <div class="filtros">
        <input v-model="busca" type="search" placeholder="Buscar por título..." aria-label="Buscar filme" data-testid="input-busca" />
        <select v-model="generoSelecionado" aria-label="Filtrar por gênero">
          <option value="">Todos os gêneros</option>
          <option v-for="genero in generos" :key="genero" :value="genero">{{ genero }}</option>
        </select>
      </div>
    </header>

    <div class="mensagem-flutuante">
      <AlertaMensagem :tipo="mensagem.tipo" :mensagem="mensagem.texto" />
    </div>

    <p v-if="carregando" class="texto-suave">Carregando filmes...</p>

    <p v-else-if="filmesFiltrados.length === 0" class="estado-vazio" data-testid="sem-resultados">
      Nenhum filme encontrado.
    </p>

    <div v-else class="grade-filmes" data-testid="grade-filmes">
      <FilmeCard
        v-for="filme in filmesFiltrados"
        :key="filme.id"
        :filme="filme"
        :favoritado="Boolean(filme.favorito_id)"
        :carregando="filmeEmAtualizacao === filme.id"
        @alternar-favorito="alternarFavorito"
      />
    </div>
  </section>
</template>
