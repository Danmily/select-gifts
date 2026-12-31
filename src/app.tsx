import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowRight,
  Joystick,
  CarFront,
  BriefcaseBusiness,
  Dices,
  Flower2,
  Tickets,
  Fingerprint,
  Scissors,
  PawPrint,
  Baby,
  Landmark,
  CookingPot,
  ArrowUp,
  ArrowUpDown,
  Check,
  ChevronDown,
  CircleUserRound,
  Coffee,
  Gamepad2,
  Gem,
  Gift as Present,
  Headphones,
  Heart,
  House,
  LayoutGrid,
  Search,
  SearchX,
  SlidersHorizontal,
  Sparkles,
  SprayCan,
  TentTree,
  Wallet,
  X,
} from 'lucide-react'
import { asset, BudgetEditor, photo, Pills, type Patch } from './common'
import {
  budgetLabel,
  forCategory,
  budgets,
  categories,
  defaults,
  flags,
  genders,
  interests,
  parseWish,
  recipients,
  select,
  shortlist,
  styles,
  toggle,
  price,
  type Filters,
  type Gift,
  type Offer,
  type Result,
} from './catalog'
import { key, loadList, persist, saveCSV, entireLibrary } from './list'
import { About, Details, MyList, type Detail } from './details'
import { BudgetGuide, Guide } from './guide'
import { Surprises } from './surprises'
import { GameFilters, gameRoute, isGameRoute, gameHash } from './gaming'
import './style.css'

