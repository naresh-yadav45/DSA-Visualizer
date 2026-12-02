import { Cells } from './Viz'
import { Controls, usePlayer } from './Player'
import { LStep } from '../engines/ds'
export default function ListRunner({ steps, arrows = false, base = 800 }: { steps: LStep[]; arrows?: boolean; base?: number }) {
  const p = usePlayer(steps.length, base); const s = steps[Math.min(p.i, steps.length - 1)]
  if (!s) return null
  return (
    <div className="space-y-3"><Controls p={p} len={steps.length} />
      <div className="card"><Cells cells={s.cells} marks={s.marks} arrows={arrows} />{s.extra && <p className="font-mono text-xs text-brand-dark">{s.extra}</p>}</div>
      <div className="card" aria-live="polite"><div className="label">Current operation</div><p className="prose-p">{s.msg}</p></div></div>
  )
}
