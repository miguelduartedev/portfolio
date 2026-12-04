import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { chromium, webkit } from 'playwright-core'
import { preview } from 'vite'

let server, url
before(async () => {
  server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
  url = 'http://127.0.0.1:' + server.httpServer.address().port + '/'
})
after(() => server?.close())

const stops = ['forest', 'lake', 'fells', 'world', 'portugal', 'northward', 'finland', 'mapsculpt', 'vokri', 'swimcity', 'contact']

async function settled(page, id) {
  await page.waitForFunction(id =>
    document.querySelector('.route a[aria-current]')?.dataset.chapter === id &&
    !document.querySelector('.road').dataset.navigatingTo &&
    document.querySelector('.chapter-scene:not([inert])'), id)
}

// Move the outer document until the control is visible in the reading aperture.
// locator.scrollIntoViewIfNeeded would be able to scroll clipped ancestors too.
async function reach(page, selector) {
  const item = page.locator(selector).first()
  await item.waitFor({ state: 'attached' })
  await item.evaluate(el => {
    const win = el.closest('.fjord-window,.vokri-window,.swimcity-window')
    const bounds = win.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    const delta = Math.max(0, r.bottom - bounds.bottom + 5) + Math.min(0, r.top - bounds.top - 5)
    if (delta) scrollBy(0, delta)
  })
  await page.waitForFunction(selector => {
    const el = document.querySelector(selector)
    const r = el.getBoundingClientRect()
    return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
  }, selector, { timeout: 5000 })
  return item
}

for (const engine of [chromium, webkit]) {
  test(engine.name() + ' · phone reading space and exhibits with motion enabled', async () => {
    const browser = await engine.launch()
    try {
      const page = await browser.newPage({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true })
      await page.goto(url + '#lake')
      await settled(page, 'lake')
      assert.equal(await page.locator('.about-body').evaluate(el => getComputedStyle(el).overflowY), 'visible')
      for (const id of stops.slice(2)) {
        await page.goto(url + '#' + id)
        await settled(page, id)
        if (id === 'mapsculpt') {
          await (await reach(page, '.editor-image')).tap()
          await page.getByRole('button', { name: 'Close screenshot lightbox' }).tap()
          await page.locator('dialog').waitFor({ state: 'detached' })
          await (await reach(page, '#plate-tab-1')).tap()
          await page.getByRole('heading', { name: 'Switzerland' }).waitFor()
          await (await reach(page, '#plate-tab-2')).tap()
          const select = await reach(page, '.country-reading select')
          await select.selectOption('PT')
          assert.match(await page.locator('.country-reading output').textContent(), /Portugal/)
        }
        if (id === 'vokri' || id === 'swimcity') {
          const gallery = id === 'vokri' ? '.vk' : '.coast'
          const front = await reach(page, gallery + '-phone.front')
          for (const side of ['left', 'right']) assert.ok(await page.locator(gallery + '-phone.' + side).isVisible())
          await front.tap()
          await page.getByRole('button', { name: 'Close screenshot lightbox' }).tap()
          await page.locator('dialog').waitFor({ state: 'detached' })
          await (await reach(page, gallery + '-gallery .screenshot-pager button:last-child')).tap()
        }
        if (id === 'vokri') {
          await (await reach(page, '.vk-switch')).tap()
          await (await reach(page, '.vk-pairs button:last-child')).tap()
          await (await reach(page, '.vk-switch')).tap()
        }
        if (id === 'swimcity') {
          await (await reach(page, '.coast-sources button')).tap()
          assert.equal(await page.locator('.coast-sources .source-popover-panel a').first().evaluate(el => {
            const r = el.getBoundingClientRect()
            return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
          }), true)
        }
      }
      await page.setViewportSize({ width: 852, height: 393 })
      await settled(page, 'contact')
      await page.locator('.contact-return').tap()
      await settled(page, 'forest')
      assert.equal(await page.getByRole('navigation', { name: 'Jump to chapter' }).count(), 0)
      assert.deepEqual(await page.locator('header').getByRole('link').allTextContents(), ['m/d.', 'CV'])
      const credits = page.getByRole('button', { name: 'Artwork credits' })
      await credits.tap()
      const sources = page.locator('.opening-credits').getByRole('link')
      assert.deepEqual(await sources.allTextContents(), [
        'Landscape from Koli', 'Forest Landscape from Haminalahti',
        'Autumn Landscape of Lake Pielisjärvi', 'Lake View',
      ])
      await credits.tap()
      assert.equal(await sources.count(), 0)
      await page.setViewportSize({ width: 393, height: 852 })
      await credits.tap()
      await page.touchscreen.tap(140, 120)
      assert.equal(await credits.getAttribute('aria-expanded'), 'false')
      // Safari's default keyboard setting uses Option–Tab for links and buttons.
      const nextControl = engine === webkit ? 'Alt+Tab' : 'Tab'
      await page.locator('header .cv').focus()
      await page.keyboard.press(nextControl)
      assert.equal(await credits.getAttribute('aria-expanded'), 'true')
      await page.keyboard.press(nextControl)
      assert.equal(await sources.first().evaluate(el => el === document.activeElement), true)
      await page.keyboard.press('Escape')
      assert.equal(await credits.getAttribute('aria-expanded'), 'false')
      assert.equal(await credits.evaluate(el => el === document.activeElement), true)
    } finally { await browser.close() }
  })
}

test('retracted toolbar · art covers the large viewport and Contact is reachable at its anchor', async () => {
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true })
    const session = await page.context().newCDPSession(page)
    await page.goto(url + '#contact')
    await settled(page, 'contact')
    await session.send('Emulation.setSmallViewportHeightDifferenceOverride', { difference: 96 })
    await page.waitForFunction(() => visualViewport.height - document.querySelector('.viewport-ruler').clientHeight >= 95)
    await page.waitForFunction(() => {
      const y = document.getElementById('contact').offsetTop
      return Math.abs(y - scrollY) <= 1
    })
    const rects = await page.evaluate(() => ({
      unit: document.querySelector('.viewport-ruler').clientHeight,
      paint: document.querySelector('.stage').getBoundingClientRect().bottom,
      visible: visualViewport.height,
      footer: document.querySelector('.stage footer').getBoundingClientRect().bottom,
    }))
    assert.ok(rects.visible - rects.unit >= 95)
    assert.ok(rects.paint >= rects.visible - 1)
    assert.ok(rects.footer <= rects.visible)
    await page.reload()
    await settled(page, 'contact')
  } finally { await browser.close() }
})
