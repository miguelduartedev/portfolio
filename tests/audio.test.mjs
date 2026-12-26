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

for (const engine of [chromium, webkit]) {
  test(engine.name() + ' · sound follows chapters, remembers mute and handles missing recordings', async () => {
    const browser = await engine.launch()
    try {
      const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 393, height: 852 }, hasTouch: true })
      await page.addInitScript(() => {
        if (!localStorage.getItem('northbound.sound')) localStorage.setItem('northbound.sound', 'off')
        const make = AudioContext.prototype.createBufferSource
        const voices = window.soundVoices = new Set()
        AudioContext.prototype.createBufferSource = function () {
          const source = make.call(this)
          voices.add(source)
          source.addEventListener('ended', () => voices.delete(source))
          return source
        }
      })
      const requests = []
      page.on('request', request => {
        if (request.url().endsWith('.m4a')) requests.push(request.url())
      })
      await page.goto(url)
      const sound = page.locator('.journey-sound')
      assert.equal(await sound.textContent(), 'Sound off')
      assert.deepEqual(requests, [])
      await sound.press('Enter')
      await page.waitForFunction(() => [...window.soundVoices].some(source =>
        source.loop && source.loopEnd - source.loopStart === 48))
      await page.evaluate(() => scrollTo(0, document.getElementById('lake').offsetTop * 0.65))
      await page.waitForFunction(() => window.soundVoices.size === 2)
      await page.evaluate(() => scrollTo(0, document.getElementById('mapsculpt').offsetTop))
      await page.waitForFunction(() => window.soundVoices.size === 0)
      await page.getByRole('button', { name: 'Mute sound' }).press('Enter')
      assert.equal(await page.evaluate(() => localStorage.getItem('northbound.sound')), 'off')
      const previousRequests = requests.length
      await page.goto(url + '#forest')
      assert.equal(await sound.textContent(), 'Sound off')
      assert.equal(requests.length, previousRequests)
      await page.route('**/audio/*.m4a', route => route.abort())
      await sound.press('Enter')
      await page.getByRole('button', { name: 'Retry sound' }).waitFor()
      assert.equal(await page.locator('.stage .chapter strong').textContent(), 'Into the North')
    } finally {
      await browser.close()
    }
  })
  test(engine.name() + ' · direct Lisbon and Finland audio and silent later chapters', async () => {
    const browser = await engine.launch()
    try {
      const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 393, height: 852 }, hasTouch: true })
      const requests = []
      page.on('request', request => {
        if (request.url().endsWith('.m4a')) requests.push(new URL(request.url()).pathname)
      })
      await page.addInitScript(() => localStorage.setItem('northbound.sound', 'off'))

      for (const [chapter, files] of [
        ['mapsculpt', []],
        ['portugal', ['/audio/lisbon.m4a']],
        ['finland', ['/audio/freshwater.m4a', '/audio/woodland.m4a']],
      ]) {
        await page.goto('about:blank')
        requests.length = 0
        await page.goto(url + '#' + chapter)
        await page.waitForFunction(chapter =>
          document.querySelector('.route [aria-current]')?.dataset.chapter === chapter, chapter)
        assert.deepEqual(requests, [])
        await page.getByRole('button', { name: 'Enable sound' }).press('Enter')
        await page.getByRole('button', { name: 'Mute sound' }).waitFor()
        await page.waitForFunction(files => files.every(file =>
          performance.getEntriesByName(location.origin + file).length > 0), files)
        assert.deepEqual([...requests].sort(), files)
      }
    } finally {
      await browser.close()
    }
  })
}
