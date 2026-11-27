export const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'
function getAccess() { return sessionStorage.getItem('ob_access') }
export async function request<T>(path: string, options: RequestInit = {}, auth = false): Promise<T> {
  const headers = new Headers(options.headers || {})
  headers.set('Content-Type', 'application/json')
  if (auth && getAccess()) headers.set('Authorization', `Bearer ${getAccess()}`)
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    const detail = data?.detail || Object.entries(data || {}).map(([k,v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`).join(' · ') || `Request failed (${res.status})`
    throw new Error(detail)
  }
  return data as T
}
