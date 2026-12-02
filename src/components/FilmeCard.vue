<script setup>
import { ref } from 'vue'

const props = defineProps({
  filme: { type: Object, required: true },
  favoritado: { type: Boolean, default: false },
  carregando: { type: Boolean, default: false },
  compacto: { type: Boolean, default: false }, // usado na tela de favoritos
})

const emit = defineEmits(['alternar-favorito'])
const sinopseAberta = ref(false)
const imagemComErro = ref(false)
</script>

<template>
  <article
    class="filme-card"
    :class="{ 'filme-card--favorito': favoritado }"
    data-testid="filme-card"
    :data-favoritado="favoritado"
  >
    <div class="filme-card__poster">
      <img
        v-if="filme.imagem_url && !imagemComErro"
        :src="filme.imagem_url"
        :alt="`Pôster do filme ${filme.titulo}`"
        loading="lazy"
        @error="imagemComErro = true"
      />
      <div v-else class="filme-card__sem-imagem">{{ filme.titulo }}</div>
      <span v-if="favoritado" class="filme-card__selo" title="Nos seus favoritos">♥ Favorito</span>
    </div>

    <div class="filme-card__info">
      <h3 class="filme-card__titulo" data-testid="filme-titulo">{{ filme.titulo }}</h3>
      <p class="filme-card__meta">
        <span class="etiqueta">{{ filme.genero }}</span>
        <span>{{ filme.ano_lancamento }}</span>
      </p>

      <p
        v-if="!compacto"
        class="filme-card__sinopse"
        :class="{ 'filme-card__sinopse--aberta': sinopseAberta }"
      >
        {{ filme.sinopse }}
      </p>
      <button
        v-if="!compacto"
        class="filme-card__ver-mais"
        @click="sinopseAberta = !sinopseAberta"
      >
        {{ sinopseAberta ? 'Ver menos' : 'Ver sinopse completa' }}
      </button>

      <button
        class="botao filme-card__acao"
        :class="favoritado ? 'botao--secundario' : 'botao--primario'"
        :disabled="carregando"
        data-testid="botao-favorito"
        @click="emit('alternar-favorito', props.filme)"
      >
        <template v-if="carregando">Aguarde...</template>
        <template v-else-if="favoritado">♥ Remover dos favoritos</template>
        <template v-else>♡ Adicionar aos favoritos</template>
      </button>
    </div>
  </article>
</template>

<style scoped>
.filme-card {
  display: flex;
  flex-direction: column;
  background: var(--cor-fundo-card);
  border: 2px solid var(--cor-borda);
  border-radius: var(--raio-grande);
  overflow: hidden;
  transition: transform 0.2s, border-color 0.2s, box-shadow 0.2s;
}
.filme-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.45);
}
.filme-card--favorito {
  border-color: var(--cor-primaria);
}
.filme-card__poster {
  position: relative;
  aspect-ratio: 2 / 3;
  background: #222;
}
.filme-card__poster img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.filme-card__sem-imagem {
  height: 100%;
  display: grid;
  place-items: center;
  padding: 1rem;
  text-align: center;
  font-weight: 800;
  color: var(--cor-texto-suave);
}
.filme-card__selo {
  position: absolute;
  top: 0.6rem;
  right: 0.6rem;
  background: var(--cor-primaria);
  color: #fff;
  font-size: 0.8rem;
  font-weight: 700;
  padding: 0.25rem 0.6rem;
  border-radius: 999px;
}
.filme-card__info {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1rem;
  flex: 1;
}
.filme-card__titulo {
  margin: 0;
  font-size: 1.1rem;
}
.filme-card__meta {
  margin: 0;
  display: flex;
  gap: 0.75rem;
  align-items: center;
  color: var(--cor-texto-suave);
  font-size: 0.9rem;
}
.filme-card__sinopse {
  margin: 0;
  color: var(--cor-texto-suave);
  font-size: 0.9rem;
  line-height: 1.45;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.filme-card__sinopse--aberta {
  -webkit-line-clamp: unset;
  line-clamp: unset;
}
.filme-card__ver-mais {
  align-self: flex-start;
  background: none;
  border: none;
  padding: 0;
  color: var(--cor-link);
  cursor: pointer;
  font-size: 0.85rem;
}
.filme-card__acao {
  margin-top: auto;
  width: 100%;
}
</style>
