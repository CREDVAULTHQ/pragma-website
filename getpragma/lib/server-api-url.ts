/** Server-side endpoint for the shared account, billing, and release API. */
export function getServerApiBase() {
  return (process.env.PRAGMA_BACKEND_API_URL || process.env.CREDVAULT_API_URL || '').replace(/\/+$/, '')
}
