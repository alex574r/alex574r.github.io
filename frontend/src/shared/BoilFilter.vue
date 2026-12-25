<script setup>
// "Línea que hierve" de dibujo a mano: ruido que cambia a saltos y desplaza los trazos (clase .boil)
</script>

<template>
  <svg width="0" height="0" style="position: absolute" aria-hidden="true">
    <filter id="boil" x="-10%" y="-20%" width="120%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="1" seed="1" result="noise">
        <animate attributeName="seed" values="1;2;3;4" dur="0.56s" calcMode="discrete" repeatCount="indefinite" />
      </feTurbulence>
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="7" xChannelSelector="R" yChannelSelector="G" />
    </filter>
  </svg>
</template>

<style>
.boil { filter: url(#boil); }
@media (prefers-reduced-motion: reduce) {
  .boil { filter: none; }
}
</style>
