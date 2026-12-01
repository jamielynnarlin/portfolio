import assert from 'node:assert/strict'
import test from 'node:test'
import { chromium } from 'playwright'

const base = process.env.PORTFOLIO_TEST_URL
const url = route => new URL(`/#${route}`, base).href

test('desktop prototypes open as interactive full-screen workspaces while mobile stays in a phone frame', { skip: !base, timeout: 120000 }, async () => {
  const browser = await chromium.launch({ headless: true })
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    for (const id of ['idea-pipeline', 'ediscovery-ai', 'restaurant-dashboard', 'investigation-platform']) {
      await page.goto(url(`/prototypes/${id}`))
      const workspace = id === 'idea-pipeline' ? page.locator('.idea-pipeline') : page.locator('.desktop-prototype')
      await workspace.waitFor()
      assert.ok(await workspace.evaluate(element => element.getBoundingClientRect().width >= window.innerWidth - 1), `${id} should fill the viewport`)
      assert.equal(await page.locator('#root > div > nav').count(), 0)
      assert.equal(await page.locator('#root > div > footer').count(), 0)
      assert.equal(await page.getByLabel('Ask me anything').count(), 0)
      if (id === 'idea-pipeline') {
        await page.getByRole('button', { name: 'New Submission', exact: true }).click()
        await page.getByRole('heading', { name: 'Submit your idea' }).waitFor()
      } else if (id === 'ediscovery-ai') {
        await page.getByRole('button', { name: /Build Review Protocol/ }).click()
        await page.getByRole('button', { name: /SEC Investigation Revenue recognition/ }).waitFor()
      } else if (id === 'restaurant-dashboard') {
        await page.getByRole('button', { name: /Reply to reviews/ }).click()
        await page.getByRole('button', { name: /AI Draft Reply/ }).first().waitFor()
      } else {
        await page.getByLabel('Search documents').fill('audit')
        await page.getByRole('button', { name: 'Search', exact: true }).last().click()
        assert.match(await workspace.innerText(), /1 sample results/)
      }
    }
    await page.goto(url('/prototypes/mobile-task-tracker'))
    await page.getByRole('heading', { name: 'Event Staffing App', exact: true }).waitFor()
    assert.equal(await page.locator('.desktop-prototype').count(), 0)
    assert.equal(await page.locator('[style*="width: 320px"][style*="height: 680px"]').count(), 1)
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
})

test('project and prototype titles match across cards and destinations', { skip: !base, timeout: 120000 }, async () => {
  const browser = await chromium.launch({ headless: true })
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
    const studies = [
      { title: 'AI Idea Pipeline', prototype: 'idea-pipeline', project: 'ai-intake-prioritization', isIdeaPipeline: true },
      { title: 'AI Investigation Search', prototype: 'investigation-platform', project: 'enterprise-designops-transformation' },
      { title: 'AI Document Review', prototype: 'ediscovery-ai', project: 'llm-integration-strategy' },
    ]
    await page.goto(url('/projects'))
    for (const study of studies) {
      const card = page.locator(`[data-project-card="/projects/${study.project}"]`)
      await card.waitFor()
      assert.equal(await card.getByRole('link', { name: `${study.title} case study`, exact: true }).count(), 1)
      assert.match(await card.getByRole('link', { name: `Explore Prototype: ${study.title}` }).getAttribute('href'), new RegExp(`#/prototypes/${study.prototype}$`))
    }
    for (const study of [
      { title: 'Mobile Task Tracker', prototype: 'mobile-task-tracker', project: 'mobile-task-tracker' },
      { title: 'Restaurant Owner Portal', prototype: 'restaurant-dashboard', project: 'restaurant-portal-redesign' },
    ]) {
      const card = page.locator(`[data-project-card="/projects/${study.project}"]`)
      assert.match(await card.getByRole('link', { name: `Explore Prototype: ${study.title}` }).getAttribute('href'), new RegExp(`#/prototypes/${study.prototype}$`))
    }
    await page.goto(url('/prototypes'))
    for (const study of studies) await page.getByRole('heading', { name: study.title, exact: true }).waitFor()
    assert.equal(await page.getByRole('img', { name: 'AI Idea Pipeline priority matrix and ranked idea dashboard' }).evaluate(image => image.complete && image.naturalWidth > 0), true)
    for (const study of studies) {
      await page.goto(url(`/prototypes/${study.prototype}`))
      if (study.isIdeaPipeline) await page.getByRole('button', { name: study.title, exact: true }).waitFor()
      else assert.match(await page.locator('.desktop-prototype-bar').innerText(), new RegExp(study.title))
      await page.waitForFunction(title => document.title === `${title} Prototype | Jamie Arlin`, study.title)
      assert.equal(await page.title(), `${study.title} Prototype | Jamie Arlin`)
      await page.goto(url(`/projects/${study.project}`))
      await page.getByRole('heading', { level: 1, name: study.title, exact: true }).waitFor()
      await page.waitForFunction(title => document.title.includes(title), study.title)
      assert.match(await page.title(), new RegExp(study.title))
    }
  } finally {
    await browser.close()
  }
})

