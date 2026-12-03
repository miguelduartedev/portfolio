import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { chromium, webkit } from 'playwright-core'
import { preview } from 'vite'

const stops = ['forest', 'lake', 'fells', 'world', 'portugal', 'northward', 'finland', 'mapsculpt', 'vokri', 'swimcity', 'contact']
let server
let url
before(async () => {
  server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
  url = 'http://127.0.0.1:' + server.httpServer.address().port + '/'
})
after(() => server?.close())

async function settled(page, id) {
  await page.waitForFunction(id =>
    document.querySelector('.route [aria-current]')?.hash === '#' + id &&
    !document.querySelector('.road')?.dataset.navigatingTo, id)
}

async function go(page, id) {
  await page.locator('.route a[href="#' + id + '"]').press('Enter')
  await settled(page, id)
  await page.waitForFunction(() => document.activeElement?.matches('.chapter-scene:not([inert]) :is(h1,h2)'))
}

for (const engine of [chromium, webkit]) {
  test(engine.name() + ' · chapter destinations, focus, history and project exhibits', async () => {
    const browser = await engine.launch()
    try {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()) })
      page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
      await page.goto(url)
      await page.waitForSelector('.stage:not([data-entry="loading"])')
      const cv = page.locator('header .cv')
      assert.equal(await cv.getAttribute('target'), '_blank')
      assert.equal(await cv.getAttribute('href'), 'https://flowcv.com/resume/ufj2gfikvl')
      await page.locator('header a[href="#contact"]').press('Enter')
      await page.keyboard.press('Tab')
      const next = await page.evaluate(() => document.activeElement.href)
      await settled(page, 'contact')
      assert.equal(await page.evaluate(() => document.activeElement.href), next)
      await go(page, 'forest')
      for (const id of stops.slice(1)) {
        await go(page, id)
        if (id === 'world') {
          await page.waitForSelector('.geographic-plate[data-ready="true"]')
          const plate = page.locator('.geographic-plate')
          const original = await plate.getAttribute('data-longitude')
          await page.locator('.geo-grip').press('ArrowRight')
          await page.waitForFunction(before => document.querySelector('.geographic-plate').dataset.longitude !== before, original)
        }
        if (id === 'mapsculpt') {
          await page.getByRole('button', {name:'Enlarge screenshot', exact:true}).click()
          await page.waitForSelector('dialog[open]')
          const y = await page.evaluate(() => scrollY)
          await page.keyboard.press('Escape')
          await page.locator('dialog[open]').waitFor({state:'hidden'})
          assert.equal(await page.evaluate(() => scrollY), y)
          await page.getByRole('tab', {name:'Elevation'}).click()
          await page.getByRole('heading', {name:'Switzerland'}).waitFor()
          await page.getByRole('tab', {name:'Data Explorer'}).click()
          await page.getByRole('combobox', {name:'Select a country'}).selectOption('PT')
          assert.match(await page.locator('.country-reading output').textContent(), /Portugal, 2024: \$/)
          await page.getByRole('button', {name:'Source: World Bank'}).hover()
          await page.locator('.data-plate .source-popover-panel').waitFor()
          await page.keyboard.press('Escape')
        }
        if (id === 'vokri') {
          await page.locator('.vk-gallery').getByRole('button', {name:'Next screenshot'}).click()
          assert.match(await page.locator('.vk-gallery .screenshot-pager').textContent(), /Learning-time history/)
          await page.getByRole('button', {name:'Try your Finnish'}).click()
          for (const text of ['näkökulma','perspective','perustella','to justify','tavoitella','to pursue','harkita','to consider','neuvotella','to negotiate']) {
            await page.getByRole('button', {name:text, exact:true}).click()
          }
          await page.getByRole('heading', {name:'Hyvin tehty!'}).waitFor()
        }
        if (id === 'swimcity') {
          await page.locator('.coast-gallery').getByRole('button', {name:'Next screenshot'}).click()
          assert.match(await page.locator('.coast-gallery-controls').textContent(), /Explore/)
          await page.getByRole('button', {name:'Sources', exact:true}).hover()
          await page.locator('.coast-sources .source-popover-panel').waitFor()
          await page.keyboard.press('Escape')
        }
      }
      assert.equal(await page.getByRole('link',{name:'Get in touch'}).getAttribute('href'), 'mailto:miguelduarte.contact@gmail.com')
      await page.locator('.contact-return').press('Enter')
      await settled(page, 'forest')
      await page.goBack()
      await settled(page, 'contact')
      await page.goForward()
      await settled(page, 'forest')
      await go(page, 'mapsculpt')
      await page.locator('.fjord-product').press('End')
      await settled(page, 'contact')
      await page.waitForSelector('#contact-title:focus')
      assert.deepEqual(errors, [])
    } finally { await browser.close() }
  })

  test(engine.name() + ' · mobile direct entry, reduced motion and static fallback', async () => {
    const browser = await engine.launch()
    try {
      const page = await browser.newPage({ viewport:{ width:390, height:844 }, isMobile:true, hasTouch:true, reducedMotion:'reduce' })
      for (const id of stops) {
        await page.goto('about:blank')
        await page.goto(url + '#' + id)
        await settled(page, id)
        await page.waitForFunction(() => document.activeElement?.matches('.chapter-scene:not([inert]) :is(h1,h2)'))
      }
      await page.reload()
      await settled(page, 'contact')
      await page.waitForSelector('.stage[data-still="true"]')
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
      const staticPage = await browser.newPage({ javaScriptEnabled:false })
      await staticPage.goto(url + '#contact')
      assert.equal(await staticPage.locator('main > section').count(), 11)
      await staticPage.getByRole('link', {name:'Get in touch'}).waitFor()
    } finally { await browser.close() }
  })
}
