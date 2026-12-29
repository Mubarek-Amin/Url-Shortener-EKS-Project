<script setup>
import { ref, computed } from 'vue'
import { shortenUrl, shortLinkFor, codeFromUrl } from '../api.js'
import CopyButton from './CopyButton.vue'

// Emits 'created' so the parent can refresh the list after a successful shorten.
const emit = defineEmits(['created'])

const input = ref('')
const submitting = ref(false)
const error = ref('')
const result = ref('') // the short link to display, rebuilt from the code

// Enable the button only once there's something to submit.
const canSubmit = computed(() => input.value.trim().length > 0 && !submitting.value)

/**
 * Accept URLs with or without a scheme. If the user omits http(s), assume https
 * and validate with the URL constructor. Returns a normalised URL or null.
 */
function normalise(raw) {
  const value = raw.trim()
  const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`
  try {
    const url = new URL(candidate)
    if (!url.hostname.includes('.')) return null // reject "https://foo"
    return url.href
  } catch {
    return null
  }
}

async function onSubmit() {
  error.value = ''
  const url = normalise(input.value)
  if (!url) {
    error.value = 'That doesn’t look like a valid URL.'
    return
  }

  submitting.value = true
  try {
    const { shortUrl } = await shortenUrl(url)
    // Rebuild from the code so this matches how links render in the list.
    result.value = shortLinkFor(codeFromUrl(shortUrl))
    input.value = ''
    emit('created')
  } catch {
    error.value = 'Couldn’t shorten that link. The API may be down.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section class="forge" aria-labelledby="forge-label">
    <form @submit.prevent="onSubmit">
      <label id="forge-label" class="eyebrow" for="url-input">Long URL</label>
      <div class="row">
        <input
          id="url-input"
          v-model="input"
          class="input mono"
          type="text"
          inputmode="url"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          placeholder="https://example.com/a/very/long/path"
          :aria-invalid="!!error"
          aria-describedby="forge-error"
          @input="error = ''"
        />
        <button class="submit" type="submit" :disabled="!canSubmit">
          <span v-if="submitting" class="spinner" aria-hidden="true" />
          {{ submitting ? 'Shortening' : 'Shorten' }}
        </button>
      </div>

      <p v-if="error" id="forge-error" class="error" role="alert">{{ error }}</p>
    </form>

    <!-- Result: appears only after a successful shorten. -->
    <transition name="rise">
      <div v-if="result" class="result">
        <span class="eyebrow">Short link</span>
        <div class="result-row">
          <a class="short mono" :href="result" target="_blank" rel="noopener">{{ result }}</a>
          <CopyButton :text="result" label="Copy" />
        </div>
      </div>
    </transition>
  </section>
</template>

<style scoped>
.forge {
  padding: 24px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
}

label { display: block; margin-bottom: 10px; }

.row { display: flex; gap: 10px; }

.input {
  flex: 1;
  min-width: 0;
  min-height: 48px;
  padding: 0 14px;
  font-size: 15px;
  color: var(--ink);
  background: var(--bg);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  transition: border-color 0.18s, box-shadow 0.18s;
}
.input::placeholder { color: var(--ink-faint); }
.input:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-wash); }

.submit {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 48px;
  padding: 0 22px;
  font: 600 15px/1 var(--sans);
  color: var(--btn-fg);
  background: var(--btn-bg);
  border: none;
  border-radius: var(--radius-sm);
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.18s, transform 0.1s;
}
.submit:hover:not(:disabled) { background: var(--btn-bg-hover); }
.submit:active:not(:disabled) { transform: translateY(1px); }
.submit:disabled { opacity: 0.45; cursor: not-allowed; }

.spinner {
  width: 14px;
  height: 14px;
  border: 2px solid color-mix(in srgb, var(--btn-fg) 35%, transparent);
  border-top-color: var(--btn-fg);
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.error { margin-top: 10px; font-size: 13.5px; color: var(--danger); }

.result {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid var(--border);
}
.result-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 8px;
  flex-wrap: wrap;
}
.short {
  font-size: 15px;
  font-weight: 500;
  color: var(--accent-strong);
  text-decoration: none;
  word-break: break-all;
}
.short:hover { text-decoration: underline; }

/* Result rises in; disabled under prefers-reduced-motion via the global rule. */
.rise-enter-active { transition: opacity 0.25s ease, transform 0.25s ease; }
.rise-enter-from { opacity: 0; transform: translateY(6px); }

@media (max-width: 520px) {
  .row { flex-direction: column; }
  .submit { width: 100%; justify-content: center; }
}
</style>