test('desktop prototypes support guided and independent exploration', { skip: !base, timeout: 120000 }, async () => {
  const browser = await chromium.launch({ headless: true })
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(url('/prototypes/ediscovery-ai'))
    const guide = page.getByRole('checkbox', { name: 'Guided tutorial' })
    await page.getByRole('heading', { name: 'Early Case Assessment' }).waitFor()
    const conceptLabels = await page.locator('button[aria-label$=" documents"]').evaluateAll(buttons => buttons.map(button => {
      const circle = button.firstElementChild.getBoundingClientRect()
      const label = button.firstElementChild.firstElementChild.getBoundingClientRect()
      const radius = circle.width / 2
      const centerX = circle.left + radius
      const centerY = circle.top + radius
      const farthestCorner = Math.max(...[label.left, label.right].flatMap(x => [label.top, label.bottom].map(y => Math.hypot(x - centerX, y - centerY))))
      return { name: button.getAttribute('aria-label'), clearance: radius - farthestCorner }
    }))
    assert.equal(conceptLabels.length, 5)
    for (const label of conceptLabels) assert.ok(label.clearance >= 2, `${label.name} should fit within its circle`)
    await page.getByRole('button', { name: 'Board Minutes: 189 documents' }).click()
    assert.match(await page.getByRole('status').innerText(), /Board Minutes: 189 documents/)
    assert.equal(await page.locator('.desktop-prototype-content').count(), 1)
    assert.equal(await page.locator('.desktop-prototype-content > div').evaluate(element => Math.round(element.getBoundingClientRect().width)), 1440)
    assert.equal(await page.locator('header nav').count(), 0)
    assert.equal(await guide.isChecked(), true)
    await page.getByRole('button', { name: /Build Review Protocol/ }).click()
    await page.getByRole('button', { name: /SEC Investigation Revenue recognition/ }).click()
    await page.getByRole('button', { name: 'ECA Context' }).click()
    await page.getByRole('button', { name: 'Marketing newsletters' }).click()
    assert.match(await page.locator('textarea').inputValue(), /Exclude: Marketing newsletters\./)
    await page.getByRole('button', { name: 'Marketing newsletters' }).click()
    assert.doesNotMatch(await page.locator('textarea').inputValue(), /Exclude: Marketing newsletters\./)
    await page.getByRole('button', { name: /Test on Subset First/ }).click()
    await page.getByRole('button', { name: /Apply to Full Corpus/ }).click()
    const download = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Export Results' }).click()
    assert.equal((await download).suggestedFilename(), 'review-results.csv')
    await page.getByRole('button', { name: 'Begin Production (demo)' }).click()
    assert.match(await page.getByRole('status').innerText(), /locally/)
    await page.getByRole('button', { name: 'Protocol Builder', exact: true }).click()
    assert.match(await page.locator('textarea').inputValue(), /revenue recognition/)
    await page.getByRole('button', { name: 'AI Assist' }).click()
    await page.getByLabel('Ask the review assistant').fill('How should I review the protocol?')
    await page.getByRole('button', { name: 'Send question' }).click()
    assert.match(await page.locator('.desktop-prototype-content').innerText(), /Try one of those, or rephrase/)
    await guide.uncheck()
    assert.equal(await page.locator('.prototype-guide p').count(), 0)
    await page.reload()
    assert.equal(await guide.isChecked(), false)
    await page.goto(url('/prototypes/idea-pipeline'))
    assert.equal(await page.getByRole('checkbox', { name: 'Guided tutorial' }).isChecked(), false)
    await page.getByRole('checkbox', { name: 'Guided tutorial' }).check()
    assert.match(await page.locator('.prototype-guide p').innerText(), /Matrix/)
    await page.goto(url('/prototypes'))
    const pipelineLink = page.getByRole('link', { name: /AI Idea Pipeline Idea Intake and Prioritization/ })
    await pipelineLink.waitFor()
    assert.match(await pipelineLink.getAttribute('href'), /idea-pipeline/)
    await page.goto(url('/prototypes/mobile-task-tracker'))
    await page.getByRole('heading', { name: 'Event Staffing App', exact: true }).waitFor()
    assert.equal(await page.locator('.desktop-prototype').count(), 0)
    assert.equal(await page.locator('.prototype-guide').count(), 0)
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
})

