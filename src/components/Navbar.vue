<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { auth, encerrarSessao } from '../services/auth'

const router = useRouter()
const menuAberto = ref(false)

function sair() {
  encerrarSessao()
  menuAberto.value = false
  router.push({ name: 'login' })
}
</script>

<template>
  <header class="navbar">
    <div class="navbar__container">
      <RouterLink to="/filmes" class="logo" @click="menuAberto = false">MangeFlix</RouterLink>

      <button
        class="navbar__hamburguer"
        aria-label="Abrir menu"
        :aria-expanded="menuAberto"
        data-testid="botao-menu"
        @click="menuAberto = !menuAberto"
      >
        ☰
      </button>

      <nav class="navbar__links" :class="{ 'navbar__links--aberto': menuAberto }">
        <RouterLink to="/filmes" data-testid="link-catalogo" @click="menuAberto = false">
          Catálogo
        </RouterLink>
        <RouterLink to="/favoritos" data-testid="link-favoritos" @click="menuAberto = false">
          Meus favoritos
        </RouterLink>
        <span v-if="auth.usuario" class="navbar__usuario">Olá, {{ auth.usuario.nome }}</span>
        <button class="botao botao--secundario" data-testid="botao-sair" @click="sair">Sair</button>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 10;
  background: rgba(13, 13, 15, 0.95);
  border-bottom: 1px solid var(--cor-borda);
  backdrop-filter: blur(6px);
}
.navbar__container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0.75rem 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}
.navbar__links {
  display: flex;
  align-items: center;
  gap: 1.25rem;
}
.navbar__links a {
  color: var(--cor-texto-suave);
  font-weight: 600;
}
.navbar__links a.router-link-active {
  color: var(--cor-texto);
  border-bottom: 2px solid var(--cor-primaria);
}
.navbar__usuario {
  color: var(--cor-texto-suave);
  font-size: 0.9rem;
}
.navbar__hamburguer {
  display: none;
  background: none;
  border: none;
  color: var(--cor-texto);
  font-size: 1.6rem;
  cursor: pointer;
}

@media (max-width: 720px) {
  .navbar__hamburguer {
    display: block;
  }
  .navbar__links {
    display: none;
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    flex-direction: column;
    align-items: stretch;
    padding: 1rem;
    background: var(--cor-fundo-card);
    border-bottom: 1px solid var(--cor-borda);
  }
  .navbar__links--aberto {
    display: flex;
  }
}
</style>
