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
      hasTouch: width < 800,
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
      const stops = page.locator('#experience .track button')
      const selected = page.locator('#experience .track [aria-pressed="true"]')
      await page.locator('#experience').screenshot({ path: 'checks/timeline-' + width + '.jpg' })
      assert.equal(await selected.getAttribute('id'), await stops.last().getAttribute('id'))
      const dialog = page.getByRole('dialog')
      await stops.last().scrollIntoViewIfNeeded()
      const size = () =>
        page.evaluate(() => [window.scrollY, document.documentElement.scrollHeight])
      const before = await size()
      await stops.last().click()
      await dialog.waitFor()
      assert.deepEqual(await size(), before)
      await page.screenshot({ path: 'checks/dialog-' + width + '.jpg' })
      await page.keyboard.press('Home')
      assert.equal(await selected.getAttribute('id'), await stops.first().getAttribute('id'))
      await page.getByLabel('Later role').click()
      await page.waitForFunction(() => document.querySelector('#roles').scrollLeft > 0)
      assert.equal(await selected.getAttribute('id'), await stops.nth(1).getAttribute('id'))
      await page.getByLabel('Earlier role').click()
      await page.waitForFunction(() => document.querySelector('#roles').scrollLeft < 2)
      if (width < 800) {
        const rail = page.locator('#roles')
        await rail.scrollIntoViewIfNeeded()
        const rect = await rail.boundingBox()
        const session = await page.context().newCDPSession(page)
        for (const offset of [0.9, 0.75, 0.55, 0.35, 0.15]) {
          await session.send('Input.dispatchTouchEvent', {
            type: offset === 0.9 ? 'touchStart' : 'touchMove',
            touchPoints: [{ x: rect.x + rect.width * offset, y: rect.y + 40 }],
          })
        }
        await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
        await page.waitForSelector('#roles li:first-child[inert]')
        await session.detach()
      }
      await page.keyboard.press('Escape')
      await dialog.waitFor({ state: 'hidden' })
      assert.deepEqual(await size(), before)
    }
    assert.equal(await page.locator('#updates,.radar').count(), 0)
    const preview = page.locator('.preview-skills')
    const root = page.locator('#skill-dialog')
    const shot = async (name) => page.screenshot({ path: 'checks/' + name + '-' + width + '.jpg' })
    const center = async () =>
      root.locator('.network').evaluate((el) => el.scrollIntoView({ block: 'center' }))
    assert.equal(await root.isVisible(), false)
    await page.locator('#skills').screenshot({ path: 'checks/preview-' + width + '.jpg' })
    await preview.scrollIntoViewIfNeeded()
    const origin = await page.evaluate(() => scrollY)
    await preview.locator('.mini').click()
    await root.waitFor()
    assert.ok(await root.locator('#skill-filters').isVisible())
    assert.ok(await root.evaluate((el) => el.scrollWidth <= el.clientWidth))
    await shot('popup')
    await center()
    const node = (name) => root.locator('.network [data-pick][aria-label="' + name + '"]')
    const sector = node('Manufacturing')
    const mechanical = node('Mechanical design')
    const skill = node('Programming')
    await shot('graph')
    if (width > 800) await sector.locator('circle').hover()
    else await sector.locator('circle').tap()
    await page.locator('.skill:visible h3').getByText('Manufacturing').waitFor()
    const bars = page.locator('.skill:visible [role=meter]')
    if (await bars.count()) {
      assert.equal(await bars.locator('.tick').count(), 3 * (await bars.count()))
      assert.equal(
        await bars
          .locator('.fill')
          .first()
          .evaluate((el) => el.getAnimations().length),
        0,
      )
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await mechanical.locator('circle').click()
      await page
        .locator('.skill:visible .fill')
        .first()
        .evaluate(async (el) => {
          const animations = el.getAnimations()
          if (!animations.length) throw Error('Missing fill animation')
          await Promise.all(animations.map((a) => a.finished))
        })
      await page.emulateMedia({ reducedMotion: 'reduce' })
    }
    if ((await mechanical.getAttribute('aria-pressed')) !== 'true') await mechanical.click()
    await sector.hover()
    await skill.locator('circle').hover()
    assert.equal(await page.innerText('.skill:visible h3'), 'Mechanical design')
    assert.doesNotMatch(await page.locator('.skill:visible').innerText(), /\d\s*\/\s*4/)
    for (const bar of await bars.all()) {
      const score = Number(await bar.getAttribute('aria-valuenow'))
      const fill = await bar.locator('.fill').evaluate((el) => parseFloat(el.style.width))
      assert.ok(Math.abs(fill - score * 25) < 0.001)
    }
    await root.locator('.jump-skill').click()
    await shot('scales')
    await page.keyboard.press('Escape')
    await skill.press('Enter')
    assert.equal(await skill.getAttribute('aria-pressed'), 'true')
    await skill.press('Space')
    assert.equal(await skill.getAttribute('aria-pressed'), 'false')
    await root.getByLabel('Zoom in').click()
    await center()
    assert.equal(await root.locator('svg.zoomed').count(), 1)
    const box = await root.locator('.network').boundingBox()
    const layer = root.locator('.network .viewport')
    const initial = await layer.getAttribute('transform')
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width / 2 + 30, box.y + box.height / 2 + 20, { steps: 5 })
    await page.mouse.up()
    assert.notEqual(await layer.getAttribute('transform'), initial)
    await root.getByLabel('Reset graph view').click()
    assert.equal(await root.locator('svg.zoomed').count(), 0)
    const search = root.getByRole('searchbox')
    await search.fill('Python')
    assert.equal(await root.locator('.skill:visible h3').innerText(), 'Python')
    await root.locator('.skill:visible a[href="#carter-lab"]').click()
    await page.locator('#experience-dialog').waitFor()
    await page.getByLabel('Close experience').click()
    await search.fill('no such skill')
    assert.equal(await root.locator('.results span').innerText(), 'No matching skills')
    await root.locator('.results button').click()
    const filter = (name) => root.locator('[data-filter="' + name + '"]')
    await filter('Discipline').filter({ hasText: 'Programming' }).click()
    await filter('Discipline').filter({ hasText: 'Mechatronics' }).click()
    assert.equal(await root.locator('[data-filter][aria-pressed=true]').count(), 2)
    await filter('Experience').filter({ hasText: 'Carter Lab · UNC Chapel Hill' }).click()
    await root.locator('[data-view="1"]').click()
    assert.equal(await root.locator('.tree details:visible').count(), 1)
    await root.locator('.clear-selection').click()
    await root.locator('.twig button:visible').first().click()
    assert.equal(await root.locator('.skill:visible h3').innerText(), 'Python')
    await root.locator('[data-view="2"]').click()
    const rows = root.locator('.bar-list button:visible')
    assert.equal(await rows.count(), 1)
    await root.locator('.clear-filters').click()
    await filter('Project').first().click()
    assert.ok((await rows.count()) > 0)
    await root.locator('.clear-filters').click()
    await root.getByLabel('Sort skills').selectOption('az')
    const names = await rows.locator('> span:first-child').allInnerTexts()
    assert.ok(names.length > 0)
    assert.deepEqual(
      names,
      [...names].sort((a, b) => a.localeCompare(b)),
    )
    await shot('bars')
    await root.locator('[data-view="1"]').click()
    await root.locator('[data-expand=false]').click()
    assert.equal(await root.locator('.tree details[open]').count(), 0)
    await root.locator('[data-expand=true]').click()
    await root.locator('.tree').evaluate((el) => el.scrollIntoView())
    await shot('tree')
    await root.locator('[data-view="0"]').click()
    await root.locator('.close-graph').click()
    assert.equal(await page.evaluate(() => scrollY), origin)
    assert.equal(await overflow(), false)
    await preview.click()
    await node('SOLIDWORKS').locator('> g:last-child circle').click()
    await root.locator('.skill:visible a[href="#certifications"]').click()
    await root.waitFor({ state: 'hidden' })
    assert.ok(page.url().endsWith('#certifications'))
    await page.locator('#theme').click()
    await preview.press('Enter')
    await root.waitFor()
    await center()
    await shot('graph-dark')
    await page.keyboard.press('Escape')
    await root.waitFor({ state: 'hidden' })
    await page.locator('#theme').click()
    await page.screenshot({ path: 'checks/home-' + width + '.jpg', fullPage: true })
    const previews = page.locator('#featured .strip a')
    assert.equal(await page.locator('a[href$="/viewer/"]').count(), 0)
    assert.ok(await page.locator('#theme .moon').isVisible())
    await page.locator('#theme').screenshot({ path: 'checks/moon-' + width + '.png' })
    for (let i = 0; i < (await previews.count()); i++) {
      const link = previews.nth(i)
      const url = await link.getAttribute('href')
      if (width > 760) {
        await link.hover()
        const preview = page.locator('#featured .panel:visible')
        assert.equal(await preview.getAttribute('href'), url)
        await page.locator('#featured').screenshot({ path: 'checks/project-preview-' + i + '.jpg' })
      } else {
        await page.locator('#featured').screenshot({ path: 'checks/mobile-projects.jpg' })
      }
    }
    if ((await previews.count()) > 1) {
      const link = previews.nth(1)
      const url = await link.getAttribute('href')
      if (width > 760) {
        await link.focus()
        assert.equal(await page.locator('#featured .panel:visible').getAttribute('href'), url)
        await link.click()
      } else await link.tap()
      await page.waitForURL(new URL(url, home).href)
      assert.equal(page.url(), new URL(url, home).href)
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
    await page.click('#theme')
    await page.reload()
    assert.equal(await page.locator('html').getAttribute('class'), 'dark')
    assert.ok(await page.locator('#theme .sun').isVisible())
    await page.locator('#theme').screenshot({ path: 'checks/sun-' + width + '.png' })
    await page.click('#theme')
    assert.ok(await page.locator('#theme .moon').isVisible())
    console.log(width + 'px passed, ' + internal.length + ' local destinations')
    await page.close()
  }
  assert.deepEqual(problems, [])
} finally {
  await browser.close()
}
