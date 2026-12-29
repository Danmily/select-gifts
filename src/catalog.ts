import data from './gifts.json'

export type Offer = { name: string; price: number; sku?: string }
export type Gift = {
  id: number
  title: string
  category: string
  recipients: string[]
  audience: string
  interests: string[]
  styles: string[]
  flags: string[]
  reason: string
  tip: string
  keywords: string
  offers: Offer[]
  source: string
  sourceTitle: string
}
export const gifts: Gift[] = data
export const categories = [
  '全部',
  '数码科技',
  '香氛个护',
  '居家生活',
  '时尚配饰',
  '美食茶饮',
  '运动户外',
  '兴趣玩乐',
]
export const recipients = ['伴侣', '好友', '家人长辈', '同事同学', '孩子', '自己']
export const genders = ['女生', '男生']
export const interests = [
  '摄影记录',
  '音乐影音',
  '美妆香氛',
  '运动健身',
  '咖啡茶饮',
  '手作拼搭',
  '家居布置',
  '游戏数码',
  '穿搭配饰',
  '旅行户外',
  '阅读书写',
  '美食甜点',
  '日常通勤',
  '潮玩收藏',
]
export const styles = ['实用', '浪漫', '有趣', '纪念']
export const flags = ['香味', '食品', '电子', '尺寸', '易碎', '动手']
export const budgets = [
  { min: 0, max: 49.99, label: '50 元以下', note: '小份心意，适合和同事、同学分享' },
  { min: 50, max: 99.99, label: '50–99 元', note: '选一件对方每天都会用的小物' },
  { min: 100, max: 299.99, label: '100–299 元', note: '从兴趣入手，送一套入门装备' },
  { min: 300, max: 499.99, label: '300–499 元', note: '给常用好物升个级，或准备一件纪念品' },
  { min: 500, max: 999.99, label: '500–999 元', note: '送给亲近的人，先打听喜欢的型号' },
  { min: 1000, max: null, label: '1,000 元及以上', note: '一起确认配置和保修，给配件留点预算' },
]
export type Range = { min: number; max: number | null }
export type Filters = Range & {
  who: string
  gender: string
  category: string
  q: string
  interests: string[]
  style: string
  avoid: string[]
  sort: string
}
export const defaults: Filters = {
  min: 0,
  max: null,
  who: '',
  gender: '',
  category: '全部',
  q: '',
  interests: [],
  style: '',
  avoid: [],
  sort: '综合推荐',
}
export function budgetLabel(r: Range) {
  if (r.max === null && !r.min) return '全部预算'
  return (
    budgets.find((b) => b.min === r.min && b.max === r.max)?.label ??
    (r.max === null ? '¥' + r.min + ' 起' : r.min ? '¥' + r.min + '–' + r.max : '¥' + r.max + ' 以内')
  )
}
export const inBudget = (offer: Offer, r: Range) =>
  offer.price >= r.min && (r.max === null || offer.price <= r.max)
export const jdSearch = (name: string) =>
  'https://search.jd.com/Search?enc=utf-8&keyword=' + encodeURIComponent(name)
export const offerUrl = (o: Offer) =>
  o.sku ? 'https://item.jd.com/' + o.sku + '.html' : jdSearch(o.name)
export const taobao = (name: string) => 'https://s.taobao.com/search?q=' + encodeURIComponent(name)
export const amount = (p: number) => String(Math.round(p * 100) / 100)
export const price = (offers: Offer[]) => {
  const prices = offers.map((x) => x.price)
  const min = Math.min(...prices),
    max = Math.max(...prices)
  return '¥' + amount(min) + (min !== max ? ' – ' + amount(max) : '')
}
export const toggle = <T>(items: T[], item: T) =>
  items.includes(item) ? items.filter((x) => x !== item) : [...items, item]

