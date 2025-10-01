import type { ChatRole } from '/@/types/chat'

const API_BASE = (import.meta as any)?.env?.VITE_API_BASE || 'http://127.0.0.1:8000'

export async function fetchRoles(): Promise<ChatRole[]> {
  const res = await fetch(`${API_BASE}/roles/`, { credentials: 'include' })
  if (!res.ok) throw new Error('获取角色失败')
  return res.json()
}

export async function fetchRole(id: string): Promise<ChatRole | null> {
  try {
    const res = await fetch(`${API_BASE}/roles/${id}`, { credentials: 'include' })
    if (!res.ok) return null
    return res.json()
  } catch { return null }
}