<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import Navbar from './components/Navbar.vue'

const rota = useRoute()
const mostrarNavbar = computed(() => !rota.meta.publica)
</script>

<template>
  <Navbar v-if="mostrarNavbar" />
  <main :class="{ 'conteudo-interno': mostrarNavbar }">
    <RouterView />
  </main>
</template>