const normalize = (s: string) => s.toLowerCase().replace(/\s/g, '')
function matchingOffers(g: Gift, f: Filters) {
  const keywords = f.q.trim().split(/\s+/).map(normalize)
  const text = normalize([g.title, g.category, ...g.interests, g.keywords, ...g.styles].join(' '))
  const matches = g.offers.filter((o) =>
    keywords.every((k) => text.includes(k) || normalize(o.name).includes(k)),
  )
  return matches.filter((o) => inBudget(o, f))
}
export function select(f: Filters, collection = gifts) {
  const results = collection.flatMap((g) => {
    if (f.category !== '全部' && g.category !== f.category) return []
    if (f.who && f.who !== '自己' && !g.recipients.includes(f.who)) return []
    if (f.avoid.some((x) => g.flags.includes(x))) return []
    const offers = matchingOffers(g, f)
    if (!offers.length) return []
    const shared = f.interests.filter((x) => g.interests.includes(x))
    const sameStyle = !!f.style && g.styles.includes(f.style)
    // Preferences change rank, not access to a category. Gender is a tie breaker only.
    const score =
      shared.length * 10 + (sameStyle ? 4 : 0) + (f.gender && g.audience === f.gender ? 1 : 0)
    return [{ g, offers, score, shared, sameStyle }]
  })
  return results.sort((a, b) =>
    f.sort === '价格从低到高'
      ? a.offers[0].price - b.offers[0].price
      : f.sort === '价格从高到低'
        ? b.offers.at(-1)!.price - a.offers.at(-1)!.price
        : b.score - a.score,
  )
}
export type Result = ReturnType<typeof select>[number]
export function shortlist(pool: Result[], f: Filters) {
  const matches = f.interests.length ? pool.filter((x) => x.shared.length) : pool
  const relevant = matches.length ? matches : pool
  const styled = f.style ? relevant.filter((x) => x.sameStyle) : []
  return styled.length ? styled : relevant
}
const relationWords = [
  /女友|男友|对象|女朋友|男朋友|老婆|老公|伴侣|爱人|恋人/,
  /闺蜜|兄弟|朋友|好友|姐妹|哥们/,
  /长辈|爸|妈|父亲|母亲|奶奶|爷爷|家人|外婆|外公/,
  /同事|同学|老师|同桌|领导|室友/,
  /小朋友|小孩|孩子|儿子|女儿|儿童|宝宝/,
  /自己|本人/,
]
const interestWords: Record<string, RegExp> = {
  摄影记录: /摄影|相机|拍照|拍立得|照片/,
  音乐影音: /听歌|音乐|耳机|音[响箱]|追剧|电影|唱歌/,
  美妆香氛: /护肤|化妆|美妆|香水|香氛|香薰|口红/,
  运动健身: /爱运动|运动|打球|跑步|骑行|健身|瑜伽/,
  咖啡茶饮: /咖啡|茶|手冲/,
  手作拼搭: /画画|积木|搭建|拼装|手工|手作|拼图|乐高/,
  家居布置: /宅家|装饰|家居|绿植|布置|租房/,
  游戏数码: /游戏|数码|键盘|电竞|电脑/,
  穿搭配饰: /穿搭|时尚|饰[物品]|首饰|项链|包包/,
  旅行户外: /露营|旅行|旅游|徒步|爬山|户外/,
  阅读书写: /读书|看书|阅读|钢笔|手账|写字/,
  美食甜点: /美食|吃货|甜[品点食]|零食|巧克力|饼干|蛋糕/,
  日常通勤: /通勤|上班|工作|办公/,
  潮玩收藏: /公仔|收藏|玩偶|娃娃|潮玩/,
}
// Local rules are deliberately small. Parsed preferences are always editable.
export function parseWish(text: string): Partial<Filters> {
  const out: Partial<Filters> = {}
  const avoid: string[] = []
  const positive = text.replace(
    /(?:不要|别送|不喜欢|不想要|不爱|不能吃|排除|不送|避开)(香味|香水|香薰|香氛|食品|零食|吃的|电子产品|电子|数码|易碎品?|尺码|尺寸|手工|动手)/g,
    (_, word: string) => {
      avoid.push(
        /香/.test(word)
          ? '香味'
          : /食|吃/.test(word)
            ? '食品'
            : /电子|数码/.test(word)
              ? '电子'
              : /尺/.test(word)
                ? '尺寸'
                : /易碎/.test(word)
                  ? '易碎'
                  : '动手',
      )
      return ''
    },
  )
  if (avoid.length) out.avoid = [...new Set(avoid)]
  const who = relationWords.findIndex((re) => re.test(positive.replace(/小朋友/g, '孩子')))
  if (who >= 0) out.who = recipients[who]
  if (/女|老婆|妈|奶奶|外婆|闺蜜|母亲|姐妹|她/.test(positive)) out.gender = '女生'
  else if (/男|老公|爸|爷爷|外公|兄弟|父亲|儿子|他/.test(positive)) out.gender = '男生'
  const digits: Record<string, number> = {
    一: 1,
    二: 2,
    两: 2,
    三: 3,
    四: 4,
    五: 5,
    六: 6,
    七: 7,
    八: 8,
    九: 9,
  }
  const value = positive
    .replace(/\s|(?<=\d)[,，](?=\d{3}\b)/g, '')
    .replace(/([一二两三四五六七八九])([十百千])/g, (_, n, u) =>
      String(digits[n] * (u === '千' ? 1000 : u === '百' ? 100 : 10)),
    )
    .replace(/(\d+(?:\.\d+)?)[kK千]/g, (_, x) => String(Number(x) * 1000))
    .replace(/\d+(?:[-~到至]\d+)?(?:周岁|岁|周年|年级|月|号|人|天|年|片|寸)/g, '')
  const range = value.match(/(\d+(?:\.\d+)?)元?[-~—–到至](\d+(?:\.\d+)?)/)
  const single =
    value.match(/(?:预算|限价|不超[过]?|¥|￥)(\d+(?:\.\d+)?)/)?.slice(1) ??
    value.match(/\d+(?:\.\d+)?(?=元|块|以内|以下|以上|左右|起|预算)/) ??
    value.match(/(?:^|[,，。])([0-9]+(?:\.\d+)?)(?:$|[,，。])/)?.slice(1)
  if (range && +range[1] <= +range[2]) {
    out.min = +range[1]
    out.max = +range[2]
  } else if (single) {
    const from = /\d+元?(以上|起)/.test(value)
    out.min = from ? Number(single[0]) : 0
    out.max = from ? null : Number(single[0])
  }
  const selected = interests.filter((k) => interestWords[k].test(positive))
  if (selected.length) out.interests = selected
  const product = positive.match(
    /拍立得|相机|香水|积木|杯子|投影仪|手表|耳机|蓝牙音箱|音箱|键盘|围巾|咖啡|茶叶|巧克力|口红|剃须刀|手链|羽毛球|瑜伽垫|背包|钢笔|项链|蛋糕|拼图|护手霜|鲜花|手账/,
  )
  if (product && /想[找买要送]|要买|找一|推荐|只要|只看|买一|送一/.test(positive)) out.q = product[0]
  const style = styles.find((s) => positive.includes(s))
  if (style) out.style = style
  return out
}
