<script setup>
import LinkRow from './LinkRow.vue'

// Presentational: the parent owns the data + async state and passes it down.
// This component just picks the right state to show (loading / error / empty /
// list) and renders rows.
defineProps({
  links: { type: Array, required: true },
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
})
const emit = defineEmits(['retry'])
</script>

<template>
  <section class="list" aria-labelledby="recent-label">
    <header class="head">
      <div class="title">
        <span id="recent-label" class="eyebrow">Recent links</span>
        <span v-if="links.length" class="count mono">{{ links.length }}</span>
      </div>
      <button class="refresh mono" type="button" @click="emit('retry')" :disabled="loading">
        {{ loading ? 'Loading…' : 'Refresh' }}
      </button>
    </header>

    <!-- Loading skeletons reserve space so the layout doesn't jump. -->
    <ul v-if="loading && !links.length" class="rows" aria-hidden="true">
      <li v-for="n in 3" :key="n" class="skeleton" />
    </ul>

    <!-- Error: the fetch failed and we have nothing to show. -->
    <div v-else-if="error && !links.length" class="state" role="alert">
      <p class="state-title">{{ error }}</p>
      <button class="retry" type="button" @click="emit('retry')">Try again</button>
    </div>

    <!-- Empty: request succeeded but there's nothing yet. -->
    <div v-else-if="!links.length" class="state">
      <p class="state-title">No links yet.</p>
      <p class="state-sub">Shorten one above and it’ll show up here.</p>
    </div>

    <!-- Populated. -->
    <ul v-else class="rows">
      <LinkRow
        v-for="link in links"
        :key="link._id"
        :long-url="link.longUrl"
        :short-code="link.shortCode"
      />
    </ul>
  </section>
</template>

<style scoped>
.list { margin-top: 34px; }

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}
.title { display: flex; align-items: center; gap: 10px; }
.count {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-soft);
  background: var(--surface-2);
  padding: 2px 8px;
  border-radius: 999px;
}
.refresh {
  font-size: 13px;
  font-weight: 500;
  color: var(--ink-soft);
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
}
.refresh:hover:not(:disabled) { color: var(--ink); }
.refresh:disabled { color: var(--ink-faint); cursor: default; }

.rows { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }

.skeleton {
  height: 62px;
  border-radius: var(--radius-sm);
  background: linear-gradient(90deg, var(--surface) 0%, var(--surface-2) 50%, var(--surface) 100%);
  background-size: 200% 100%;
  animation: shimmer 1.3s linear infinite;
}
@keyframes shimmer { to { background-position: -200% 0; } }

.state {
  padding: 40px 20px;
  text-align: center;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
}
.state-title { font-weight: 600; color: var(--ink); }
.state-sub { margin-top: 4px; font-size: 14px; color: var(--ink-soft); }

.retry {
  margin-top: 16px;
  min-height: 40px;
  padding: 0 18px;
  font: 600 14px/1 var(--sans);
  color: var(--btn-fg);
  background: var(--btn-bg);
  border: none;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: background 0.18s;
}
.retry:hover { background: var(--btn-bg-hover); }
</style>
