import assert from 'node:assert/strict'
import test from 'node:test'
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { aiIntake } from '../src/data/po-case-studies/aiIntake.js'
import { getPortfolioReferences } from '../src/data/chatReferences.js'

test('intake case study publishes only confirmed sections and qualitative outcomes', () => {
  const copy = JSON.stringify(aiIntake)
  assert.equal(aiIntake.status, undefined)
  assert.equal(aiIntake.meta.timeframe, '4 weeks')
  assert.equal(aiIntake.meta.role, 'Delivery Lead and UX/UI Designer')
  assert.match(aiIntake.heroImage.src, /images\.unsplash\.com/)
  assert.match(aiIntake.heroImage.alt, /sticky notes on a planning board/)
  assert.doesNotMatch(aiIntake.subtitle, new RegExp(aiIntake.meta.role))
  assert.equal(aiIntake.meta.context, undefined)
  assert.doesNotMatch(aiIntake.subtitle, /4 weeks/)
  assert.equal(aiIntake.role.areas.length, 3)
  assert.equal(aiIntake.role.areas.every(area => area.bullets.length >= 2), true)
  assert.equal(aiIntake.role.areas[0].bullets.length, aiIntake.role.areas[1].bullets.length)
  assert.deepEqual(aiIntake.role.areas[2].bullets.map(item => item.title), ['Dashboard', 'Priority configuration', 'Priority matrix'])
  assert.match(aiIntake.role.engineering, /Engineers built and integrated the agents/)
  assert.match(aiIntake.role.areas[1].detail, /LangGraph and Microsoft Agent Framework/)
  assert.doesNotMatch(JSON.stringify(aiIntake.role), /confidential/)
  assert.doesNotMatch(copy, /NEEDS JAMIE|TODO|\d+%|Launch Consulting|large enterprise client|client deployment|Dialogflow/)
  assert.doesNotMatch(aiIntake.businessProblem.summary, /does not claim measured ROI or client use/)
  assert.equal(aiIntake.startingPoint.limitations.length, 6)
  assert.match(aiIntake.startingPoint.summary, /interview submitters, check for duplicates, classify ideas, and score them/)
  assert.match(aiIntake.role.areas[2].detail, /Designed and built the dashboard/)
  assert.match(aiIntake.role.areas[0].detail, /UAT/)
  assert.doesNotMatch(aiIntake.businessProblem.summary, /no fixed client engagement/i)
  assert.equal(aiIntake.deliverySteps.length, 4)
  assert.match(aiIntake.deliverySteps[0].detail, /reviewed and refined them before moving the backlog to GitHub/)
  assert.match(aiIntake.aiWorkflow.summary, /current state, pain points, target ROI, business impact, and stakeholders/)
  assert.match(aiIntake.aiWorkflow.decision, /chat interface was too open-ended/)
  assert.match(aiIntake.aiWorkflow.decision, /removed chat entirely.*read, score, and prioritize ideas/i)
  assert.match(aiIntake.aiWorkflow.steps[1].detail, /Possible matches are surfaced/)
  assert.match(aiIntake.aiWorkflow.steps[2].detail, /Agents read, classify, and score ideas/)
  assert.equal(aiIntake.takeaways.length, 3)
  assert.equal(aiIntake.takeawaysIntro, 'The pilot reached internal use with a working intake and prioritization application. Internal demos supplied the use cases that shaped the matrix and the priority configuration model.')
  assert.match(aiIntake.takeaways[1].detail, /Priority names, definitions, instructions, and weights/)
  assert.match(aiIntake.stakeholderFeedback.summary, /stakeholders/)
  assert.match(aiIntake.stakeholderFeedback.needs[0].detail, /edit or add scoring dimensions.*agent instructions.*objectives and key results/)
  assert.match(aiIntake.stakeholderFeedback.needs[1].detail, /reassess existing ideas/)
  assert.deepEqual(aiIntake.sections.map(section => section.id), [
    'business-problem', 'my-role', 'screen-designs', 'starting-point', 'stakeholder-feedback', 'delivery-approach', 'ai-workflow', 'design-decisions', 'takeaways',
  ])
  assert.equal(new Set(aiIntake.sections.map(section => section.id)).size, aiIntake.sections.length)
  const { sources } = getPortfolioReferences(`Answer.\nSources: ${aiIntake.title}; Resume`)
  assert.equal(sources[0].path, `/projects/${aiIntake.slug}`)
})

