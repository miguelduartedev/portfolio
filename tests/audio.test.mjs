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
      assert.equal(await sound.getAttribute('aria-label'), 'Unmute sound')
      assert.deepEqual(requests, [])
      await sound.press('Enter')
      await page.waitForFunction(() => [...window.soundVoices].some(source =>
        source.loop && source.loopEnd - source.loopStart === 48))
      await page.evaluate(() => scrollTo(0, document.getElementById('lake').offsetTop * 0.65))
      await page.waitForFunction(() => window.soundVoices.size === 2)
      await page.evaluate(() => {
        const world = document.getElementById('world')
        const portugal = document.getElementById('portugal')
        const start = portugal.offsetTop - 2 * document.querySelector('.viewport-ruler').clientHeight
        scrollTo(0, Math.max(world.offsetTop, start) + (portugal.offsetTop - start) * 0.23)
      })
      await page.waitForFunction(() => window.soundVoices.size === 0)
      await page.getByRole('button', { name: 'Mute sound' }).press('Enter')
      assert.equal(await page.evaluate(() => localStorage.getItem('northbound.sound')), 'off')
      const previousRequests = requests.length
      await page.evaluate(() => scrollTo(0, 0))
      await page.waitForFunction(() => document.querySelector('.route [aria-current]')?.dataset.chapter === 'forest')
      await page.reload()
      assert.equal(await sound.getAttribute('aria-label'), 'Unmute sound')
      await page.mouse.click(15, 150)
      assert.equal(requests.length, previousRequests)
      assert.equal(await sound.getAttribute('aria-label'), 'Unmute sound')
      await page.route('**/audio/*.m4a', route => route.abort())
      await sound.press('Enter')
      await page.getByRole('button', { name: 'Retry sound' }).waitFor()
      assert.equal(await page.locator('.stage .chapter strong').textContent(), 'Into the North')
    } finally {
      await browser.close()
    }
  })
  test(engine.name() + ' · direct chapter audio including the winter finale', async () => {
    const browser = await engine.launch()
    try {
      const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 393, height: 852 }, hasTouch: true })
      const requests = []
      page.on('request', request => {
        if (request.url().endsWith('.m4a')) requests.push(new URL(request.url()).pathname)
      })
      await page.addInitScript(() => localStorage.setItem('northbound.sound', 'off'))

      for (const [chapter, files] of [
        ['contact', ['/audio/winter-air.m4a', '/audio/winter-details.m4a']],
        ['portugal', ['/audio/lisbon.m4a']],
        ['finland', ['/audio/freshwater.m4a', '/audio/woodland.m4a']],
        ['mapsculpt', ['/audio/fjord.m4a']],
        ['vokri', ['/audio/clearing.m4a']],
        ['swimcity', ['/audio/baltic-coast.m4a']],
      ]) {
        await page.goto('about:blank')
        requests.length = 0
        await page.goto(url + '#' + chapter)
        await page.waitForFunction(chapter =>
          document.querySelector('.route [aria-current]')?.dataset.chapter === chapter, chapter)
        assert.deepEqual(requests, [])
        await page.getByRole('button', { name: 'Unmute sound' }).press('Enter')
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

test('chromium · permitted autoplay starts on first and returning visits', async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' })
    const requests = []
    page.on('request', request => {
      if (request.url().endsWith('.m4a')) requests.push(new URL(request.url()).pathname)
    })
    await page.goto(url)
    const sound = page.getByRole('button', { name: 'Mute sound' })
    await page.waitForFunction(() => document.querySelector('.journey-sound-status')?.textContent === 'Sound on')
    assert.deepEqual(requests, ['/audio/woodland.m4a'])
    const target = await sound.boundingBox()
    assert.ok(target.width >= 44 && target.height >= 44)
    const cv = await page.locator('header .cv').boundingBox()
    assert.equal(cv.x - target.x - target.width, 6)
    assert.equal(cv.y + cv.height / 2, target.y + target.height / 2)
    assert.equal(await sound.locator('svg').getAttribute('aria-hidden'), 'true')
    assert.equal(await sound.locator('.journey-sound-status').evaluate(node => getComputedStyle(node).clipPath), 'inset(50%)')

    await sound.click()
    await page.getByRole('button', { name: 'Unmute sound' }).click()
    await sound.waitFor()
    assert.equal(await page.evaluate(() => localStorage.getItem('northbound.sound')), 'on')
    await page.reload()
    await page.waitForFunction(() => document.querySelector('.journey-sound-status')?.textContent === 'Sound on')
    assert.ok(requests.every(path => path === '/audio/woodland.m4a'))
  } finally {
    await browser.close()
  }
})

