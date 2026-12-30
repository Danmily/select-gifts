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
    if (!g.kind) assert.match(g.source, /^https:\/\/dir\.jd\.com\/guide\//)
    if (g.inspiration) assert.equal(new URL(g.inspiration).protocol, 'https:')
    assert.ok(g.offers.length >= (g.kind || g.id <= 63 ? 2 : 1))
    assert.equal(new Set(g.offers.map((o) => o.sku || o.name)).size, g.offers.length)
    g.offers.forEach((o, i) => {
      assert.ok(o.name && o.price > 0)
      if (i) assert.ok(g.offers[i - 1].price <= o.price)
      if (g.kind === 'experience') {
        assert.equal(new URL(offerUrl(o)).hostname, 'uri.amap.com')
        assert.ok(new URL(offerUrl(o)).searchParams.get('keyword'))
      } else assert.match(offerUrl(o), /^https:\/\/(item|search)\.jd\.com\//)
      if (!g.kind) assert.match(sourceFor(g, o), /^https:\/\/dir\.jd\.com\/guide\//)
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
    { id: 321, index: 0 },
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
