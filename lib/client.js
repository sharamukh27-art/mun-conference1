/** Calls our own API. Resolves with the data, or throws the message the server gave. */
export async function request(url, { method, json } = {}) {
  let response
  try {
    response = await fetch(url, {
      method: method ?? (json ? 'POST' : 'GET'),
      headers: json ? { 'Content-Type': 'application/json' } : undefined,
      body: json ? JSON.stringify(json) : undefined,
    })
  } catch {
    throw new Error('No connection to the server. Check your internet and try again.')
  }
  const body = await response.json().catch(() => null)
  if (!response.ok || !body?.success) {
    const error = new Error(body?.error ?? 'Something went wrong. Please try again.')
    error.status = response.status
    error.field = body?.field
    throw error
  }
  return body
}
