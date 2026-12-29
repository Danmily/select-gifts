import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, X } from 'lucide-react'
import { budgets, type Filters, type Range } from './catalog'
declare global {
  interface Window {
    assets?: Record<string, string>
  }
}
export const asset = (name: string) => window.assets?.[name] || name
export const photo = (id: number) => asset('images/' + id + '.webp')
export type Patch = (value: Partial<Filters>) => void

export function Dialog({
  title,
  cls = '',
  close,
  children,
}: {
  title: string
  cls?: string
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    document.body.classList.add('locked')
    return () => {
      el.close()
      document.body.classList.remove('locked')
    }
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={cls}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="inside">
        <button className="close icon" aria-label="关闭" onClick={close}>
          <X size={20} />
        </button>
        {children}
      </div>
    </dialog>
  )
}

export function Pills({
  items,
  current,
  choose,
}: {
  items: string[]
  current: string | string[]
  choose: (s: string) => void
}) {
  return (
    <div className="pills">
      {items.map((x) => {
        const active = typeof current === 'string' ? x === current : current.includes(x)
        return (
          <button
            type="button"
            key={x}
            aria-pressed={active}
            className={active ? 'selected' : ''}
            onClick={() => choose(x)}
          >
            {active && <Check size={15} />}
            {x}
          </button>
        )
      })}
    </div>
  )
}
export function BudgetEditor({
  f,
  onSelect,
  live = false,
}: {
  f: Range
  onSelect: (v: Range) => void
  live?: boolean
}) {
  const [low, setLow] = useState(f.min ? String(f.min) : ''),
    [high, setHigh] = useState(f.max == null ? '' : String(f.max))
  const [error, setError] = useState('')
  function edit(a: string, b: string) {
    setLow(a)
    setHigh(b)
    if (!live) return
    const max = b ? +b : null
    if (+a < 0 || (max !== null && max < +a)) {
      setError('请检查价格范围')
      return
    }
    setError('')
    onSelect({ min: +a, max })
  }
  function pick(min: number, max: number | null) {
    setLow(min ? String(min) : '')
    setHigh(max === null ? '' : String(max))
    setError('')
    onSelect({ min, max })
  }
  return (
    <>
      <div className="pills budget-pills">
        {[{ min: 0, max: null, label: '不限预算' }, ...budgets].map((b) => (
          <button
            key={b.label}
            className={f.min === b.min && f.max === b.max ? 'selected' : ''}
            onClick={() => pick(b.min, b.max)}
          >
            {b.label}
          </button>
        ))}
      </div>
      <form
        className="range"
        onSubmit={(e) => {
          e.preventDefault()
          if (high && +low > +high) {
            setError('最低价不能高于最高价')
            return
          }
          pick(+low, high ? +high : null)
        }}
      >
        <input
          aria-label="最低价"
          placeholder="¥ 最低"
          type="number"
          min="0"
          step="0.01"
          value={low}
          onChange={(e) => edit(e.target.value, high)}
        />
        <span>–</span>
        <input
          aria-label="最高价"
          placeholder="¥ 最高"
          type="number"
          min="0"
          step="0.01"
          value={high}
          onChange={(e) => edit(low, e.target.value)}
        />
        {!live && <button className="small-primary">应用</button>}
      </form>
      {error && (
        <small className="error" role="alert">
          {error}
        </small>
      )}
    </>
  )
}
