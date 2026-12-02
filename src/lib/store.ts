import { useCallback, useEffect, useState } from 'react'
// All learner state lives in localStorage (no account). Wrapped in try/catch because storage can be blocked.
const PREFIX = 'cna:'
export function read<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(PREFIX + key); return v ? (JSON.parse(v) as T) : fallback } catch { return fallback }
}
export function write<T>(key: string, value: T) { try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); window.dispatchEvent(new CustomEvent('cna-store', { detail: key })) } catch { /* ignore */ } }
export function useStore<T>(key: string, fallback: T): [T, (v: T | ((p: T) => T)) => void] {
  const [val, setVal] = useState<T>(() => read(key, fallback))
  useEffect(() => {
    const h = (e: Event) => { if ((e as CustomEvent).detail === key) setVal(read(key, fallback)) }
    window.addEventListener('cna-store', h); return () => window.removeEventListener('cna-store', h)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  const set = useCallback((v: T | ((p: T) => T)) => { const next = typeof v === 'function' ? (v as (p: T) => T)(read(key, fallback)) : v; write(key, next) }, [key]) // eslint-disable-line
  return [val, set]
}
export const useDone = () => useStore<string[]>('done', [])
export const useSaved = () => useStore<string[]>('saved', [])
export const useRecent = () => useStore<{ id: string; title: string; to: string }[]>('recent', [])
export const useNotes = () => useStore<Record<string, string>>('notes', {})
export function toggle(list: string[], id: string) { return list.includes(id) ? list.filter((x) => x !== id) : [...list, id] }
export function pushRecent(item: { id: string; title: string; to: string }) {
  const cur = read<{ id: string; title: string; to: string }[]>('recent', [])
  write('recent', [item, ...cur.filter((c) => c.id !== item.id)].slice(0, 8))
}
