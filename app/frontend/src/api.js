// Thin wrapper around the backend REST API.
// The frontend only ever uses RELATIVE paths: in dev, Vite proxies /api to the
// backend (see vite.config.js); in prod, nginx proxies /api. Nothing here knows
// or cares about the backend host, which keeps the build portable across envs.

/**
 * Parse a fetch Response, throwing a readable Error on non-2xx so callers can
 * surface a single consistent message instead of branching on status codes.
 */
async function toJson(res) {
  if (!res.ok) {
    throw new Error(`Request failed (${res.status})`)
  }
  return res.json()
}

/** POST a long URL to be shortened. Backend returns { shortUrl }. */
export async function shortenUrl(longUrl) {
  const res = await fetch('/api/shorten', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: longUrl }),
  })
  return toJson(res) // => { shortUrl: "http://host/<code>" }
}

/** GET every stored link. Backend returns an array of { _id, longUrl, shortCode }. */
export async function fetchLinks() {
  const res = await fetch('/api/links')
  return toJson(res)
}

/** GET the running app version (a DevOps nicety). Returns '' if unavailable. */
export async function fetchVersion() {
  try {
    const { version } = await toJson(await fetch('/version'))
    return version || ''
  } catch {
    return ''
  }
}

/**
 * Build the clickable short link for a code from the CURRENT origin, so the
 * displayed host always matches where the app is actually served. We rebuild
 * from the code (rather than trusting the backend's BASE_URL) so the newly
 * created link and the links in the list render identically.
 */
export function shortLinkFor(code) {
  return `${window.location.origin}/${code}`
}

/** Pull the trailing code out of a returned shortUrl, e.g. ".../ab12cd34" -> "ab12cd34". */
export function codeFromUrl(shortUrl) {
  try {
    return new URL(shortUrl).pathname.replace(/^\//, '')
  } catch {
    return shortUrl.split('/').pop() || ''
  }
}
