import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronRight, Send, Sparkles } from 'lucide-react'
import { BudgetEditor, Dialog, photo, Pills, type Patch } from './common'
import {
  budgetLabel,
  budgets,
  defaults,
  flags,
  genders,
  interests,
  parseWish,
  platforms,
  playModes,
  forCategory,
  recipients,
  select,
  shortlist,
  styles,
  toggle,
  type Filters,
} from './catalog'

const steps = [
  '这次想给谁过生日？',
  '这份礼物的预算是多少？',
  'TA 平时喜欢做什么？',
  '想送出怎样的心意？',
]
const help = [
  '选一个关系，或者直接说说你的想法。',
  '按单件参考价或活动预算筛选，可以只填最高价。',
  '可多选，不确定也可以跳过。',
  '最后再排除几样不合适的礼物。',
]

export function Guide({
  initial,
  close,
  finish,
}: {
  initial: Filters
  close: () => void
  finish: (f: Filters) => void
}) {
  const [f, set] = useState<Filters>({ ...initial, sort: defaults.sort })
  const patch: Patch = (value) => set((prev) => ({ ...prev, ...value }))
  const [step, go] = useState(0)
  const [wish, write] = useState(''),
    [hint, say] = useState('')
  const [history, record] = useState<number[]>([])
  function next(n: number) {
    record([...history, step])
    go(n)
    say('')
  }
  function back() {
    go(history.at(-1) ?? 0)
    record(history.slice(0, -1))
    say('')
  }
  const count = shortlist(select(f), f).length
  const summary = [
    f.who,
    f.platform,
    f.mode,
    f.boxed ? '实体卡' : '',
    f.gender,
    f.marketOnly ? '仅商品参考价' : '',
    f.q,
    f.category !== '全部' ? f.category : '',
    f.max !== null || f.min ? budgetLabel(f) : '',
    ...f.interests,
    f.style,
    ...f.avoid.map((x) => '排除' + x),
  ].filter(Boolean)
  function applyWish(early = false) {
    if (!wish.trim()) {
      if (early) finish(f)
      else next(step + 1)
      return
    }
    const parsed = parseWish(wish)
    if (!Object.keys(parsed).length) {
      say('试试“送好友，300 元以内，爱摄影”，或清空描述后直接点选。')
      return
    }
    const value = { ...f, ...parsed }
    set(value)
    write('')
    if (early) {
      finish(value)
      return
    }
    const n = !value.who ? 0 : !value.min && value.max === null ? 1 : !value.interests.length ? 2 : 3
    if (n > 0) next(n)
    else say('已记下这些偏好，再补充一下你们的关系吧。')
  }
  function valid() {
    const form = document.querySelector<HTMLFormElement>('dialog .range')
    return !form || (form.reportValidity() && !document.querySelector('dialog .error'))
  }
  const advice =
    f.who === '孩子'
      ? '给孩子挑礼物时，还要看商家标注的适用年龄。'
      : f.who === '同事同学'
        ? '关系不太熟时，可以先从办公、茶饮或分享装入手。'
        : f.who === '家人长辈'
          ? '回想一下，TA 最近常用或提到什么东西？'
          : ''
  return (
    <Dialog title="选礼助手" cls="guide" close={close}>
      <div className="modal-pad">
        <div className="eyebrow">
          <Sparkles size={19} />
          选礼助手 <span>{step + 1} / 4</span>
        </div>
        <div className="progress">
          {steps.map((x, i) => (
            <i key={x} className={i <= step ? 'done' : ''} />
          ))}
        </div>
        <div key={step} className="question">
          <h2>{steps[step]}</h2>
          <p>{step === 2 && advice ? advice + ' 可多选。' : help[step]}</p>
          {step === 0 && (
            <>
              <form
                className="wish"
                onSubmit={(e) => {
                  e.preventDefault()
                  applyWish()
                }}
              >
                <input
                  placeholder="送男朋友，300 元以内，喜欢听歌"
                  aria-label="一句话描述需求"
                  value={wish}
                  onChange={(e) => write(e.target.value)}
                />
                <button aria-label="识别需求">
                  <Send size={17} />
                </button>
              </form>
              {hint && <div className="hint">{hint}</div>}
              <h4>你们的关系</h4>
              <Pills
                items={recipients}
                current={f.who}
                choose={(who) => patch({ who: f.who === who ? '' : who })}
              />
              <h4>
                收礼人 <small>选填，仅影响推荐顺序</small>
              </h4>
              <Pills
                items={['不限', ...genders]}
                current={f.gender || '不限'}
                choose={(s) => patch({ gender: s === '不限' ? '' : s })}
              />
            </>
          )}
          {step === 1 && <BudgetEditor f={f} onSelect={patch} live />}
          {step === 2 && (
            <Pills
              items={interests}
              current={f.interests}
              choose={(s) => patch({ interests: toggle(f.interests, s) })}
            />
          )}
          {step === 3 && (
            <>
              <Pills
                items={styles}
                current={f.style}
                choose={(style) => patch({ style: f.style === style ? '' : style })}
              />
              {(f.category === '游戏精选' ||
                (f.interests.includes('游戏数码') && f.category === '全部')) && (
                <>
                  <h4>平时在哪玩？</h4>
                  <Pills
                    items={['都可以', ...platforms]}
                    current={f.platform || '都可以'}
                    choose={(s) =>
                      patch(
                        s === '都可以'
                          ? forCategory('全部')
                          : {
                              category: '游戏精选',
                              platform: s,
                              boxed: s === 'Steam' ? false : f.boxed,
                            },
                      )
                    }
                  />
                  <h4>
                    想怎么玩？ <small>可跳过</small>
                  </h4>
                  <Pills
                    items={playModes}
                    current={f.mode}
                    choose={(s) => patch({ category: '游戏精选', mode: s === f.mode ? '' : s })}
                  />
                </>
              )}
              <h4>
                先排除这些 <small>可多选</small>
              </h4>
              <Pills
                items={flags}
                current={f.avoid}
                choose={(s) => patch({ avoid: toggle(f.avoid, s) })}
              />
              <p className="help-note">
                选择「尺寸」可避开需要确认尺码的礼物，选择「动手」可避开拼装手作。
              </p>
            </>
          )}
        </div>
        <div className="summary">
          <span>{summary.length ? summary.join(' · ') : '拿不准的选项可以先跳过'}</span>
          {summary.length > 0 && (
            <button
              className="link"
              onClick={() => {
                set({ ...defaults })
                go(0)
                record([])
                write('')
                say('')
              }}
            >
              重选
            </button>
          )}
        </div>
        <div className="actions">
          {history.length > 0 && (
            <button onClick={back}>
              <ArrowLeft size={16} />
              上一步
            </button>
          )}
          <div className="flex-space" />
          {step !== 3 && (
            <button
              className="preview"
              onClick={() => {
                if (valid()) applyWish(true)
              }}
            >
              {wish ? '先看推荐' : '先看 ' + count + ' 款'}
            </button>
          )}
          {step === 3 ? (
            <button className="primary" onClick={() => finish(f)}>
              查看 {count} 款礼物
              <ArrowRight size={17} />
            </button>
          ) : (
            <button
              className="primary"
              onClick={() => {
                if (valid()) applyWish()
              }}
            >
              下一步
              <ArrowRight size={17} />
            </button>
          )}
        </div>
      </div>
    </Dialog>
  )
}

export function BudgetGuide({ close, choose }: { close: () => void; choose: Patch }) {
  return (
    <Dialog title="预算指南" cls="guide" close={close}>
      <div className="modal-pad">
        <h2>按预算挑礼物</h2>
        <p>从一个价格段开始，再按关系和喜好缩小范围。</p>
        <div className="budget-rows">
          {budgets.map(({ min, max, note, label }, i) => {
            const pool = select({ ...defaults, min, max })
            const example = pool.find((x) => x.g.id === [25, 4, 2, 3, 1, 14][i]) || pool[0]
            return (
              <button key={label} onClick={() => choose({ min, max })}>
                <img src={photo(example.g.id)} alt="" />
                <span>
                  <b>{label}</b>
                  <small>{note}</small>
                  <small>
                    {example.g.title}　¥{example.offers[0].price}
                  </small>
                </span>
                <span className="gray">{pool.length} 款</span>
                <ChevronRight size={16} />
              </button>
            )
          })}
        </div>
        <p className="fine">包含商品参考价和筹备预算。同一礼物的不同款式可能横跨多个价位。</p>
      </div>
    </Dialog>
  )
}
