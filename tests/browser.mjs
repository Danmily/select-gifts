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
    await press('帮我选礼物')
    await shot('guide')
    await one('.wish input').fill('送男朋友，300元以内，喜欢听歌，不要香水')
    await press('识别需求')
    await press('实用')
    await one('dialog .actions .primary').click()
    assert.equal(await one('h2').innerText(), '为你推荐')
    assert.equal(await page.locator('.card').count(), 2)
    assert.match(await one('.applied').innerText(), /300/)
    await shot('recommend')
    await one('.card .show').click()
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
    assert.equal(await page.locator('.card').count(), 63)
    await page.evaluate(() =>
      Promise.all(
        [...document.images].map((i) => {
          i.loading = 'eager'
          return i.decode()
        }),
      ),
    )
    await page.close()
    console.log(width + 'px passed: ' + file)
  }
  assert.deepEqual(failures, [])
} finally {
  await browser.close()
}
