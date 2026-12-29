import { request } from './client'

const KEY = 'session'

export async function login(email, password) {
  let data
  try {
    data = await request('/auth/login', { method: 'POST', body: { email, password } })
  } catch (err) {
    if (err.status === 401) {
      const sisa = err.remaining === null ? '' : ` Sisa percobaan: ${err.remaining}.`
      throw new Error(`Email atau kata sandi salah.${sisa}`)
    }
    throw err // 429 diteruskan beserta retryAfter
  }

  sessionStorage.setItem(KEY, JSON.stringify({
    user: data.user,
    token: data.token,
    expiresAt: Date.now() + data.expires_in * 1000,
  }))
  return data.user
}

export async function register(name, email, password) {
  try {
    await request('/auth/register', { method: 'POST', body: { name, email, password } })
  } catch (err) {
    if (err.errors?.email?.[0]?.includes('already been taken'))
      throw new Error('Email sudah ada. Silakan masuk dengan email tersebut.')
    throw err
  }
  return login(email, password)
}

function getSession() {
  try {
    const session = JSON.parse(sessionStorage.getItem(KEY))
    return session?.expiresAt > Date.now() ? session : null
  } catch {
    return null
  }
}

export const getToken = () => getSession()?.token ?? null
export const getUser = () => getSession()?.user ?? null

export function logout() {
  const token = getToken()
  sessionStorage.removeItem(KEY)
  if (token) request('/auth/logout', { method: 'POST', token }).catch(() => {})
}