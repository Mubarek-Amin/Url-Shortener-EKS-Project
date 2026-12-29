<script setup>
import { onMounted, ref } from 'vue'
import { fetchVersion } from './api.js'
import { useLinks } from './composables/useLinks.js'
import ShortenForm from './components/ShortenForm.vue'
import LinkList from './components/LinkList.vue'
import ThemeToggle from './components/ThemeToggle.vue'

// App.vue is the shell: it owns the links resource and wires the form's
// "created" event to a list refresh. Everything else lives in child components.
const { links, loading, error, load } = useLinks()
const version = ref('')

onMounted(async () => {
  load()
  version.value = await fetchVersion()
})
</script>

<template>
  <div class="app">
    <header class="topbar">
      <div class="bar-inner">
        <div class="brand">
          <!-- Simple chain-link mark; echoes the favicon. -->
          <svg class="mark" viewBox="0 0 32 20" aria-hidden="true">
            <g fill="none" stroke="var(--ink)" stroke-width="2.4" stroke-linecap="round">
              <rect x="2" y="6.5" width="14" height="7" rx="3.5" />
              <rect x="16" y="6.5" width="14" height="7" rx="3.5" />
            </g>
          </svg>
          <span class="wordmark">Linkforge</span>
        </div>
        <ThemeToggle />
      </div>
    </header>

    <main class="main">
      <div class="intro">
        <h1>Shorten a link.</h1>
        <p class="lede">
          Paste a long URL, get a clean short link, and keep a running list of
          everything you’ve made.
        </p>
      </div>

      <ShortenForm @created="load" />

      <LinkList :links="links" :loading="loading" :error="error" @retry="load" />
    </main>

    <footer class="footer">
      <span class="eyebrow">Linkforge</span>
      <span v-if="version" class="eyebrow build">build {{ version }}</span>
    </footer>
  </div>
</template>

<style scoped>
.app {
  min-height: 100svh;
  display: flex;
  flex-direction: column;
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 10;
  background: var(--bg);
  border-bottom: 1px solid var(--border);
}
.bar-inner {
  max-width: var(--maxw);
  margin: 0 auto;
  padding: 14px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.brand { display: flex; align-items: center; gap: 9px; }
.mark { width: 28px; height: 18px; }
.wordmark {
  font: 600 17px/1 var(--sans);
  letter-spacing: -0.01em;
  color: var(--ink);
}

.main {
  width: 100%;
  max-width: var(--maxw);
  margin: 0 auto;
  padding: 56px 24px 72px;
  flex: 1;
}

/* Left-anchored intro — deliberately not centered. */
.intro { margin-bottom: 28px; max-width: 34ch; }
h1 { font-size: clamp(26px, 4vw, 34px); line-height: 1.15; }
.lede { margin-top: 10px; color: var(--ink-soft); font-size: 16px; max-width: 48ch; }

.footer {
  max-width: var(--maxw);
  margin: 0 auto;
  width: 100%;
  padding: 20px 24px 28px;
  border-top: 1px solid var(--border);
  display: flex;
  gap: 14px;
  align-items: center;
}
.footer .build { color: var(--ink-faint); }
</style>
