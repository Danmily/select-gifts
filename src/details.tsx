import { useState } from 'react'
import {
  ArrowUpRight,
  Check,
  Copy,
  ExternalLink,
  Heart,
  Lightbulb,
  Printer,
  ShoppingBag,
  Trash2,
  Download,
} from 'lucide-react'
import { Dialog, photo } from './common'
import {
  estimate,
  steamGuide,
  switchGuide,
  marketCount,
  sourceFor,
  gifts,
  jdSearch,
  offerUrl,
  price,
  taobao,
  type Gift,
  type Offer,
} from './catalog'
import { PlayInfo, GamePrice } from './gaming'
import { asText, choices, saveCSV, type Favorite } from './list'

export type Detail = { g: Gift; offers: Offer[]; initial?: Offer }
type Save = (g: Gift, o?: Offer) => void
export function Details({
  item,
  saved,
  save,
  close,
}: {
  item: Detail
  saved?: Favorite
  save: Save
  close: () => void
}) {
  const { g, offers } = item
  const [offer, set] = useState(
    item.initial || offers.find((x) => x === g.offers[saved?.index ?? -1]) || offers[0],
  )
  const game = g.game,
    steam = game?.platform === 'Steam'
  const event = g.kind === 'experience'
  const source = sourceFor(g, offer)
  const same = g.offers[saved?.index ?? -1] === offer
  const [all, expand] = useState(false)
  return (
    <Dialog title={g.title} cls="detail" close={close}>
      <div className="detail-photo">
        <img src={photo(g.id)} alt={g.title + '示意图'} />
        <div className="detail-copy">
          <div className="labels">
            {(game ? [game.platform, game.genre] : [g.category, ...g.styles]).map((x) => (
              <span key={x}>{x}</span>
            ))}
          </div>
          <h2>{g.title}</h2>
          <strong className="money">{price(game || !offers.includes(offer) ? [offer] : offers)}</strong>
          <small>{estimate(g, offer)}</small>
          <p>{g.reason}。</p>
          {game && <PlayInfo g={g} offer={offer} />}
          <div className="tip">
            <Lightbulb size={17} />
            {g.tip}
          </div>
        </div>
      </div>
      <div className="variant-panel">
        <div className="row-title">
          <h3>
            {game
              ? '版本与价格'
              : g.kind
                ? '选择预算方案'
                : g.offers.length > 1
                  ? '选一个参考款'
                  : '参考款'}
          </h3>
          {!(g.kind === 'plan' && !source.includes('hua.com')) && (
            <a
              target="_blank"
              rel="noreferrer"
              href={source}
              title={offer.reference ? '京东选购指南' : g.sourceTitle}
            >
              {steam
                ? 'Steam 商店'
                : game
                  ? offer.sku
                    ? '京东来源'
                    : '任天堂香港'
                  : event
                    ? '体验参考'
                    : g.kind
                      ? '花材搭配'
                      : '京东参考来源'}{' '}
              <ExternalLink size={13} />
            </a>
          )}
        </div>
        <div className="variants">
          {(all ? g.offers : offers).map((x) => (
            <button
              key={x.sku || x.name}
              aria-pressed={offer === x}
              onClick={() => set(x)}
              className={offer === x ? 'active' : ''}
            >
              <span className="radio">{offer === x && <Check size={13} />}</span>
              <span>
                {x.name}
                {x.regular && x.regular > x.price && <small>原价 ¥{x.regular} · 采集时折扣</small>}
                {x.hkd && <small>人民币折算 · 自购参考</small>}
                {game && x.sku && <small>实体卡带</small>}
                {!offers.includes(x) && <small>当前筛选外</small>}
              </span>
              <b>¥{x.price}</b>
            </button>
          ))}
        </div>
        {offers.length < g.offers.length && !all && (
          <button onClick={() => expand(true)} className="link more">
            另看 {g.offers.length - offers.length} 个筛选外的款式
          </button>
        )}
        <div className="fine detail-note">
          {game ? (
            <GamePrice offer={offer} />
          ) : g.kind ? (
            '预算由编辑估算，图片为 AI 示意图。请按当地档期、人数或规格询价。'
          ) : (
            '图片为 AI 示意图，具体外观、价格和库存以商家为准。'
          )}
          {event && (
            <a target="_blank" href={source} rel="noreferrer">
              {g.sourceTitle} <ArrowUpRight size={13} />
            </a>
          )}
          {g.inspiration && (
            <a target="_blank" href={g.inspiration} rel="noreferrer">
              {g.inspiration.includes('hua.com') ? '花礼网搭配示例' : '灵感阅读'}{' '}
              <ArrowUpRight size={13} />
            </a>
          )}
          {game && !steam && offer.sku && (
            <a href={g.source} target="_blank" rel="noreferrer">
              任天堂介绍 ↗
            </a>
          )}
          {!g.kind && !game && (
            <a href={jdSearch(g.title)} target="_blank" rel="noreferrer">
              京东比价 <ArrowUpRight size={13} />
            </a>
          )}
        </div>
        <div className="actions detail-actions">
          <button
            className={'outline' + (same ? ' love' : '')}
            onClick={() => save(g, same ? undefined : offer)}
          >
            <Heart size={18} fill={same ? 'currentColor' : 'none'} />
            {same ? '移出清单' : saved ? '更新清单' : '加入清单'}
          </button>
          <a
            className="outline"
            href={
              steam
                ? steamGuide
                : game
                  ? offer.hkd
                    ? jdSearch(game.platform + ' ' + g.title + ' 实体卡带')
                    : switchGuide
                  : event
                    ? source
                    : taobao(g.kind ? g.title : offer.name)
            }
            target="_blank"
            rel="noreferrer"
          >
            {steam
              ? '赠礼说明'
              : game
                ? offer.hkd
                  ? '搜卡带'
                  : '版本说明'
                : event
                  ? '看案例'
                  : '淘宝比价'}
            <ArrowUpRight size={15} />
          </a>
          <a className="primary" href={offerUrl(offer)} target="_blank" rel="noreferrer">
            <ShoppingBag size={17} />
            {steam
              ? '去 Steam'
              : offer.hkd
                ? '任天堂'
                : event
                  ? '地图找店'
                  : offer.sku
                    ? '去京东看看'
                    : '京东搜索'}
          </a>
        </div>
      </div>
    </Dialog>
  )
}
type ListProps = {
  entries: Favorite[]
  save: Save
  open: (i: Detail) => void
  home: () => void
  notice: (msg: string) => void
}
export function MyList({ entries, save, open, home, notice }: ListProps) {
  const items = choices(entries)
  const [manual, show] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(asText(items))
      notice('清单和商品链接已复制')
    } catch {
      show(true)
    }
  }
  return (
    <section className="list-page">
      <div className="list-head">
        <div>
          <h1>
            我的清单 <span>{items.length}</span>
          </h1>
          <p>保存在当前浏览器中，换设备前可以先导出。</p>
        </div>
        {items.length > 0 && (
          <div className="actions">
            <button className="outline" onClick={() => saveCSV(items)}>
              <Download size={17} />
              导出 CSV
            </button>
            <button className="outline" onClick={() => window.print()}>
              <Printer size={17} />
              打印
            </button>
            <button className="primary" onClick={copy}>
              <Copy size={17} />
              复制分享
            </button>
          </div>
        )}
      </div>
      {items.length === 0 ? (
        <div className="empty">
          <Heart size={39} />
          <h2>还没收藏礼物</h2>
          <p>点礼物右上角的爱心，喜欢的礼物就会出现在这里。</p>
          <button className="primary" onClick={home}>
            去发现礼物
          </button>
        </div>
      ) : (
        <>
          <div className="list-total">
            <span>清单预估合计</span>
            <strong>¥{Math.round(items.reduce((sum, x) => sum + x.offer.price, 0) * 100) / 100}</strong>
            <small>
              {items.some((x) => !!x.g.kind) ? '含筹备或体验预算，需另询价' : '每款按所选型号计一件'}
            </small>
          </div>
          {items.map(({ g, offer }) => (
            <article key={g.id} className="saved-row">
              <button
                className="saved-info"
                onClick={() => open({ g, offers: g.offers, initial: offer })}
              >
                <img src={photo(g.id)} alt={g.title} />
                <div>
                  <h3>
                    {g.title}
                    {(g.game || g.kind) && <small> · {estimate(g, offer)}</small>}
                  </h3>
                  <p>{g.reason}</p>
                  <span className="print-only">{offer.name}</span>
                </div>
              </button>
              <select
                aria-label={g.title + '型号'}
                value={g.offers.indexOf(offer)}
                onChange={(e) => save(g, g.offers[+e.target.value])}
              >
                {g.offers.map((x, i) => (
                  <option key={i} value={i}>
                    {x.name}
                  </option>
                ))}
              </select>
              <strong>¥{offer.price}</strong>
              <a target="_blank" href={offerUrl(offer)} rel="noreferrer">
                {offer.regular
                  ? 'Steam'
                  : offer.hkd
                    ? '任天堂'
                    : g.kind === 'experience'
                      ? '找场地'
                      : offer.sku
                        ? '去京东'
                        : '搜同款'}
                <ArrowUpRight size={15} />
              </a>
              <button className="icon" aria-label={'移除' + g.title} onClick={() => save(g)}>
                <Trash2 size={18} />
              </button>
            </article>
          ))}
          <button className="outline continue" onClick={home}>
            继续选礼物
          </button>
        </>
      )}
      {manual && (
        <Dialog title="复制分享" close={() => show(false)}>
          <div className="modal-pad">
            <h2>复制分享</h2>
            <p>浏览器限制了自动复制，请选中下方文字复制。</p>
            <textarea
              readOnly
              rows={10}
              value={asText(items)}
              onFocus={(e) => e.target.select()}
              aria-label="清单内容"
            />
          </div>
        </Dialog>
      )}
    </section>
  )
}
export function About({ close }: { close: () => void }) {
  return (
    <Dialog title="数据与隐私" close={close}>
      <div className="modal-pad about">
        <h2>数据与隐私</h2>
        <h4>价格从哪里来？</h4>
        <p>
          共 {gifts.length} 个方向，含 {marketCount} 条京东、Steam 及任天堂商品参考记录和{' '}
          {gifts.filter((g) => g.kind).length} 个按预算策划的方向。2026 年 12 月整理。Steam
          价包含采集时折扣，港服下载版按人民币折算。价格区间取当前匹配款的最低与最高值。体验与筹备预算是编辑估算，详情中的网站和报道供了解项目，实际收费请咨询商家。
        </p>
        <h4>为什么推荐给我？</h4>
        <p>
          按关系、品类、关键词、预算和排除项筛选，再按兴趣和心意排序。性别选填，只用于同等条件下调整顺序。示例图片由
          AI 生成，颜色与包装请以商家为准。
        </p>
        <h4>我的信息存在哪？</h4>
        <p>
          选礼助手使用本地关键词规则，收藏留在当前浏览器。只有主动打开外部商品页或搜索页时才会访问电商平台。
        </p>
      </div>
    </Dialog>
  )
}
