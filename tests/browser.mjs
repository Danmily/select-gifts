import { chromium } from 'playwright-core'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || 'chrome',
  headless: true,
})
const failures = []
const shots = 'test-results'
await fs.mkdir(shots, { recursive: true })
try {
  for (const [width, file] of [
    [1366, 'dist/index.html'],
    [390, 'release/select-gifts.html'],
    [320, 'release/select-gifts.html'],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 320 ? 650 : 900 },
      reducedMotion: 'reduce',
      acceptDownloads: true,
    })
    page.setDefaultTimeout(20000)
    page.on('pageerror', (err) => failures.push(err.message))
    page.on('console', (msg) => {
      if (msg.type() === 'error') failures.push(msg.text().slice(0, 120))
    })
    page.on('request', (req) => {
      if (/^https?:/.test(req.url())) failures.push('Unexpected external request')
    })
    const one = (s) => page.locator(s).first()
    const press = async (text) => page.getByRole('button', { name: text, exact: true }).first().click()
    const shot = async (name) => {
      await page.evaluate(() =>
        Promise.all(
          [...document.images]
            .filter((i) => i.getBoundingClientRect().top < innerHeight)
            .map((i) => i.decode()),
        ),
      )
      assert.ok(
        await page.evaluate(
          () =>
            document.body.scrollWidth <= innerWidth &&
            [...document.querySelectorAll('dialog')].every((d) => d.scrollWidth <= d.clientWidth + 1),
        ),
        'Overflow on ' + name + ' ' + width,
      )
      await page.screenshot({ path: shots + '/' + width + '-' + name + '.png' })
    }
    await page.goto(pathToFileURL(resolve(file)).href)
    await one('.grid').waitFor()
    await shot('home')
    await press('全部预算')
    await page.getByLabel('只看有商品参考价的礼物').check()
    await page.keyboard.press('Escape')
    assert.match(await one('.section-name').innerText(), /291/)
    await press('清空筛选')
    await press('帮我选礼物')
    await shot('guide')
    await one('.wish input').fill('送男朋友，300元以内，喜欢听歌，不要香水')
    await press('识别需求')
    await press('实用')
    await one('dialog .actions .primary').click()
    assert.equal(await one('h2').innerText(), '为你推荐')
    assert.ok((await page.locator('.card').count()) >= 2)
    assert.match(await one('.applied').innerText(), /300/)
    await shot('recommend')
    await page.locator('.card .show').filter({ hasText: '头戴式降噪耳机' }).first().click()
    assert.equal(await page.locator('.variants button').count(), 2)
    await page.locator('.variants button').last().click()
    assert.match(await one('dialog .primary').getAttribute('href'), /^https:\/\/item.jd.com\/\d+.html/)
    await shot('detail')
    await press('加入清单')
    await page.keyboard.press('Escape')
    await one('.my-list').click()
    await page.reload()
    assert.match(await one('.list-total').innerText(), /283.9/)
    await one('select').selectOption('0')
    assert.match(await one('.list-total').innerText(), /247.55/)
    await shot('list')
    const pending = page.waitForEvent('download')
    await press('导出 CSV')
    const csv = await fs.readFile(await (await pending).path(), 'utf8')
    assert.match(csv, /Fit900NB/)
    assert.match(csv, /https:\/\/item.jd.com/)
    await one('.saved-row .icon').click()
    assert.equal(await page.locator('.saved-row').count(), 0)
    await press('发现礼物')
    await press('选礼助手')
    await press('同事同学')
    await press('下一步')
    await page.getByLabel('最高价').fill('50')
    await press('下一步')
    await press('咖啡茶饮')
    await press('下一步')
    await press('食品')
    await one('.guide .actions .primary').click()
    assert.ok((await page.locator('.card').count()) >= 1)
    assert.match(await one('.applied').innerText(), /50/)
    await press('退出推荐')
    await press('惊喜方案')
    await shot('surprises')
    await press('不花钱')
    assert.equal(await page.locator('.idea').count(), 3)
    await one('.idea-head').click()
    const planPending = page.waitForEvent('download')
    await press('下载步骤')
    assert.match(await fs.readFile(await (await planPending).path(), 'utf8'), /生日电台/)
    await page.locator('dialog').getByRole('button', { name: '全部', exact: true }).click()
    await one('.idea-head').click()
    await shot('steps')
    await press('组合加入清单')
    assert.equal(await page.locator('.saved-row').count(), 2)
    await press('发现礼物')
    await press('游戏精选')
    await press('Steam')
    assert.equal(await page.locator('.card').count(), 16)
    await press('同屏双人')
    await shot('games')
    await page.locator('.card .show').filter({ hasText: '双人成行' }).first().click()
    assert.match(
      await one('dialog .primary').getAttribute('href'),
      /store.steampowered.com\/app\/1426210/,
    )
    await shot('steam')
    await press('加入清单')
    await page.keyboard.press('Escape')
    await press('同屏双人')
    await press('Switch 2')
    assert.equal(await page.locator('.card').count(), 2)
    await press('Switch')
    await press('只看实体卡')
    await page.locator('.card .show').filter({ hasText: '赛车' }).first().click()
    assert.match(await one('dialog .primary').getAttribute('href'), /item.jd.com/)
    await one('dialog .more').click()
    await page.locator('.variants button').filter({ hasText: '港服' }).first().click()
    assert.match(await one('dialog .primary').getAttribute('href'), /ec.nintendo.com/)
    await shot('switch')
    await page.keyboard.press('Escape')
    await press('鲜花绿植')
    assert.ok((await page.locator('.card').count()) >= 16)
    if (width < 880) await press('更多分类')
    await press('萌宠好物')
    assert.equal(await page.locator('.card').count(), 8)
    await press('约会体验')
    await one('.card .show').click()
    assert.match(await one('dialog .primary').getAttribute('href'), /^https:\/\/uri.amap.com/)
    await shot('experience')
    await press('加入清单')
    await page.keyboard.press('Escape')
    await one('.my-list').click()
    const mixed = page.waitForEvent('download')
    await press('导出 CSV')
    const costs = await fs.readFile(await (await mixed).path(), 'utf8')
    for (const keyword of [
      '体验预算',
      '筹备预算',
      '参考价',
      'uri.amap.com',
      'store.steampowered.com',
      '同屏双人',
    ])
      assert.ok(costs.includes(keyword))
    await press('发现礼物')
    await press('数码科技')
    await press('全部预算')
    await page.getByLabel('最低价').fill('500')
    await page.getByLabel('最高价').fill('499')
    await press('应用')
    await one('.error').waitFor()
    await page.getByLabel('最低价').fill('499')
    await press('应用')
    assert.equal(await one('.card .money').innerText(), '¥499')
    await press('清空筛选')
    await press('送给谁')
    await press('家人长辈')
    await press('完成')
    await press('综合推荐')
    await press('价格从低到高')
    const prices = await page.locator('.card .money').allInnerTexts()
    assert.ok(+prices[0].slice(1).split(' ')[0] <= +prices[1].slice(1).split(' ')[0])
    await press('发现礼物')
    await one('[role=search] input').fill('不存在的礼物')
    await one('.empty').waitFor()
    await one('[role=search] input').fill('富士')
    assert.equal(await page.locator('.card').count(), 1)
    await press('清空搜索')
    await press('预算指南')
    await shot('budget')
    await page.locator('.budget-rows button').last().click()
    assert.match(await one('.applied').innerText(), /1,000/)
    await press('发现礼物')
    while (await page.locator('.load').count()) await one('.load').click()
    assert.equal(await page.locator('.card').count(), 335)
    await page.evaluate(() =>
      Promise.all(
        [...document.images].map((i) => {
          i.loading = 'eager'
          return i.decode()
        }),
      ),
    )
    const library = page.waitForEvent('download')
    await press('导出全部礼物')
    const all = await fs.readFile(await (await library).path(), 'utf8')
    assert.equal(all.trim().split('\r\n').length, 1139)
    assert.match(all, /images\/335.webp/)
    await page.close()
    console.log(width + 'px passed: ' + file)
  }
  assert.deepEqual(failures, [])
} finally {
  await browser.close()
}