test('document review case study keeps its evidence and prototype link on mobile', { skip: !base, timeout: 120000 }, async () => {
  const browser = await chromium.launch({ headless: true })
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 900 }, reducedMotion: 'reduce' })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(url('/projects/llm-integration-strategy'))
    await page.getByRole('heading', { name: 'AI Document Review', exact: true }).waitFor()
    const overview = page.getByLabel('Project overview')
    assert.match(await overview.innerText(), /Product Owner, UX Manager/)
    assert.match(await overview.innerText(), /PM, engineering lead/)
    assert.match(await overview.innerText(), /Case assessment, review protocol/)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth), false)
    for (const result of ['90%', '3x', '96%', '$2M']) {
      assert.equal(await overview.getByText(result, { exact: true }).count(), 1)
    }
    assert.deepEqual(await page.locator('article > div section > h2').allTextContents(), ['Challenge', 'Stakes', 'Request', 'Discovery', 'Insight', 'Decisions', 'Delivery', 'Outcomes', 'Takeaways'])
    assert.equal(await page.locator('#decisions figure').count(), 5)
    for (const design of ['Case Assessment', 'Protocol Builder', 'Review Parameters']) {
      assert.equal(await page.getByLabel(`${design} design`).locator('[inert].pointer-events-none').count(), 1)
    }
    assert.equal(await page.getByRole('heading', { name: 'Insight', exact: true }).count(), 1)
    assert.equal(await page.getByRole('heading', { name: 'Rebuilt with todays AI', exact: true }).count(), 0)
    assert.match(await page.locator('main > div > article').innerText(), /Errors quadrupled on complex threads/)
    assert.equal(await page.locator('main > div > article details:not([open])').count(), 0)
    assert.match(await page.locator('#why-it-mattered').innerText(), /One missed privilege call/)
    const discoveryText = await page.locator('#discovery').innerText()
    for (const finding of ['private flagging systems', 'restart an entire production cycle', 'PMs cost overruns', '50 docs/hr', 'human judgment was irreplaceable']) {
      assert.ok(discoveryText.includes(finding), `finding should be visible: ${finding}`)
    }
    assert.match(discoveryText, /AI-assisted volume prediction/)
    assert.match(discoveryText, /Court-ready reporting/)
    const jump = page.getByRole('button', { name: 'Route documents by confidence' })
    await jump.focus()
    await page.keyboard.press('Enter')
    const parameters = page.locator('#decisions article').filter({ has: page.getByRole('heading', { name: 'Route documents by confidence' }) })
    assert.equal(await page.evaluate(() => document.activeElement.id), 'decision-route-documents-by-confidence')
    assert.match(await parameters.innerText(), /Errors jumped from 3% to 12%/)
    assert.match(await parameters.innerText(), /Trade-off:.*attorneys retain the final judgment/)
    assert.match(await page.locator('#engineering').innerText(), /Each prompt change tested on 500\+ labeled docs/)
    assert.match(await page.locator('#outcomes').innerText(), /Every decision shows reasoning/)
    assert.match(await page.locator('#takeaways').innerText(), /Two weeks of discovery/)
    assert.match(await page.locator('#decisions').innerText(), /Evidence chronology linked to sources/)
    assert.match(await page.locator('#decisions').innerText(), /Submitted to forensics team - all resolved/)
    assert.match(await page.locator('#decisions').innerText(), /Recovery attempted - 6 of 8 restored/)
    await page.getByRole('link', { name: /Try the prototype/ }).scrollIntoViewIfNeeded()
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth), false)
    const decisions = page.locator('#decisions')
    assert.match(await decisions.getByRole('link', { name: /Try the prototype/ }).getAttribute('href'), /prototypes\/ediscovery-ai/)
    const rows = page.locator('#outcomes li')
    assert.match(await rows.first().innerText(), /Before:/)
    assert.match(await rows.first().innerText(), /After:/)
    await page.setViewportSize({ width: 375, height: 900 })
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth), false)
    await page.setViewportSize({ width: 1440, height: 900 })
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth), false)
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    const overviewBottom = await overview.evaluate(element => element.getBoundingClientRect().bottom)
    assert.ok(overviewBottom <= 900, 'project overview should fit above the fold at 1440x900')
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
})