test('Idea Pipeline screens are bundled locally and separate demo behavior from the client outcome', () => {
  assert.equal(aiIntake.screens.length, 4)
  assert.deepEqual(aiIntake.screens.map(screen => screen.id), ['intake', 'dashboard', 'idea-detail', 'priorities'])
  assert.match(aiIntake.demoNote, /sample scoring logic rather than live AI/)
  assert.match(aiIntake.demoNote, /rather than real tickets/)
  assert.doesNotMatch(aiIntake.demoNote, /not evidence|measured ROI/)
  assert.equal(aiIntake.evolution, undefined)
  assert.match(aiIntake.prototypeSummary, /submit ideas, review possible duplicates, and compare ideas against configurable priorities/)
  assert.match(aiIntake.prototypeSummary, /Admin can then choose which ideas move into delivery/)
  assert.match(aiIntake.role.areas[0].detail, /ran UAT/)
  assert.match(aiIntake.decisions[1].detail, /Jira handoff/)
  assert.match(aiIntake.screens[3].alt, /Upper portion/)
  assert.doesNotMatch(aiIntake.screens[3].caption, /preview|reassess/i)
  assert.match(aiIntake.screens.find(screen => screen.id === 'intake').caption, /does not accept file uploads/)
  assert.match(aiIntake.screens.find(screen => screen.id === 'idea-detail').caption, /stays closed when an idea is added/)
  for (const screen of aiIntake.screens) {
    assert.ok(screen.alt.length > 50)
    assert.equal(screen.points, undefined)
    const png = readFileSync(new URL(`../public${screen.image}`, import.meta.url))
    assert.equal(png.subarray(1, 4).toString(), 'PNG')
    assert.equal(png.readUInt32BE(16), 1440)
    assert.equal(png.readUInt32BE(20), 1280)
  }
})

test('submission walkthrough starts in view and respects reduced motion', {
  skip: !process.env.PORTFOLIO_TEST_URL,
}, async () => {
  const browser = await chromium.launch({ headless: true })
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })
    await page.goto(new URL('/#/projects/ai-intake-prioritization', process.env.PORTFOLIO_TEST_URL).href)
    const video = page.getByLabel('Idea submission walkthrough')
    assert.equal(await video.evaluate(element => element.paused), true)
    await video.scrollIntoViewIfNeeded()
    await page.waitForFunction(() => {
      const element = document.querySelector('video[aria-label="Idea submission walkthrough"]')
      return element && !element.paused && element.currentTime > 0
    })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForFunction(() => document.querySelector('video[aria-label="Idea submission walkthrough"]').paused)
  } finally {
    await browser.close()
  }
})

