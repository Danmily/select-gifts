import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  budgets,
  categories,
  defaults,
  gifts,
  inBudget,
  offerUrl,
  sourceFor,
  marketCount,
  parseWish,
  recipients,
  select,
  shortlist,
  interests,
} from '../src/catalog'
import { asText, choices } from '../src/list'

test('所有礼物有图、理由、提示、来源与按价格排序的型号', () => {
  assert.equal(new Set(gifts.map((x) => x.id)).size, gifts.length)
  for (const g of gifts) {
    const bytes = readFileSync('public/images/' + g.id + '.webp')
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP')
    assert.ok(g.reason && g.tip && g.title)
    assert.ok(categories.includes(g.category))
    assert.ok(g.recipients.every((x) => recipients.includes(x)))
    assert.ok(g.interests.every((x) => interests.includes(x)))
    assert.ok(g.sourceTitle.trim())
    assert.equal(new URL(g.source).protocol, 'https:')
    if (!g.kind && !g.game) assert.match(g.source, /^https:\/\/dir\.jd\.com\/guide\//)
    if (g.inspiration) assert.equal(new URL(g.inspiration).protocol, 'https:')
    assert.ok(g.offers.length >= (g.kind || g.id <= 63 ? 2 : 1))
    assert.equal(new Set(g.offers.map((o) => o.sku || o.name)).size, g.offers.length)
    g.offers.forEach((o, i) => {
      assert.ok(o.name && o.price > 0)
      if (i) assert.ok(g.offers[i - 1].price <= o.price)
      if (g.game && !o.sku) {
        const steam = g.game.platform === 'Steam'
        assert.equal(new URL(offerUrl(o)).hostname, steam ? 'store.steampowered.com' : 'ec.nintendo.com')
        assert.equal(offerUrl(o), g.source)
        if (steam) assert.ok(o.regular && o.regular >= o.price)
        else assert.equal(o.price, Math.round(o.hkd! * 0.85445 * 100) / 100)
      } else if (g.kind === 'experience') {
        assert.equal(new URL(offerUrl(o)).hostname, 'uri.amap.com')
        assert.ok(new URL(offerUrl(o)).searchParams.get('keyword'))
      } else assert.match(offerUrl(o), /^https:\/\/(item|search)\.jd\.com\//)
      if (!g.kind && (!g.game || o.sku))
        assert.match(sourceFor(g, o), /^https:\/\/dir\.jd\.com\/guide\//)
    })
  }
})
test('全库价格均落入且仅落入一个预算段', () => {
  for (const x of gifts.flatMap((g) => g.offers)) {
    assert.equal(budgets.filter((b) => inBudget(x, b)).length, 1)
  }
  for (const b of budgets) assert.ok(select({ ...defaults, ...b }).length)
  for (const [i, price] of [49.99, 50, 100, 300, 500, 1000].entries())
    assert.equal(
      budgets.findIndex((b) => inBudget({ price, name: '' }, b)),
      i,
    )
})
test('预算查型号，不能只匹配最低至最高价间的空档', () => {
  assert.equal(select({ ...defaults, q: '拍立得', min: 520, max: 620 }).length, 0)
  assert.deepEqual(
    select({ ...defaults, q: '拍立得', max: 499 })[0].offers.map((o) => o.price),
    [499],
  )
  assert.equal(select({ ...defaults, q: 'mini 12', max: 500 }).length, 0)
  assert.equal(select({ ...defaults, max: 0 }).length, 0)
})
test('一句话可同时识别对象、年龄之外的预算、偏好和排除项', () => {
  const f = parseWish('送给25岁的男朋友，预算三百元，喜欢听歌和跑步，不要香水')
  assert.deepEqual(f, {
    who: '伴侣',
    gender: '男生',
    max: 300,
    min: 0,
    avoid: ['香味'],
    interests: ['音乐影音', '运动健身'],
  })
  assert.equal(parseWish('给小朋友挑 100-200 元礼物').who, '孩子')
  assert.equal(parseWish('给闺蜜，1.5k以内').max, 1500)
  assert.equal(parseWish('想买耳机，预算200至500元').q, '耳机')
  assert.equal(parseWish('家人长辈 100-300').min, 100)
  assert.equal(parseWish('给妈妈，50岁，喜欢喝茶').max, undefined)
})
test('关系、排除和品类同时生效，改变性别不会隐藏任何礼物', () => {
  for (const who of recipients) {
    const f = { ...defaults, who, max: 300, avoid: ['香味', '食品'] }
    const r = select(f)
    assert.ok(r.length)
    assert.ok(
      r.every(
        (x) => x.offers.every((o) => o.price <= 300) && x.g.flags.every((y) => !f.avoid.includes(y)),
      ),
    )
    assert.equal(r.length, select({ ...f, gender: '女生' }).length)
    assert.equal(r.length, select({ ...f, gender: '男生' }).length)
  }
  assert.ok(select({ ...defaults, category: '数码科技' }).every((x) => x.g.category === '数码科技'))
})
test('推荐优先匹配兴趣，低预算无匹配时仍不超支', () => {
  const f = { ...defaults, who: '伴侣', interests: ['音乐影音'], style: '实用', max: 300 }
  const picks = shortlist(select(f), f)
  assert.ok(picks.length && picks.every((x) => x.shared.length && x.sameStyle))
  const low = { ...f, max: 25 }
  const alt = shortlist(select(low), low)
  assert.ok(alt.length && alt.every((x) => !x.shared.length && x.offers.every((o) => o.price <= 25)))
})
test('导出使用收藏时的具体型号、商品链接，丢弃不存在的记录', () => {
  const records = choices([
    { id: 1, index: 1 },
    { id: 99999, index: 0 },
    { id: 1, index: -1 },
  ])
  assert.equal(records.length, 1)
  assert.ok(asText(records).includes('¥659'))
  assert.ok(asText(records).includes(offerUrl(gifts[0].offers[1])))
})

test('花材、预约、手作和宠物能按场景找到，保留价格类型和出处', () => {
  assert.ok(gifts.length >= 255 && marketCount >= 800)
  for (const category of categories.slice(1)) assert.ok(gifts.some((g) => g.category === category))
  for (const [wish, id] of [
    ['给妈妈送花，100元以内', 66],
    ['给闺蜜想送向日葵，预算150元', 65],
    ['送女朋友一节双人陶艺课，200以内', 80],
    ['朋友喜欢拼豆', 119],
    ['家里养猫，想买猫爬架', 224],
  ] as const) {
    const f = { ...defaults, ...parseWish(wish) }
    assert.ok(
      shortlist(select(f), f).some((r) => r.g.id === id),
      wish,
    )
  }
  const text = asText(
    choices([
      { id: 80, index: 0 },
      { id: 98, index: 1 },
      { id: 66, index: 1 },
    ]),
  )
  for (const word of ['体验预算', '筹备预算', '参考价', 'huodong.com', 'uri.amap.com', 'item.jd.com'])
    assert.ok(text.includes(word))
  assert.ok(
    select({ ...defaults, category: '鲜花绿植', avoid: ['香味'] }).every(
      (x) => !x.g.flags.includes('香味'),
    ),
  )
})

test('游戏按平台和玩法筛选，实体卡与港服数字版分开', () => {
  const game = { ...defaults, category: '游戏精选' }
  assert.equal(select(game).length, 32)
  for (const [platform, n] of [
    ['Steam', 16],
    ['Switch', 14],
    ['Switch 2', 2],
  ] as const) {
    const results = select({ ...game, platform })
    assert.equal(results.length, n)
    assert.ok(results.every((x) => x.g.game?.platform === platform))
  }
  const cards = select({ ...game, boxed: true })
  assert.equal(cards.length, 11)
  assert.ok(cards.every((x) => x.offers.every((o) => o.sku)))
  assert.ok(select({ ...game, mode: '同屏双人' }).every((x) => x.g.game?.modes.includes('同屏双人')))
  assert.ok(!select({ ...game, mode: '同屏双人' }).some((x) => x.g.id === 283))
  assert.equal(
    select({ ...game, platform: 'Switch', q: '马力欧赛车', boxed: true, min: 280, max: 282 }).length,
    0,
  )
  assert.equal(select({ ...game, platform: 'Switch', q: '马力欧赛车', min: 280, max: 282 }).length, 1)
})
test('助手区分游戏、主机型号、外设和自驾，数字 2 不会混进预算', () => {
  const wish = parseWish('送男朋友，100元以内的Steam双人游戏')
  assert.equal(wish.platform, 'Steam')
  assert.equal(wish.mode, '同屏双人')
  const offers = select({ ...defaults, ...wish })
  assert.ok(
    offers.length && offers.every((x) => x.g.game?.platform === 'Steam' && x.offers[0].price <= 100),
  )
  const ns = parseWish('Switch 2 500元以内')
  assert.equal(ns.max, 500)
  assert.equal(ns.platform, 'Switch 2')
  assert.ok(select({ ...defaults, ...parseWish('想给朋友买Switch手柄') }).some((x) => x.g.id === 290))
  assert.equal(parseWish('喜欢开车自驾').category, '汽车出行')
})

test('平台搜索支持中英文连写和 NS 简写，普通预算不被当成机型', () => {
  for (const q of ['Steam游戏', 'steam双人游戏', 'Switch 2游戏', 'NS2', 'NS 游戏']) {
    const result = select({ ...defaults, q })
    assert.ok(result.length, q)
    assert.ok(
      result.every(
        (x) =>
          x.g.game?.platform === (q.includes('2') ? 'Switch 2' : /^steam/i.test(q) ? 'Steam' : 'Switch'),
      ),
      q,
    )
  }
  assert.equal(parseWish('Switch 200元以内').max, 200)
  assert.equal(parseWish('Switch 200元以内').platform, 'Switch')
})