test('chromium · finale details wait for arrival and stop on mute', async () => {
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' })
    await page.addInitScript(() => {
      localStorage.setItem('northbound.sound', 'off')
      const start = AudioBufferSourceNode.prototype.start
      window.finaleTest = { cues: [], audible: new Set() }
      AudioBufferSourceNode.prototype.start = function (...args) {
        if (!this.loop) {
          window.finaleTest.cues.push(args[1])
          window.finaleTest.audible.add(this)
          this.addEventListener('ended', () => window.finaleTest.audible.delete(this), { once: true })
        }
        return start.apply(this, args)
      }
    })
    await page.goto(url + '#contact')
    const button = page.getByRole('button', { name: 'Unmute sound' })
    await button.waitFor()
    assert.deepEqual(await page.evaluate(() => performance.getEntriesByName(location.origin + '/audio/winter-details.m4a')), [])
    await button.press('Enter')
    await page.waitForFunction(() => window.finaleTest.cues.length === 1)
    assert.deepEqual(await page.evaluate(() => window.finaleTest.cues), [0.20])
    await page.getByRole('button', { name: 'Mute sound' }).press('Enter')
    await page.waitForFunction(() => window.finaleTest.audible.size === 0)
    await page.getByRole('button', { name: 'Unmute sound' }).waitFor()
    assert.deepEqual(await page.evaluate(() => window.finaleTest.cues), [0.20])
  } finally {
    await browser.close()
  }
})

// Playwright marks Chromium page.evaluate() as a user gesture. Read the
// pre-activation state without granting activation to the page under test.
async function beforeGesture(page) {
  const session = await page.context().newCDPSession(page)
  return async fn => {
    const { result, exceptionDetails } = await session.send('Runtime.evaluate', {
      expression: '(' + fn.toString() + ')()',
      awaitPromise: true,
      returnByValue: true,
      userGesture: false,
    })
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text)
    return result.value
  }
}

for (const engine of [chromium, webkit]) {
  test(engine.name() + ' · an eligible gesture unlocks the current soundscape on mobile', async () => {
    const browser = await engine.launch(engine === chromium ? { args: ['--autoplay-policy=document-user-activation-required'] } : {})
    try {
      const page = await browser.newPage({
        reducedMotion: 'reduce', viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true,
      })
      const requests = []
      page.on('request', request => {
        if (request.url().endsWith('.m4a')) requests.push(new URL(request.url()).pathname)
      })
      // Run the seek inside the page to keep automation's evaluation gesture
      // from changing the browser's autoplay decision before the tap.
      await page.addInitScript(() => {
        let frames = 0
        function seekLisbon() {
          const sound = document.querySelector('.journey-sound')
          const portugal = document.getElementById('portugal')
          if (sound && portugal?.offsetTop > 0) {
            scrollTo(0, portugal.offsetTop + 1)
            if (document.querySelector('.route [aria-current]')?.dataset.chapter === 'portugal') {
              setTimeout(() => console.info('northbound-audio-before-tap ' + JSON.stringify({
                label: sound.ariaLabel,
                icon: sound.querySelector('svg').innerHTML,
              })), 250)
              return
            }
          }
          if (++frames < 180) requestAnimationFrame(seekLisbon)
        }
        requestAnimationFrame(seekLisbon)
      })
      const beforeTap = page.waitForEvent('console', message => message.text().startsWith('northbound-audio-before-tap '))
      await page.goto(url)
      const pending = JSON.parse((await beforeTap).text().slice('northbound-audio-before-tap '.length))
      if (pending.label === 'Enable sound') {
        assert.deepEqual(requests, [])
        await page.touchscreen.tap(12, 180)
      } else {
        // WebKit can grant autoplay on its default policy in this environment.
        // Chromium above uses an explicit restrictive policy and must wait.
        assert.equal(engine, webkit)
        assert.equal(pending.label, 'Mute sound')
      }
      await page.waitForFunction(() => document.querySelector('.journey-sound-status')?.textContent === 'Sound on')
      assert.equal(requests.filter(path => path === '/audio/lisbon.m4a').length, 1)
      if (pending.label === 'Enable sound') {
        assert.notEqual(await page.getByRole('button', { name: 'Mute sound' }).locator('svg').innerHTML(), pending.icon)
      }
      assert.notEqual(await page.evaluate(() => localStorage.getItem('northbound.sound')), 'off')
    } finally {
      await browser.close()
    }
  })
}

test('chromium · the pending icon enables audio on keyboard activation', async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=document-user-activation-required'] })
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' })
    const inspect = await beforeGesture(page)
    await page.goto(url + '#finland')
    const label = await inspect(async () => {
      for (let frame = 0; frame < 180; frame++) {
        const sound = document.querySelector('.journey-sound')
        if (sound) {
          sound.focus()
          return sound.ariaLabel
        }
        await new Promise(resolve => requestAnimationFrame(resolve))
      }
      throw new Error('Sound control did not mount')
    })
    assert.equal(label, 'Enable sound')
    await page.keyboard.press('Enter')
    await page.getByRole('button', { name: 'Mute sound' }).waitFor()
    await page.waitForFunction(() => {
      const paths = performance.getEntriesByType('resource').map(entry => new URL(entry.name).pathname)
      return paths.includes('/audio/woodland.m4a') && paths.includes('/audio/freshwater.m4a')
    })
    assert.equal(await page.evaluate(() => localStorage.getItem('northbound.sound')), 'on')
  } finally {
    await browser.close()
  }
})
