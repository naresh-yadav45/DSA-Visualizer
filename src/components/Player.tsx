import { useEffect, useState } from 'react'
import { Play, Pause, SkipBack, SkipForward, RotateCcw } from 'lucide-react'
export function usePlayer(len: number, base = 700) {
  const [i, setI] = useState(0); const [playing, setPlaying] = useState(false); const [speed, setSpeed] = useState(1)
  useEffect(() => { if (!playing) return; if (i >= len - 1) { setPlaying(false); return } const t = setTimeout(() => setI((x) => Math.min(x + 1, len - 1)), base / speed); return () => clearTimeout(t) }, [playing, i, len, speed, base])
  useEffect(() => { setI((x) => Math.min(x, Math.max(0, len - 1))) }, [len])
  return { i, setI, playing, setPlaying, speed, setSpeed, reset: () => { setI(0); setPlaying(false) } }
}
export type PlayerT = ReturnType<typeof usePlayer>
export function Controls({ p, len, label = 'Step' }: { p: PlayerT; len: number; label?: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Playback controls">
      <button className="btn-ghost" onClick={() => p.setI(Math.max(0, p.i - 1))} disabled={p.i === 0} aria-label="Previous step"><SkipBack size={16} /></button>
      <button className="btn-primary" onClick={() => { if (p.i >= len - 1) p.setI(0); p.setPlaying(!p.playing) }} disabled={len === 0} aria-label={p.playing ? 'Pause' : 'Play'}>{p.playing ? <Pause size={16} /> : <Play size={16} />}{p.playing ? 'Pause' : p.i > 0 && p.i < len - 1 ? 'Resume' : 'Play'}</button>
      <button className="btn-ghost" onClick={() => { p.setPlaying(false); p.setI(Math.min(len - 1, p.i + 1)) }} disabled={p.i >= len - 1} aria-label="Next step"><SkipForward size={16} /></button>
      <button className="btn-ghost" onClick={p.reset} aria-label="Reset"><RotateCcw size={16} />Reset</button>
      <label className="flex items-center gap-2 text-xs text-mute">Speed<input type="range" min={0.25} max={8} step={0.25} value={p.speed} onChange={(e) => p.setSpeed(Number(e.target.value))} className="w-24 accent-[#2563EB]" aria-label="Animation speed" /><span className="w-8">{p.speed}×</span></label>
      <span className="ml-auto text-xs text-mute" aria-live="polite">{label} {len ? p.i + 1 : 0} / {len}</span>
    </div>
  )
}