const categoryIcons = [
  LayoutGrid,
  Flower2,
  Gamepad2,
  Tickets,
  Fingerprint,
  Scissors,
  Headphones,
  Coffee,
  SprayCan,
  House,
  Gem,
  TentTree,
  Dices,
  PawPrint,
  Baby,
  Landmark,
  CookingPot,
  Joystick,
  CarFront,
  BriefcaseBusiness,
]
const sorts = ['综合推荐', '价格从低到高', '价格从高到低']
function Hero({ start }: { start: () => void }) {
  return (
    <section className="hero">
      <img className="hero-img" src={asset('images/hero.webp')} alt="红色缎带礼盒与手写生日贺卡" />
      <div className="hero-copy">
        <h1>
          生日礼物，送到
          <span>
            心坎里
            <svg viewBox="0 0 160 16" fill="none" aria-hidden="true">
              <path
                d="M4 11 Q81 -1 154 8 M55 13 Q98 6 141 11"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </h1>
        <p>告诉我 TA 的喜好和你的预算，帮你挑一份刚刚好的惊喜。</p>
        <button className="primary start" onClick={start}>
          <Sparkles size={19} />
          帮我选礼物
          <ArrowRight size={18} />
        </button>
      </div>
    </section>
  )
}
function Dropdown({
  label,
  icon,
  children,
  active = false,
  cls = '',
}: {
  label: string
  icon: ReactNode
  children: (close: () => void) => ReactNode
  active?: boolean
  cls?: string
}) {
  const [open, set] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    function outside(e: Event) {
      if (!ref.current?.contains(e.target as Node)) set(false)
    }
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') set(false)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])
  return (
    <div className={'drop ' + cls} ref={ref}>
      <button
        className={'trigger' + (active ? ' highlight' : '')}
        aria-expanded={open}
        onClick={() => set(!open)}
      >
        {icon}
        <span>{label}</span>
        <ChevronDown size={15} />
      </button>
      {open && <div className="popup">{children(() => set(false))}</div>}
    </div>
  )
}
function FiltersBar({ f, patch }: { f: Filters; patch: Patch }) {
  return (
    <div className="tools">
      <Dropdown
        label={f.who || f.gender || '送给谁'}
        icon={<CircleUserRound />}
        cls="person"
        active={!!(f.who || f.gender)}
      >
        {(close) => (
          <>
            <h4>你和 TA 的关系</h4>
            <Pills
              items={['不限关系', ...recipients]}
              current={f.who || '不限关系'}
              choose={(who) => patch({ who: who === '不限关系' ? '' : who })}
            />
            <h4>
              收礼人 <small>仅调整顺序</small>
            </h4>
            <Pills
              items={['不限', ...genders]}
              current={f.gender || '不限'}
              choose={(gender) => patch({ gender: gender === '不限' ? '' : gender })}
            />
            <button className="small-primary full" onClick={close}>
              完成
            </button>
          </>
        )}
      </Dropdown>
      <Dropdown
        label={budgetLabel(f)}
        icon={<Wallet />}
        active={!!f.min || f.max !== null || f.marketOnly}
        cls="budget"
      >
        {(close) => (
          <>
            <h4>单件预算</h4>
            <label className="actual-only">
              <input
                type="checkbox"
                checked={f.marketOnly}
                onChange={(e) => patch({ marketOnly: e.currentTarget.checked })}
              />
              只看有商品参考价的礼物
            </label>
            <BudgetEditor
              f={f}
              onSelect={(v) => {
                patch(v)
                close()
              }}
            />
          </>
        )}
      </Dropdown>
      <Dropdown label={f.sort} icon={<ArrowUpDown />} cls="sort">
        {(close) =>
          sorts.map((s) => (
            <button
              key={s}
              onClick={() => {
                patch({ sort: s })
                close()
              }}
              className={s === f.sort ? 'current' : ''}
            >
              {s}
              {s === f.sort && <Check size={16} />}
            </button>
          ))
        }
      </Dropdown>
    </div>
  )
}
function Card({
  item,
  loved,
  open,
  like,
  priority,
}: {
  item: Result
  loved: boolean
  open: () => void
  like: () => void
  priority: boolean
}) {
  const { g, offers, shared, sameStyle } = item
  return (
    <article className="card">
      <button className="show" onClick={open}>
        <div className="frame">
          {g.game && (
            <span className={'estimate platform ' + (g.game.platform === 'Steam' ? 'steam' : 'ns')}>
              {g.game.platform}
            </span>
          )}
          {g.kind && (
            <span className="estimate">{g.kind === 'experience' ? '体验预算' : '筹备预算'}</span>
          )}
          <img src={photo(g.id)} alt="" loading={priority ? 'eager' : 'lazy'} />
        </div>
        <div className="caption">
          <h3>{g.title}</h3>
          <p>{g.reason}</p>
          <div className="card-line">
            <strong className="money">
              {price(offers)}
              {offers[0].regular && offers[0].regular > offers[0].price ? (
                <span className="quote-hint">折扣样本</span>
              ) : offers.every((o) => o.hkd) ? (
                <span className="quote-hint">港服折算</span>
              ) : null}
            </strong>
            {g.game && <small>{g.game.genre}</small>}
            {!g.game && (shared.length > 0 || sameStyle) && <small>{shared[0] || '心意契合'}</small>}
          </div>
        </div>
      </button>
      <button
        aria-pressed={loved}
        aria-label={(loved ? '移出清单' : '加入清单') + ' · ' + g.title}
        className={'heart icon' + (loved ? ' love' : '')}
        onClick={like}
      >
        <Heart size={19} fill={loved ? 'currentColor' : 'none'} />
      </button>
    </article>
  )
}
function Applied({ f, patch, reset }: { f: Filters; patch: Patch; reset: () => void }) {
  const chips: [string, Partial<Filters>][] = []
  if (f.marketOnly) chips.push(['仅商品参考价', { marketOnly: false }])
  if (f.who) chips.push([f.who, { who: '' }])
  if (f.gender) chips.push([f.gender, { gender: '' }])
  if (f.min || f.max !== null) chips.push([budgetLabel(f), { min: 0, max: null }])
  if (f.style) chips.push([f.style, { style: '' }])
  if (f.q) chips.push(['“' + f.q + '”', { q: '' }])
  if (f.category !== '全部' && f.category !== '游戏精选') chips.push([f.category, forCategory('全部')])
  for (const x of f.interests) chips.push([x, { interests: toggle(f.interests, x) }])
  for (const x of f.avoid) chips.push(['排除' + x, { avoid: toggle(f.avoid, x) }])
  if (!chips.length) return null
  return (
    <div className="applied">
      {chips.map(([text, change]) => (
        <button key={text} onClick={() => patch(change)}>
          {text}
          <X size={13} />
        </button>
      ))}
      <button className="clear" onClick={reset}>
        清空筛选
      </button>
    </div>
  )
}
function App() {
  const [f, set] = useState({
      ...defaults,
      category: location.hash === '#flowers' ? '鲜花绿植' : '全部',
      ...gameRoute(location.hash),
    }),
    [guided, guideMode] = useState(false)
  const [modal, show] = useState(location.hash === '#surprises' ? 'surprises' : ''),
    [detail, open] = useState<Detail>()
  const [saved, update] = useState(loadList)
  const [list, showList] = useState(location.hash === '#list')
  const [message, setMsg] = useState(''),
    timer = useRef<number>()
  const [limit, more] = useState(16)
  const [expanded, expand] = useState(false)
  const [up, setUp] = useState(false)
  const search = useRef<HTMLInputElement>(null)
  const catalog = useRef<HTMLElement>(null)
  const [moreMatches, includeAll] = useState(false)
  const pool = select(f)
  const picks = guided ? shortlist(pool, f) : pool
  const results = moreMatches ? pool : picks
  const gaming = f.category === '游戏精选'
  const custom = guided || !!f.q.trim() || gaming
  const patch: Patch = (value) => {
    if (value.category !== undefined || value.platform !== undefined) {
      const category = value.category ?? f.category
      if (category === '游戏精选') history.replaceState(null, '', gameHash(value.platform ?? f.platform))
      else if (isGameRoute(location.hash)) history.replaceState(null, '', '#discover')
    }
    set((prev) => ({ ...prev, ...value }))
    more(16)
    includeAll(false)
  }
  function reset() {
    patch(defaults)
    guideMode(false)
  }
  function goList(value: boolean) {
    const hash = value ? '#list' : '#discover'
    if (location.hash !== hash) history.pushState(null, '', hash)
    showList(value)
    window.scrollTo(0, 0)
  }
  useEffect(() => {
    function back() {
      showList(location.hash === '#list')
      open(undefined)
      show(location.hash === '#surprises' ? 'surprises' : '')
      if (location.hash === '#flowers') patch({ ...defaults, category: '鲜花绿植' })
      if (isGameRoute(location.hash)) {
        patch({ ...defaults, ...gameRoute(location.hash) })
        guideMode(false)
      }
    }
    function sync(e: StorageEvent) {
      if (e.key === key) update(loadList())
    }
    function scroll() {
      setUp(scrollY > 700)
    }
    function shortcut(e: KeyboardEvent) {
      if (
        e.key === '/' &&
        !document.querySelector('dialog') &&
        !(e.target instanceof HTMLInputElement)
      ) {
        e.preventDefault()
        search.current?.focus()
      }
    }
    addEventListener('popstate', back)
    addEventListener('storage', sync)
    addEventListener('scroll', scroll)
    addEventListener('keydown', shortcut)
    return () => {
      removeEventListener('popstate', back)
      removeEventListener('storage', sync)
      removeEventListener('scroll', scroll)
      removeEventListener('keydown', shortcut)
    }
  }, [])
  function notice(msg: string) {
    setMsg(msg)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMsg(''), 2400)
  }
  function save(g: Gift, o?: Offer) {
    const rest = saved.filter((x) => x.id !== g.id)
    const before = saved.find((x) => x.id === g.id)
    const next = o ? { id: g.id, index: g.offers.indexOf(o) } : null
    const items = !next ? rest : before ? saved.map((x) => (x === before ? next : x)) : [next, ...saved]
    update(items)
    notice(
      !persist(items)
        ? '无法写入浏览器，清单仅本次有效'
        : o
          ? before
            ? '已更新清单中的型号'
            : '已加入我的清单'
          : '已移出清单',
    )
  }
  function close() {
    if (location.hash === '#surprises') history.replaceState(null, '', '#discover')
    show('')
    open(undefined)
  }
  function finish(value: Filters, personal: boolean) {
    close()
    goList(false)
    patch(value)
    guideMode(personal)
    if (!personal) requestAnimationFrame(() => catalog.current?.scrollIntoView())
  }
  function start() {
    show('guide')
  }
  const parsed = parseWish(f.q)
  const alternate = !!f.q && !pool.length && Object.keys(parsed).length > 0
  const askBudget = f.min === 0 && f.max === null
  const nextOptions = !f.who
    ? recipients
    : askBudget
      ? budgets.filter((b) => select({ ...f, ...b }).length).map((b) => b.label)
      : !f.interests.length
        ? interests.filter((x) => results.some((r) => r.g.interests.includes(x))).slice(0, 6)
        : !f.style
          ? styles
          : flags.filter((x) => !f.avoid.includes(x))
  function refine(s: string) {
    if (!f.who) patch({ who: s })
    else if (askBudget) {
      const band = budgets.find((b) => b.label === s)!
      patch({ min: band.min, max: band.max })
    } else if (!f.interests.length) patch({ interests: [s], sort: defaults.sort })
    else if (!f.style) patch({ style: s, sort: defaults.sort })
    else patch({ avoid: [...f.avoid, s] })
  }
  return (
    <>
      <header>
        <div className="wrap top">
          <button
            className="brand"
            onClick={() => {
              reset()
              goList(false)
            }}
          >
            <img src={asset('mark.svg')} alt="" />
            礼物派
          </button>
          <nav aria-label="主导航">
            <button
              className={!list ? 'on' : ''}
              onClick={() => {
                reset()
                goList(false)
              }}
            >
              发现礼物
            </button>
            <button onClick={start}>选礼助手</button>
            <button onClick={() => show('surprises')}>惊喜方案</button>
            <button onClick={() => show('budget')}>预算指南</button>
          </nav>
          <div className="flex-space" />
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault()
              search.current?.blur()
              if (alternate) {
                start()
                return
              }
              if (list) goList(false)
              catalog.current?.scrollIntoView()
            }}
          >
            <Search size={18} />
            <input
              ref={search}
              type="text"
              placeholder="搜索礼物、游戏或品牌"
              aria-label="搜索礼物、品牌或兴趣"
              value={f.q}
              onChange={(e) => {
                if (list) goList(false)
                patch({ q: e.target.value })
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') patch({ q: '' })
              }}
            />
            {f.q ? (
              <button type="button" aria-label="清空搜索" onClick={() => patch({ q: '' })}>
                <X size={16} />
              </button>
            ) : (
              <kbd>/</kbd>
            )}
          </form>
          <button className={'my-list' + (list ? ' current' : '')} onClick={() => goList(true)}>
            <Heart size={21} fill={list ? 'currentColor' : 'none'} />
            我的清单{saved.length > 0 && <b>{saved.length}</b>}
          </button>
        </div>
      </header>
      <main className="wrap">
        {list ? (
          <MyList entries={saved} save={save} open={open} home={() => goList(false)} notice={notice} />
        ) : (
          <>
            {!custom && <Hero start={start} />}
            <section ref={catalog} className="catalog">
              <div className="heading">
                <div className="section-name">
                  <h2>{f.q ? '搜索结果' : guided ? '为你推荐' : '礼物灵感'}</h2>
                  <small>{results.length} 款</small>
                  {guided && (
                    <button className="edit" onClick={start}>
                      <SlidersHorizontal size={15} />
                      调整偏好
                    </button>
                  )}
                </div>
                <FiltersBar f={f} patch={patch} />
              </div>
              <div className={'categories' + (expanded ? ' expanded' : '')}>
                {categories.map((x, i) => {
                  const Icon = categoryIcons[i]
                  return (
                    <button
                      className={x === f.category ? 'active' : ''}
                      key={x}
                      aria-pressed={x === f.category}
                      onClick={() => patch(forCategory(x))}
                    >
                      <Icon size={17} />
                      {x}
                    </button>
                  )
                })}
                <button className="all-kinds" aria-expanded={expanded} onClick={() => expand(!expanded)}>
                  {expanded ? '收起' : '更多分类'}
                  <ChevronDown size={14} />
                </button>
              </div>
              {gaming && <GameFilters f={f} patch={patch} />}
              <Applied f={f} patch={patch} reset={reset} />
              {guided && results.length > 0 && nextOptions.length > 0 && (
                <div className="refine">
                  <div>
                    <Sparkles size={17} />
                    {!f.who
                      ? '送给谁呢？'
                      : askBudget
                        ? '预算大概是多少？'
                        : !f.interests.length
                          ? '哪种兴趣更像 TA？'
                          : !f.style
                            ? '更想传达哪种心意？'
                            : '还有想排除的吗？'}
                  </div>
                  {nextOptions.map((s) => (
                    <button key={s} onClick={() => refine(s)}>
                      {s}
                    </button>
                  ))}
                  <button className="clear" onClick={reset}>
                    退出推荐
                  </button>
                </div>
              )}
              {guided && results.length > 0 && (f.interests.length > 0 || f.style) && (
                <div className="match-info">
                  {f.interests.length > 0 && !picks.some((x) => x.shared.length)
                    ? '当前没有直接符合兴趣的款式，以下备选仍满足预算和筛选条件。'
                    : f.style && !picks.some((x) => x.sameStyle)
                      ? '没有同时符合这份心意的款式，已保留其他符合条件的礼物。'
                      : '找到 ' + picks.length + ' 款符合偏好的礼物。'}
                  {pool.length > picks.length && (
                    <button
                      className="link"
                      onClick={() => {
                        includeAll(!moreMatches)
                        more(16)
                      }}
                    >
                      {moreMatches ? '只看推荐' : '再看 ' + (pool.length - picks.length) + ' 款备选'}
                    </button>
                  )}
                </div>
              )}
              {results.length === 0 ? (
                <div className="empty">
                  <SearchX size={43} />
                  <h2>没找到合适的礼物</h2>
                  <p>
                    {f.max === 0
                      ? '想用身边已有的物品准备生日，可以看看不花钱的方案。'
                      : '可以移除上方的一项条件，或让选礼助手重新帮你挑。'}
                  </p>
                  {f.max === 0 && (
                    <button className="link" onClick={() => show('free')}>
                      看不花钱的惊喜方案
                    </button>
                  )}
                  <div className="actions">
                    <button className="outline" onClick={reset}>
                      清空筛选
                    </button>
                    <button className="primary" onClick={start}>
                      帮我选礼物
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid">
                  {results.slice(0, limit).map((item, i) => {
                    const { g, offers } = item
                    const loved = saved.some((x) => x.id === g.id)
                    return (
                      <Card
                        key={g.id}
                        priority={i < 8}
                        item={item}
                        loved={loved}
                        open={() => open({ g, offers })}
                        like={() => save(g, loved ? undefined : offers[0])}
                      />
                    )
                  })}
                </div>
              )}
              {results.length > limit && (
                <button className="load outline" onClick={() => more(limit + 32)}>
                  查看更多礼物
                  <ChevronDown size={17} />
                </button>
              )}
            </section>
          </>
        )}
      </main>
      <footer className="wrap">
        <span>
          <Present size={16} />
          礼物派
        </span>
        <span>AI 示意图 · 商品参考价与活动预算请以实际报价为准</span>
        <button onClick={() => saveCSV(entireLibrary(), '礼物派全库.csv')}>导出全部礼物</button>
        <button onClick={() => show('about')}>数据与隐私</button>
      </footer>
      {up && (
        <button
          className="top-btn icon"
          aria-label="回到顶部"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <ArrowUp size={19} />
        </button>
      )}
      {modal === 'guide' && (
        <Guide
          close={close}
          initial={alternate ? { ...f, q: '', ...parsed } : guided || pool.length ? f : defaults}
          finish={(v) => finish(v, true)}
        />
      )}
      {modal === 'budget' && (
        <BudgetGuide close={close} choose={(v) => finish({ ...defaults, ...v }, false)} />
      )}
      {(modal === 'surprises' || modal === 'free') && (
        <Surprises
          free={modal === 'free'}
          close={close}
          saved={saved}
          add={(ids) => {
            const added = ids
              .filter((id) => !saved.some((x) => x.id === id))
              .map((id) => ({ id, index: 0 }))
            const next = [...added, ...saved]
            update(next)
            notice(
              !persist(next)
                ? '无法写入浏览器，清单仅本次有效'
                : added.length
                  ? '组合已加入清单，保留你此前选择的款式'
                  : '组合已在清单中',
            )
            close()
            goList(true)
          }}
        />
      )}
      {modal === 'about' && <About close={close} />}
      {detail && (
        <Details
          close={close}
          saved={saved.find((x) => x.id === detail.g.id)}
          item={detail}
          save={save}
        />
      )}
      {message && !detail && (
        <div className="toast" role="status">
          <Check size={16} />
          {message}
        </div>
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
