// Optional integration test. Uses an isolated browser context without an account.
const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const url = process.argv[2] || 'http://127.0.0.1:8000/'
async function run() {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    })
    const errors = []
    const open = async () => {
      const p = await context.newPage()
      p.setDefaultTimeout(20000)
      p.on('pageerror', (e) => errors.push(e.message))
      await p.goto(url, { waitUntil: 'domcontentloaded' })
      return p
    }
    let page = await open()
    const tap = (action) =>
      page
        .locator('[data-action="' + action + '"]')
        .first()
        .tap()
    const count = (selector) => page.locator(selector).count()
    assert.equal(await count('.cell'), 81)
    await tap('settings')
    await page.getByText(/Ready offline/).waitFor()
    await tap('close')
    await tap('choose')
    await tap('opt-0-16')
    await tap('opt-2-3')
    await tap('switch')
    assert.equal(await count('.cell'), 256)
    assert.equal(await count('.diagonal'), 32)
    await tap('zoom')
    assert.equal(await count('#viewport.zoomed'), 1)
    await tap('zoom')
    await page.locator('.hasNote').first().tap()
    assert.equal(await count('.match'), 1)
    await tap('hint')
    await tap('accept')
    assert.equal(await count('.written'), 1)
    await context.setOffline(true)
    await page.close()
    page = await open()
    assert.equal(await count('.written'), 1)
    assert.equal(await count('.cell'), 256)
    await tap('undo')
    assert.equal(await count('.written'), 0)
    await tap('choose')
    await tap('opt-0-4')
    await tap('opt-2-0')
    await tap('switch')
    assert.equal(await count('.cell'), 16)
    for (
      let k = 0;
      k < 16 && !(await page.getByText('Puzzle complete', { exact: true }).count());
      k++
    ) {
      await tap('hint')
      await tap('accept')
    }
    await page.getByText('Puzzle complete', { exact: true }).waitFor()
    await tap('close')
    await tap('library')
    assert.equal(await count('.entry'), 1)
    assert.deepEqual(errors, [])
    console.log(
      'Passed touch controls, Maestro, Echo, offline resume, undo, hints and song collection.',
    )
  } finally {
    await browser.close()
  }
}
run().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
