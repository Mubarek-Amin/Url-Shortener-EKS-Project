import { ref } from 'vue'
import { fetchLinks } from '../api.js'

/**
 * Encapsulates the "links" resource: the data plus its loading/error state and
 * a load() action. Keeping this in a composable means App.vue stays about
 * layout and the fetch/async concerns live in one testable place.
 */
export function useLinks() {
  const links = ref([])
  const loading = ref(false)
  const error = ref('')

  async function load() {
    loading.value = true
    error.value = ''
    try {
      const data = await fetchLinks()
      // Newest first. The backend has no timestamp, but Mongo's _id is
      // monotonic (its leading bytes are a creation timestamp), so reversing
      // insertion order is a safe stand-in for "most recent first".
      links.value = Array.isArray(data) ? [...data].reverse() : []
    } catch (e) {
      error.value = 'Could not load your links. Is the API running?'
      links.value = []
    } finally {
      loading.value = false
    }
  }

  return { links, loading, error, load }
}