test('eDiscovery co-pilot filters, cites sources, and confirms flags across views', { skip: !base, timeout: 120000 }, async () => {
  const browser = await chromium.launch({ headless: true })
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
    const errors = []
    const assistantRequests = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(url('/prototypes/ediscovery-ai'))
    page.on('request', request => {
      if (['fetch', 'xhr'].includes(request.resourceType())) assistantRequests.push(request.url())
    })
    await page.getByRole('button', { name: 'Subset Test', exact: true }).click()
    await page.getByRole('button', { name: 'Ask AI', exact: true }).click()
    await page.getByRole('button', { name: 'Find all emails mentioning Q4 revenue' }).click()
    assert.match(await page.locator('.desktop-prototype-content').innerText(), /Showing 1 of 6/)
    await page.getByRole('button', { name: 'View source: RE: Q4 Revenue Discussion' }).last().click()
    const dialog = page.getByRole('dialog')
    assert.match(await dialog.innerText(), /NEXUS000234/)
    assert.match(await dialog.innerText(), /revised recognition schedule/)
    await page.getByRole('button', { name: 'Close source' }).click()
    await page.getByLabel('Ask the review assistant').fill('exclude the CFO from q4 revenue emails')
    await page.getByRole('button', { name: 'Send question' }).click()
    assert.match(await page.locator('.desktop-prototype-content').innerText(), /Try one of those, or rephrase/)
    assert.match(await page.locator('.desktop-prototype-content').innerText(), /Showing 1 of 6/)
    await page.getByRole('button', { name: 'Flag documents with high urgency' }).click()
    assert.match(await page.locator('.desktop-prototype-content').innerText(), /Showing 2 of 6/)
    assert.equal(await page.getByText('Flagged for review').and(page.locator(':visible')).count(), 0)
    await page.getByRole('button', { name: 'Confirm flags' }).click()
    assert.equal(await page.getByText('Flagged for review').and(page.locator(':visible')).count(), 2)
    await page.getByRole('button', { name: 'Close AI Co-Pilot' }).click()
    await page.getByRole('button', { name: 'Review Results', exact: true }).click()
    assert.match(await page.locator('.desktop-prototype-content').innerText(), /Showing 8 of 8/)
    assert.equal(await page.getByText('Flagged for review').and(page.locator(':visible')).count(), 2)
    await page.getByRole('button', { name: 'Ask AI', exact: true }).click()
    await page.getByLabel('Ask the review assistant').fill('show privileged emails')
    await page.getByRole('button', { name: 'Send question' }).click()
    assert.match(await page.locator('.desktop-prototype-content').innerText(), /1 document matches/)
    assert.match(await page.locator('.desktop-prototype-content').innerText(), /Showing 1 of 8/)
    await page.getByRole('button', { name: 'Clear co-pilot filter' }).click()
    assert.match(await page.locator('.desktop-prototype-content').innerText(), /Showing 8 of 8/)
    await page.getByRole('button', { name: 'Close AI Co-Pilot' }).click()
    await page.getByRole('button', { name: 'Privilege & Redaction' }).click()
    assert.match(await page.locator('.desktop-prototype-content').innerText(), /Privilege and Redaction Review/)
    await page.getByRole('button', { name: 'Mark redaction' }).first().click()
    assert.equal(await page.getByRole('button', { name: 'Marked for redaction' }).count(), 1)
    await page.getByRole('button', { name: 'Withhold' }).first().click()
    assert.equal(await page.getByRole('button', { name: 'Withhold' }).first().getAttribute('aria-pressed'), 'true')
    await page.getByRole('button', { name: 'Evidence Timeline' }).click()
    assert.match(await page.locator('.desktop-prototype-content').innerText(), /Evidence Chronology/)
    assert.equal(await page.getByRole('button', { name: /Open chronology source:/ }).count(), 5)
    await page.getByRole('button', { name: 'Reset demo' }).click()
    await page.getByRole('button', { name: 'Review Results', exact: true }).click()
    assert.equal(await page.getByText('Flagged for review').and(page.locator(':visible')).count(), 0)
    assert.deepEqual(errors, [])
    assert.deepEqual(assistantRequests, [])
  } finally {
    await browser.close()
  }
})

