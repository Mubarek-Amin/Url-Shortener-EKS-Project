<script setup>
import { computed } from 'vue'
import { shortLinkFor } from '../api.js'
import CopyButton from './CopyButton.vue'

// A single stored link. We only render fields the backend actually provides:
// longUrl and shortCode. There is no timestamp, so we don't invent one.
const props = defineProps({
  longUrl: { type: String, required: true },
  shortCode: { type: String, required: true },
})

const shortLink = computed(() => shortLinkFor(props.shortCode))

// Split the original URL into host + path so the host reads as the headline
// and the long tail is de-emphasised — easier to scan a list this way.
const parts = computed(() => {
  try {
    const u = new URL(props.longUrl)
    return { host: u.host, rest: u.pathname + u.search + u.hash }
  } catch {
    return { host: props.longUrl, rest: '' }
  }
})
</script>

<template>
  <li class="row">
    <div class="meta">
      <a class="short mono" :href="shortLink" target="_blank" rel="noopener">
        /{{ shortCode }}
      </a>
      <a class="origin" :href="longUrl" target="_blank" rel="noopener" :title="longUrl">
        <span class="host">{{ parts.host }}</span><span class="rest">{{ parts.rest }}</span>
      </a>
    </div>
    <CopyButton :text="shortLink" label="Copy" />
  </li>
</template>

<style scoped>
.row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  transition: border-color 0.18s, background 0.18s;
}
.row:hover { border-color: var(--border-strong); background: var(--surface-2); }

.meta { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 2px; }

.short {
  font-size: 15px;
  font-weight: 600;
  color: var(--accent-strong);
  text-decoration: none;
}
.short:hover { text-decoration: underline; }

.origin {
  font-size: 13px;
  color: var(--ink-soft);
  text-decoration: none;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.origin:hover .host { text-decoration: underline; }
.host { color: var(--ink); }
.rest { color: var(--ink-faint); }
</style>
