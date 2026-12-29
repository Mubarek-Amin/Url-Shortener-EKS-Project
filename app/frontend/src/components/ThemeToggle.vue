<script setup>
import { ref } from 'vue'

// Light/dark toggle. We stamp data-theme on <html> so the CSS overrides in
// style.css win over the prefers-color-scheme default, and persist the choice.
// (The initial value is applied by an inline script in index.html to avoid a
// flash of the wrong theme before Vue mounts.)
const theme = ref(document.documentElement.dataset.theme || 'light')

function toggle() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
  document.documentElement.dataset.theme = theme.value
  localStorage.setItem('linkforge-theme', theme.value)
}
</script>

<template>
  <button
    type="button"
    class="toggle"
    :aria-label="`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`"
    @click="toggle"
  >
    <svg v-if="theme === 'dark'" class="icon" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
    </svg>
    <svg v-else class="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  </button>
</template>

<style scoped>
.toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  color: var(--ink-soft);
  background: transparent;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: color 0.18s, border-color 0.18s, transform 0.18s;
}
.toggle:hover { color: var(--ink); border-color: var(--ink-faint); }
.toggle:active { transform: scale(0.94); }
.icon {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