test('restaurant owner portal supports local review, event, and funding workflows', { skip: !base, timeout: 120000 }, async () => {
  const browser = await chromium.launch({ headless: true })
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(url('/prototypes/restaurant-dashboard'))
    await page.getByRole('button', { name: /Reply to reviews/ }).click()
    await page.getByRole('button', { name: /AI Draft Reply/ }).first().click()
    await page.getByRole('button', { name: 'Save reply (demo)' }).click()
    assert.match(await page.locator('.desktop-prototype-content').innerText(), /Your reply:/)
    await page.getByRole('button', { name: /Events/ }).first().click()
    await page.getByRole('button', { name: '+ New Event' }).click()
    await page.getByLabel('Event name').fill('Spring dinner')
    await page.getByRole('button', { name: 'Save event' }).click()
    assert.equal(await page.getByRole('heading', { name: 'Spring dinner' }).count(), 1)
    await page.getByRole('button', { name: /Funding/ }).first().click()
    await page.getByRole('button', { name: 'Start funding application' }).click()
    assert.match(await page.getByRole('status').innerText(), /No funding request was sent/)
    await page.getByRole('button', { name: /Events/ }).first().click()
    await page.getByRole('heading', { name: 'Spring dinner' }).waitFor()
    assert.equal(await page.getByRole('heading', { name: 'Spring dinner' }).count(), 1)
    await page.getByRole('button', { name: /Ask AI/ }).first().click()
    assert.match(await page.locator('.prototype-guide p').innerText(), /suggested question/)
    await page.setViewportSize({ width: 320, height: 800 })
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth), false)
    assert.equal(await page.locator('.desktop-prototype-scroll-hint').isVisible(), true)
    assert.ok(await page.locator('.desktop-prototype-content').evaluate(element => element.scrollWidth > element.clientWidth))
    await page.getByRole('button', { name: 'Reset demo' }).click()
    await page.getByRole('button', { name: /Events/ }).first().click()
    assert.equal(await page.getByRole('heading', { name: 'Spring dinner' }).count(), 0)
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
})

test('investigation search, source review, flags, and report use sample documents', { skip: !base, timeout: 120000 }, async () => {
  const browser = await chromium.launch({ headless: true })
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(url('/prototypes/investigation-platform'))
    await page.getByLabel('Search documents').fill('audit')
    await page.getByRole('button', { name: 'Search', exact: true }).last().click()
    assert.match(await page.locator('.desktop-prototype-content').innerText(), /1 sample results/)
    await page.getByRole('button', { name: 'Verify Sources' }).click()
    await page.getByRole('heading', { name: 'Audit Committee Notes' }).waitFor()
    await page.getByRole('button', { name: 'Flag', exact: true }).click()
    await page.getByRole('button', { name: 'Confirm', exact: true }).click()
    await page.getByRole('button', { name: 'Add to Report' }).click()
    await page.getByRole('button', { name: 'Search', exact: true }).click()
    await page.getByRole('button', { name: 'Saved', exact: true }).click()
    await page.getByRole('button', { name: 'Audit Committee Notes', exact: true }).click()
    assert.equal(await page.getByRole('button', { name: 'Unflag' }).getAttribute('aria-pressed'), 'true')
    assert.equal(await page.getByRole('button', { name: 'Confirmed' }).getAttribute('aria-pressed'), 'true')
    await page.getByRole('button', { name: 'Search', exact: true }).click()
    await page.getByRole('button', { name: 'Reports', exact: true }).click()
    assert.equal(await page.getByRole('button', { name: 'Audit Committee Notes', exact: true }).count(), 1)
    await page.getByRole('button', { name: 'AI Search', exact: true }).click()
    await page.getByLabel('Search documents').fill('nothingmatches')
    await page.getByRole('button', { name: 'Search', exact: true }).last().click()
    assert.match(await page.locator('.desktop-prototype-content').innerText(), /No sample documents match/)
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
})
