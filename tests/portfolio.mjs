// Start Astro in development mode before running this check.
import { chromium } from 'playwright-core'
import { strict as assert } from 'node:assert'
import { mkdir } from 'node:fs/promises'

const home = process.argv[2] || 'http://127.0.0.1:4330/'
const browser = await chromium.launch({ channel: 'msedge' })
const problems = []
try {
  await mkdir('checks', { recursive: true })
  for (const width of [1360, 390]) {
    const page = await browser.newPage({
      viewport: { width, height: 850 },
      reducedMotion: 'reduce',
    })
    page.setDefaultTimeout(12000)
    page.on('pageerror', (e) => problems.push(e.message))
    page.on('response', (r) => {
      if (r.status() >= 400) problems.push(r.url())
    })
    await page.goto(home)
    await page.evaluate(() => document.fonts.ready)
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
    assert.equal(await overflow(), false, 'Horizontal overflow')
    const read = page.getByRole('link', { name: /Read more/ })
    const [about] = await Promise.all([page.waitForEvent('popup'), read.click()])
    await about.waitForLoadState()
    assert.equal(about.url(), home + 'about/')
    assert.equal(await about.innerText('h1'), 'About me')
    await about.close()

    const next = page.getByLabel('Next experience')
    if (await next.isVisible()) {
      await next.click()
      await page.waitForFunction(() => document.querySelector('#roles').scrollLeft > 0)
      await page.getByLabel('Previous experience').click()
      await page.waitForFunction(() => document.querySelector('#roles').scrollLeft < 2)
    }
    const skill = page.getByRole('button', { name: 'Programming' })
    if (width > 800) await skill.hover()
    else await skill.click()
    await page.locator('.skill:visible h3').getByText('Programming').waitFor()
    assert.equal(await overflow(), false)
    await page.getByRole('button', { name: 'Mechanical design' }).press('Enter')
    await page.locator('.skill:visible h3').getByText('Mechanical design').waitFor()
    await page.screenshot({ path: 'checks/home-' + width + '.jpg', fullPage: true })
    assert.equal(await page.innerText('.skill:visible h3'), 'Mechanical design')
    const previews = page.locator('.strip button')
    if ((await previews.count()) > 1) {
      await previews.nth(1).press('Enter')
      assert.equal(await previews.nth(1).getAttribute('aria-pressed'), 'true')
      await page.click('.panel:visible figcaption a')
      assert.ok(page.url().includes('/projects/'))
      await page.goto(home)
    }
    const internal = await page
      .locator('a[href]')
      .evaluateAll((anchors) => [
        ...new Set(
          anchors.map((a) => a.href).filter((url) => url.startsWith(location.origin + '/')),
        ),
      ])
    for (const url of internal) {
      const response = await page.request.get(url)
      assert.ok(response.ok(), url)
    }
    await page.goto(home + 'projects/')
    await page.screenshot({ path: 'checks/projects-' + width + '.jpg', fullPage: true })
    const count = await page.locator('.entry').count()
    if (count) {
      await page.locator('select').first().selectOption({ index: 1 })
      await page.locator('select').last().selectOption({ index: 1 })
      assert.ok((await page.locator('.entry:visible').count()) >= 1)
      await page.click('button[type=reset]')
      assert.equal(await page.locator('.entry:visible').count(), count)
      await page.locator('.entry').first().click()
      await page.reload()
      assert.equal(await overflow(), false)
      await page.screenshot({ path: 'checks/detail-' + width + '.jpg', fullPage: true })
    }
    await page.goto(home + 'viewer/')
    await page.waitForSelector('canvas')
    await page.waitForTimeout(300)
    const frame = () => page.locator('canvas').evaluate((c) => c.toDataURL().length)
    for (const title of ['Zoom in', 'Zoom out', 'Rotate', 'Reset view']) {
      const before = await frame()
      await page.getByLabel(title, { exact: true }).click()
      assert.notEqual(await frame(), before)
    }
    await page.click('#theme')
    await page.reload()
    assert.equal(await page.locator('html').getAttribute('class'), 'dark')
    await page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null
    })
    await page.reload()
    assert.ok(await page.locator('.stage img').evaluate((img) => img.naturalWidth))
    console.log(width + 'px passed, ' + internal.length + ' local destinations')
    await page.close()
  }
  assert.deepEqual(problems, [])
} finally {
  await browser.close()
}
