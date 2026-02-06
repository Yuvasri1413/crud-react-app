let connectLambda, getStore
try {
  const blobs = require('@netlify/blobs')
  connectLambda = blobs.connectLambda
  getStore = blobs.getStore
} catch (_) {
  getStore = () => null
}

const STORE_NAME = 'crud-users'
const USERS_KEY = 'users'

// In-memory fallback when Blobs is unavailable (avoids 502)
const memoryStore = { [USERS_KEY]: '[]' }
const fallbackStore = {
  get: async (key) => memoryStore[key] ?? null,
  set: async (key, value) => { memoryStore[key] = value },
}

function getStoreOrFallback() {
  if (typeof getStore === 'function') {
    try {
      const s = getStore({ name: STORE_NAME, consistency: 'strong' })
      if (s && typeof s.get === 'function') return s
    } catch (_) {}
  }
  return fallbackStore
}

async function getUsers(store) {
  const raw = await store.get(USERS_KEY)
  if (!raw) return []
  try {
    return JSON.parse(raw)
  } catch {
    return []
  }
}

async function saveUsers(store, users) {
  await store.set(USERS_KEY, JSON.stringify(users))
}

function jsonResponse(data, status = 200) {
  return {
    statusCode: status,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }
}

function nanoid() {
  const chars = '0123456789abcdef'
  let id = ''
  for (let i = 0; i < 4; i++) id += chars[Math.floor(Math.random() * 16)]
  return id
}

exports.handler = async (event) => {
  // Required for Blobs in production (Lambda compatibility mode)
  if (typeof connectLambda === 'function') try { connectLambda(event) } catch (_) {}

  // Path from query (?path=:splat set by redirect) or from event.path
  let path = (event.queryStringParameters?.path || '').trim()
  if (!path && event.path) {
    const prefix = '/.netlify/functions/api'
    if (event.path.startsWith(prefix)) path = event.path.slice(prefix.length).replace(/^\//, '')
    else if (event.path.startsWith('/api/')) path = event.path.replace(/^\/api\/?/, '')
  }
  const method = event.httpMethod || 'GET'

  let store
  try {
    store = getStoreOrFallback()
  } catch (err) {
    console.error('Store init error:', err)
    return jsonResponse({ message: 'Service temporarily unavailable' }, 503)
  }

  // path is e.g. "users" or "users/39ba"
  const parts = path.split('/').filter(Boolean)
  const resource = parts[0]
  const id = parts[1] || null

  if (resource !== 'users') {
    return jsonResponse({ message: 'Not found' }, 404)
  }

  try {
    if (method === 'GET') {
      const users = await getUsers(store)
      if (id) {
        const user = users.find((u) => u.id === id)
        if (!user) return jsonResponse({ message: 'User not found' }, 404)
        return jsonResponse(user)
      }
      return jsonResponse(users)
    }

    if (method === 'POST' && !id) {
      const body = event.body ? JSON.parse(event.body) : {}
      const users = await getUsers(store)
      const newUser = { id: nanoid(), ...body }
      users.push(newUser)
      await saveUsers(store, users)
      return jsonResponse(newUser, 201)
    }

    if ((method === 'PATCH' || method === 'PUT') && id) {
      const body = event.body ? JSON.parse(event.body) : {}
      const users = await getUsers(store)
      const idx = users.findIndex((u) => u.id === id)
      if (idx === -1) return jsonResponse({ message: 'User not found' }, 404)
      users[idx] = { ...users[idx], ...body, id: users[idx].id }
      await saveUsers(store, users)
      return jsonResponse(users[idx])
    }

    if (method === 'DELETE' && id) {
      const users = await getUsers(store)
      const filtered = users.filter((u) => u.id !== id)
      if (filtered.length === users.length) {
        return jsonResponse({ message: 'User not found' }, 404)
      }
      await saveUsers(store, filtered)
      return { statusCode: 204, body: '' }
    }

    return jsonResponse({ message: 'Method not allowed' }, 405)
  } catch (err) {
    console.error('API error:', err)
    return jsonResponse(
      { message: err.message || 'Internal server error' },
      500
    )
  }
}
