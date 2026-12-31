import { sourceFor, estimate, gifts, offerUrl, type Gift, type Offer } from './catalog'

export const key = 'gift-party-list-v1'
export type Favorite = { id: number; index: number }
export type Choice = { g: Gift; offer: Offer }
export function choices(entries: Favorite[]): Choice[] {
  return entries.flatMap((e) => {
    const g = gifts.find((g) => g.id === e.id)
    return g?.offers[e.index] ? [{ g, offer: g.offers[e.index] }] : []
  })
}
export function loadList(): Favorite[] {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || '[]')
    if (!Array.isArray(raw)) return []
    const seen = new Set<number>()
    return raw.flatMap((e) => {
      if (!e || seen.has(e.id)) return []
      const gift = gifts.find((x) => x.id === e.id)
      const index = gift?.offers.findIndex((o) => (o.sku || o.name) === e.variant) ?? -1
      if (index < 0) return []
      seen.add(e.id)
      return [{ id: e.id, index }]
    })
  } catch {
    return []
  }
}
export function persist(items: Favorite[]) {
  // The price order can change when the catalog is refreshed.
  const records = choices(items).map(({ g, offer }) => ({ id: g.id, variant: offer.sku || offer.name }))
  try {
    localStorage.setItem(key, JSON.stringify(records))
    return true
  } catch {
    return false
  }
}
export const asText = (items: Choice[]) =>
  [
    '我的生日礼物清单',
    ...items.map(
      ({ g, offer }, i) =>
        i +
        1 +
        '. ' +
        g.title +
        ' · ' +
        offer.name +
        ' · ' +
        estimate(g, offer) +
        ' ¥' +
        offer.price +
        '\n' +
        (g.game ? [g.game.platform, g.game.genre, ...g.game.modes].join(' · ') + '\n' : '') +
        g.reason +
        '\n' +
        offerUrl(offer) +
        '\n' +
        g.tip +
        (g.kind === 'experience' ? '\n体验参考 ' + g.source : ''),
    ),
    '商品与游戏为采集时参考价，港服金额已折算为人民币，筹备与体验费用为估算。请在购买前确认。',
  ].join('\n\n')
export function toCSV(items: Choice[]) {
  const rows = [
    [
      '礼物',
      '品类',
      '型号或方案',
      '价格类型',
      '金额（元）',
      '推荐理由',
      '选购提醒',
      '购买或搜索',
      '参考来源',
      '礼物编号',
      '适合关系',
      '兴趣',
      '心意',
      '留意事项',
      '示意图',
      '延伸阅读',
      '游戏平台',
      '玩法',
      '系统',
      'Steam 原价（元）',
      '港服原价（港元）',
    ],
    ...items.map(({ g, offer }) => [
      g.title,
      g.category,
      offer.name,
      estimate(g, offer),
      offer.price,
      g.reason,
      g.tip,
      offerUrl(offer),
      sourceFor(g, offer),
      g.id,
      g.recipients.join('、'),
      g.interests.join('、'),
      g.styles.join('、'),
      g.flags.join('、'),
      'https://danmily.github.io/select-gifts/images/' + g.id + '.webp',
      g.inspiration ?? '',
      g.game?.platform ?? '',
      g.game?.modes.join('、') ?? '',
      g.game?.systems?.join('、') ?? '',
      offer.regular ?? '',
      offer.hkd ?? '',
    ]),
  ]
  return rows
    .map((r) => r.map((x) => '"' + String(x).replaceAll('"', '""') + '"').join(','))
    .join('\r\n')
}
export const entireLibrary = () => gifts.flatMap((g) => g.offers.map((offer) => ({ g, offer })))
export function saveCSV(items: Choice[], name = '生日礼物清单.csv') {
  const data = toCSV(items)
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob(['\uFEFF', data], { type: 'text/csv;charset=utf-8' }))
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
