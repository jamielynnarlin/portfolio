const { chromium } = require('playwright')
const path = require('node:path')
const os = require('node:os')
const fs = require('node:fs/promises')

async function record() {
  const browser = await chromium.launch({ headless: true })
  const context = await browser.newContext({
    viewport: { width: 1280, height: 1280 },
    reducedMotion: 'reduce',
    recordVideo: { dir: os.tmpdir(), size: { width: 1280, height: 1280 } },
  })
  const page = await context.newPage()
  const video = page.video()
  let completed = false
  let pointerPosition = { x: 10, y: 10 }

  try {
    await page.addInitScript(() => {
      window.addEventListener('DOMContentLoaded', () => {
        const pointer = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
        pointer.setAttribute('viewBox', '0 0 24 30')
        pointer.setAttribute('aria-hidden', 'true')
        pointer.style.cssText = 'position:fixed;left:0;top:0;width:24px;height:30px;z-index:2147483647;pointer-events:none;display:none;filter:drop-shadow(0 1px 2px #0008)'
        const arrow = document.createElementNS('http://www.w3.org/2000/svg', 'path')
        arrow.setAttribute('d', 'M2 2 L2 23 L7 18 L11 27 L15 25 L11 16 L19 16 Z')
        arrow.setAttribute('fill', 'white')
        arrow.setAttribute('stroke', '#172338')
        arrow.setAttribute('stroke-width', '2')
        arrow.setAttribute('stroke-linejoin', 'round')
        pointer.appendChild(arrow)
        document.body.appendChild(pointer)
        document.addEventListener('mousemove', event => {
          pointer.style.display = 'block'
          pointer.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`
        })
      }, { once: true })
    })
    const clickWithPointer = async (locator, pressDuration = 350) => {
      await locator.scrollIntoViewIfNeeded()
      const bounds = await locator.boundingBox()
      if (!bounds) throw new Error('Cannot locate walkthrough target')
      const target = { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 }
      for (let step = 1; step <= 20; step++) {
        await page.mouse.move(pointerPosition.x + (target.x - pointerPosition.x) * step / 20, pointerPosition.y + (target.y - pointerPosition.y) * step / 20)
        await page.waitForTimeout(20)
      }
      pointerPosition = target
      await page.mouse.down()
      await page.waitForTimeout(pressDuration)
      await page.mouse.up()
    }
    await page.goto(new URL('/#/prototypes/idea-pipeline', process.env.PORTFOLIO_TEST_URL || 'http://localhost:5174').href)
    await page.mouse.move(pointerPosition.x, pointerPosition.y)
    await clickWithPointer(page.getByRole('button', { name: 'New Submission', exact: true }))
    await page.waitForTimeout(1000)
    for (const [label, value] of [
      ['Idea title', 'Automated invoice processing'],
      ['Idea description', 'Improve invoice processing for finance teams.'],
      ['Problem statement', 'Manual invoice checks delay payments.'],
      ['Proposed solution', 'Flag missing information for review.'],
      ['Anything else?', 'Start with one invoice queue.'],
    ]) {
      const field = page.getByLabel(label, { exact: false })
      await clickWithPointer(field)
      await field.pressSequentially(value, { delay: 18 })
    }
    await page.evaluate(() => window.scrollTo(0, 0))
    const submitButton = page.getByRole('button', { name: 'Submit', exact: true })
    const submitVisible = await submitButton.evaluate(button => {
      const bounds = button.getBoundingClientRect()
      return bounds.top >= 0 && bounds.bottom <= window.innerHeight
    })
    if (!submitVisible) throw new Error('Submit button is outside the completed form viewport')
    await page.waitForTimeout(1200)
    await clickWithPointer(submitButton)
    await page.getByRole('heading', { name: 'Review your idea' }).waitFor()
    await page.getByRole('button', { name: 'View Invoice Exception Triage on dashboard' }).waitFor()
    await page.waitForTimeout(2000)
    await clickWithPointer(page.getByRole('button', { name: 'Add to dashboard', exact: true }), 150)
    await page.locator('tr.is-selected').getByRole('button', { name: 'Automated invoice processing', exact: true }).waitFor()
    await page.waitForTimeout(4500)
    completed = true
  } finally {
    await context.close()
    if (!completed) await browser.close()
  }

  try {
    const output = path.join(__dirname, 'public', 'images', 'idea-pipeline', 'submission-walkthrough.webm')
    await video.saveAs(output)
    await fs.unlink(await video.path())
    console.log(`Saved ${output}`)
  } finally {
    await browser.close()
  }
}

record().catch(error => { console.error(error); process.exitCode = 1 })