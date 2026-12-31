import { Gamepad2, ArrowUpRight, Monitor, Users, Disc3 } from 'lucide-react'
import {
  type Filters,
  type Gift,
  type Offer,
  platforms,
  playModes,
  steamGuide,
  switchGuide,
  mainlandNotice,
  exchangeGuide,
} from './catalog'
import type { Patch } from './common'

const gameHashes = ['#games', '#steam', '#switch', '#switch2']
export function gameRoute(hash: string) {
  const index = gameHashes.indexOf(hash)
  return index < 0 ? {} : { category: '游戏精选', platform: platforms[index - 1] ?? '' }
}
export const isGameRoute = (hash: string) => gameHashes.includes(hash)
export function gameHash(platform: string) {
  return gameHashes[platforms.indexOf(platform) + 1]
}
export function GameFilters({ f, patch }: { f: Filters; patch: Patch }) {
  return (
    <section className="gaming" aria-label="游戏筛选">
      <div className="game-top">
        <h3>
          <Gamepad2 size={22} />
          一起玩什么？
        </h3>
        <div className="game-platforms">
          {['全部平台', ...platforms].map((p, i) => (
            <button
              key={p}
              aria-pressed={(f.platform || '全部平台') === p}
              onClick={() => patch({ platform: i ? p : '', boxed: p === 'Steam' ? false : f.boxed })}
            >
              {p}
            </button>
          ))}
        </div>
        <details className="game-help">
          <summary>送游戏前先确认</summary>
          <div>
            <p>
              先问常用平台，看看对方的游戏库和愿望单。约好联机时，还要核实双方的游戏版本、会员和手柄。
            </p>
            <p>
              <a href={steamGuide} target="_blank" rel="noreferrer">
                Steam 送礼规则 <ArrowUpRight size={13} />
              </a>
              　把游戏加入购物车，再选择作为礼物购买。跨区能否赠送以结算页为准。怕买重也可以看{' '}
              <a
                href="https://store.steampowered.com/digitalgiftcards/selectgiftcard?l=schinese"
                target="_blank"
                rel="noreferrer"
              >
                Steam 数字礼物卡 ↗
              </a>
              。
            </p>
            <p>
              <a href={switchGuide} target="_blank" rel="noreferrer">
                Switch 版本说明 ↗
              </a>
              　按所售版本列出原版与 Switch 2
              专用游戏。想送实物可选卡带，港服下载价只供收礼人自购参考。国行主机请先查{' '}
              <a href={mainlandNotice} target="_blank" rel="noreferrer">
                网络服务调整公告 ↗
              </a>
              。
            </p>
          </div>
        </details>
      </div>
      <div className="game-modes">
        {playModes.map((s) => (
          <button
            key={s}
            aria-pressed={f.mode === s}
            onClick={() => patch({ mode: f.mode === s ? '' : s })}
          >
            {s}
          </button>
        ))}
        {f.platform !== 'Steam' && (
          <button className="physical" aria-pressed={f.boxed} onClick={() => patch({ boxed: !f.boxed })}>
            <Disc3 size={15} />
            只看实体卡
          </button>
        )}
      </div>
    </section>
  )
}
export function PlayInfo({ g, offer }: { g: Gift; offer: Offer }) {
  const game = g.game!
  return (
    <div className="play-info">
      <p>
        <Users size={15} />
        {game.modes.join(' · ')}
      </p>
      <p>
        <Monitor size={15} />
        {game.systems?.join(' / ') ?? game.platform + ' · ' + (offer.sku ? '实体卡带' : '港服下载版')}
      </p>
      {game.platform === 'Steam' ? (
        <p>先查看对方的游戏库。在 Steam 购物车选赠礼，跨区限制以结算页为准。</p>
      ) : (
        <p>
          {offer.sku
            ? '确认卡带语言、主机型号和配件，联机另查会员要求。'
            : '下载版仅供自购比价。送人可选同款实体卡，或先确认账号地区。'}{' '}
          国行主机请先看
          <a href={mainlandNotice} target="_blank" rel="noreferrer">
            服务公告 ↗
          </a>
          。
        </p>
      )}
    </div>
  )
}
export function GamePrice({ offer }: { offer: Offer }) {
  return (
    <>
      {offer.regular !== undefined &&
        (offer.regular > offer.price
          ? 'Steam 采集时折后 ¥' + offer.price + '，原价 ¥' + offer.regular + '。折扣可能已结束。'
          : 'Steam 采集价，结算前请核对地区与价格。')}
      {offer.hkd && (
        <>
          港服原价 HK${offer.hkd}，按
          <a href={exchangeGuide} target="_blank" rel="noreferrer">
            12 月 30 日中间价
          </a>
          折算，每港元约 0.85445 元人民币。
        </>
      )}
      {offer.sku && '实体卡参考价来自京东。'} 2026 年 12 月整理。配图为 AI 主题示意图。
    </>
  )
}
