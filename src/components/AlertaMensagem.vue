<script setup>
defineProps({
  tipo: { type: String, default: 'erro' }, // 'erro' | 'sucesso' | 'info'
  mensagem: { type: String, default: '' },
})
</script>

<template>
  <p v-if="mensagem" class="alerta" :class="`alerta--${tipo}`" role="alert" data-testid="alerta">
    {{ mensagem }}
  </p>
</template>

<style scoped>
.alerta {
  padding: 0.75rem 1rem;
  border-radius: var(--raio);
  font-weight: 500;
  margin: 0 0 1rem;
}
.alerta--erro {
  background: #3a1215;
  border: 1px solid var(--cor-primaria);
  color: #ffb3b6;
}
.alerta--sucesso {
  background: #12351f;
  border: 1px solid var(--cor-sucesso);
  color: #b8f5cf;
}
.alerta--info {
  background: #222228;
  border: 1px solid var(--cor-borda);
  color: var(--cor-texto-suave);
}
</style>
