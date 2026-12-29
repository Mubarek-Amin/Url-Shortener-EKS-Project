<script setup>
import { ref, onBeforeUnmount } from 'vue'

// Reusable copy-to-clipboard control. Used both for the freshly-forged link and
// for every row in the list, so it owns its own transient "copied" feedback.
const props = defineProps({
  text: { type: String, required: true },
  label: { type: String, default: 'Copy' },
})

const copied = ref(false)
let timer

async function copy() {
  try {
    await navigator.clipboard.writeText(props.text)
  } catch {
    // Fallback for non-secure contexts where the Clipboard API is unavailable.
    const el = document.createElement('textarea')
    el.value = props.text
    el.style.position = 'fixed'
    el.style.opacity = '0'
    document.body.appendChild(el)
    el.select()
    document.execCommand('copy')
    el.remove()
  }
  copied.value = true
  clearTimeout(timer)
  timer = setTimeout(() => (copied.value = false), 1600)
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <button
    type="button"
    class="copy"
    :class="{ 'is-copied': copied }"
    :aria-label="copied ? 'Copied to clipboard' : `${label} short link`"
    @click="copy"
  >
    <!-- Icon morphs clipboard -> check on success; aria-live announces it. -->
    <svg v-if="!copied" class="icon" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h8" />
    </svg>
    <svg v-else class="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
    <span class="copy-text" aria-live="polite">{{ copied ? 'Copied' : label }}</span>
  </button>
</template>

<style scoped>
.copy {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 0 12px;
  font: 600 13px/1 var(--mono);
  letter-spacing: 0.02em;
  color: var(--ink-soft);
  background: var(--surface);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: color 0.18s, border-color 0.18s, background 0.18s;
}
.copy:hover { color: var(--ink); border-color: var(--ink-faint); }
.copy.is-copied { color: var(--ok); border-color: var(--ok); }

.icon {
  width: 15px;
  height: 15px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.copy-text { min-width: 3.2em; text-align: left; }
</style>