test('intake browser acceptance checks (requires a running preview)', {
  skip: !process.env.PORTFOLIO_TEST_URL,
}, async () => {
  const browser = await chromium.launch({ headless: true })
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    const url = route => new URL(`/#${route}`, process.env.PORTFOLIO_TEST_URL).href
    await page.goto(url(`/projects/${aiIntake.slug}`))
    await page.getByRole('heading', { level: 1, name: aiIntake.title, exact: true }).waitFor()
    assert.match(await page.title(), /AI Idea Pipeline/)
    assert.equal(await page.locator('meta[name="description"]').getAttribute('content'), aiIntake.description)
    const hero = page.locator('main header').first()
    assert.equal((await hero.innerText()).split(aiIntake.meta.role).length - 1, 1)
    assert.equal((await hero.innerText()).split(aiIntake.meta.timeframe).length - 1, 1)
    assert.doesNotMatch(await page.locator('#business-problem').innerText(), /As Delivery Lead and Front-End Designer\/Builder/)
    assert.equal(await page.locator('article figure').count(), 6)
    assert.equal(await page.locator('#screen-designs img').count(), 4)
    const walkthrough = page.getByLabel('Idea submission walkthrough')
    await walkthrough.waitFor()
    assert.equal(await walkthrough.getAttribute('poster'), aiIntake.screens[0].image)
    assert.equal(await walkthrough.evaluate(video => video.controls && video.muted && video.paused), true)
    assert.equal(await walkthrough.locator('source').getAttribute('type'), 'video/webm')
    await page.getByText('Walkthrough transcript', { exact: true }).click()
    assert.match(await page.locator('#screen-designs').innerText(), /Invoice Exception Triage as a possible duplicate/)
    const sectionIds = await page.locator('main article section').evaluateAll(sections => sections.map(section => section.id).filter(Boolean))
    assert.deepEqual(sectionIds, aiIntake.sections.map(section => section.id))
    const text = await page.locator('main article').first().innerText()
    assert.equal(text.match(/Original pilot screens are confidential/g)?.length, 1)
    assert.match(text, /Delivery/)
    assert.match(text, /User experience/)
    assert.match(text, /Front end/)
    assert.match(text, /Engineers built and integrated the agents/)
    assert.match(text, /LangGraph/)
    assert.match(text, /Microsoft Agent Framework/)
    const feedback = page.locator('#stakeholder-feedback')
    assert.match(await feedback.innerText(), /stakeholders/)
    assert.match(await feedback.innerText(), /objectives and key results/)
    assert.match(await feedback.innerText(), /reassess existing ideas/)
    assert.doesNotMatch(await feedback.innerText(), /Microsoft|How the prototype responds/)
    assert.match(text, /Delivery/)
    assert.match(text, /AI Workflow/)
    assert.match(text, /sample scoring logic rather than live AI/)
    assert.match(text, /reviewed and refined them before moving the backlog to GitHub/)
    assert.match(await page.locator('#takeaways').innerText(), /internal use.*Internal demos/s)
    assert.equal(await page.locator('#working-outcome').count(), 0)
    assert.doesNotMatch(text, /NEEDS JAMIE|TODO|\d+%/)
    for (const [index, item] of aiIntake.decisions.entries()) {
      const cardText = await page.locator('#design-decisions article').nth(index).innerText()
      assert.equal(cardText.replace(/\s+/g, ' ').trim(), `${item.title} ${item.detail}`)
    }
    const takeawayCards = page.locator('#takeaways article')
    assert.equal(await takeawayCards.count(), aiIntake.takeaways.length)
    for (const [index, item] of aiIntake.takeaways.entries()) {
      assert.equal((await takeawayCards.nth(index).innerText()).replace(/\s+/g, ' ').trim(), `${item.title} ${item.detail}`)
    }
    const roleCards = page.locator('#my-role figure > div.grid > div')
    assert.equal(await roleCards.count(), 2)
    assert.equal(await roleCards.nth(0).locator('ul li').count(), await roleCards.nth(1).locator('ul li').count())
    const frontEnd = page.locator('#my-role').locator('div').filter({ has: page.getByRole('heading', { name: 'Front end', exact: true }) }).last()
    assert.equal(await frontEnd.locator('dl dt').count(), 3)
    assert.equal(await page.locator('#my-role img').count(), 0)
    assert.equal(await page.getByRole('link', { name: 'Explore Idea Lab', exact: true }).count(), 0)
    for (const screen of aiIntake.screens) {
      const image = page.locator('#screen-designs').getByRole('img', { name: screen.alt, exact: true })
      await image.scrollIntoViewIfNeeded()
      await image.evaluate(img => img.decode())
      assert.equal(await image.evaluate(img => img.naturalWidth), 1440)
      const enlarge = page.getByRole('button', { name: `Enlarge screen: ${screen.title}`, exact: true })
      await enlarge.click()
      const dialog = page.getByRole('dialog', { name: screen.title })
      assert.equal(await dialog.isVisible(), true)
      const fullSize = dialog.getByRole('link', { name: 'Open full-size image in a new tab' })
      assert.equal(await fullSize.getAttribute('href'), screen.image)
      assert.equal(await fullSize.getAttribute('target'), '_blank')
      if (screen.id === 'intake') {
        await page.keyboard.press('Escape')
      } else {
        await dialog.getByRole('button', { name: 'Close enlarged screen' }).click()
      }
      assert.equal(await dialog.count(), 0)
      assert.equal(await enlarge.evaluate(button => button === document.activeElement), true)
    }
    await page.evaluate(() => document.fonts.ready)
    for (const width of [1440, 1280, 1024, 768, 640, 375, 320]) {
      await page.setViewportSize({ width, height: 900 })
      assert.equal(await page.evaluate(() =>
        document.documentElement.scrollWidth > document.documentElement.clientWidth
      ), false, `Horizontal overflow at ${width}px`)
      assert.deepEqual(await page.locator('#design-decisions article h3').evaluateAll(headings => headings.filter(heading => heading.scrollWidth > heading.clientWidth).map(heading => heading.textContent)), [], `Decision titles overflow at ${width}px`)
      assert.deepEqual(await page.locator('#design-decisions article p').evaluateAll(paragraphs => paragraphs.filter(paragraph => paragraph.scrollWidth > paragraph.clientWidth).map(paragraph => paragraph.innerText)), [], `Decision descriptions overflow at ${width}px`)
      for (const screen of aiIntake.screens) {
        const image = page.locator('#screen-designs').getByRole('img', { name: screen.alt, exact: true })
        assert.equal(await image.evaluate(img => {
          const bounds = img.getBoundingClientRect()
          const frame = img.parentElement.getBoundingClientRect()
          return getComputedStyle(img).transform === 'none' &&
            bounds.left >= frame.left && bounds.right <= frame.right &&
            bounds.top >= frame.top && bounds.bottom <= frame.bottom &&
            Math.abs(bounds.width / bounds.height - img.naturalWidth / img.naturalHeight) < 0.01
        }), true, `${screen.id} screenshot is cropped at ${width}px`)
      }
    }
    const mobileEnlarge = page.getByRole('button', { name: `Enlarge screen: ${aiIntake.screens[0].title}`, exact: true })
    await mobileEnlarge.click()
    const mobileDialog = page.getByRole('dialog', { name: aiIntake.screens[0].title })
    assert.equal(await mobileDialog.isVisible(), true)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth), false)
    await mobileDialog.getByRole('button', { name: 'Close enlarged screen' }).click()
    assert.equal(await mobileEnlarge.evaluate(button => button === document.activeElement), true)
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.getByRole('navigation', { name: 'Case study sections' })
      .getByRole('link', { name: 'Decisions', exact: true }).click()
    assert.ok(page.url().endsWith(`#/projects/${aiIntake.slug}`))
    await page.getByRole('link', { name: 'All projects' }).click()
    await page.getByRole('link', { name: 'AI Idea Pipeline case study', exact: true }).waitFor()
    await page.goto(url('/'))
    const card = page.getByRole('link', { name: 'AI Idea Pipeline case study', exact: true })
    await card.waitFor()
    await card.focus()
    await page.keyboard.press('Enter')
    await page.getByRole('heading', { level: 1, name: aiIntake.title, exact: true }).waitFor()
    await page.goto(url('/projects/enterprise-designops-transformation'))
    await page.getByRole('heading', { level: 1, name: 'AI Investigation Search', exact: true }).waitFor()
    assert.equal(await page.getByRole('heading', { name: 'Business Problem', exact: true }).count(), 1)
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
})
