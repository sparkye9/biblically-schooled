import { expect, test, type Page } from '@playwright/test'

// Thursday of Week 8 — a regular school day (Wednesday is co-op).
const THURSDAY = new Date('2026-10-15T09:00:00')

async function fresh(page: Page, date = THURSDAY) {
  await page.clock.setFixedTime(date)
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await expect(page.getByText('Today’s School')).toBeVisible()
}

function trackErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  // Vercel Analytics' script only exists on Vercel itself; its local 404 is expected. Failed loads are
  // checked by URL (newer Chromium reports them in the console without one).
  page.on('console', (m) => m.type() === 'error' && !m.text().startsWith('Failed to load resource') && errors.push(m.text()))
  page.on('response', (r) => r.status() >= 400 && !r.url().includes('/_vercel/') && errors.push(`${r.status()} ${r.url()}`))
  return errors
}

test('Today shows the active children (Amelia deactivated), the shared Bible lesson, and modes', async ({ page }) => {
  const errors = trackErrors(page)
  await fresh(page)
  await expect(page.getByRole('heading', { name: /Thursday, October 15, 2026/ })).toBeVisible()
  for (const name of ['Alijah', 'Olori-Joy', 'Seraiah']) await expect(page.getByRole('heading', { name, exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: /Amelia/ })).toHaveCount(0)
  await expect(page.getByText(/Bible · everyone together/)).toBeVisible()
  await page.getByRole('button', { name: /Minimum Day/ }).click()
  await expect(page.getByText(/together · 7 min/)).toBeVisible()
  await page.getByRole('button', { name: 'I need an easy day' }).click()
  await expect(page.getByText('Today’s 20-Minute Plan')).toBeVisible()
  expect(errors).toEqual([])
})

test('checking a lesson persists after reload and survives a mode switch', async ({ page }) => {
  await fresh(page)
  const box = page.getByRole('checkbox', { name: 'Bible done for Alijah' })
  await box.click()
  await expect(box).toHaveAttribute('aria-checked', 'true')
  await page.getByRole('button', { name: /Full Day/ }).click()
  await page.reload()
  await expect(page.getByRole('checkbox', { name: 'Bible done for Alijah' })).toHaveAttribute('aria-checked', 'true')
})

test('a missed day does not move the lesson; a taught day does', async ({ page }) => {
  await fresh(page)
  const header = page.getByText(/Week \d+ · Day \d of 4/)
  const before = await header.textContent()
  await page.clock.setFixedTime(new Date('2026-10-16T09:00:00'))
  await page.reload()
  await expect(page.getByText(/Week \d+ · Day \d of 4/)).toHaveText(before!) // nothing done Thursday → same lesson Friday
  await page.getByRole('checkbox', { name: 'Bible done for Alijah' }).click()
  await page.clock.setFixedTime(new Date('2026-10-19T09:00:00'))
  await page.reload()
  await expect(page.getByText(/Week \d+ · Day \d of 4/)).not.toHaveText(before!)
})

test('co-op day says so and offers to teach anyway', async ({ page }) => {
  await fresh(page, new Date('2026-10-14T09:00:00'))
  await expect(page.getByText('Wednesday is co-op day')).toBeVisible()
  await page.getByRole('button', { name: 'Do a lesson anyway' }).click()
  await expect(page.getByText(/Bible · everyone together/)).toBeVisible()
})

test('migrates saved data from the previous app version', async ({ page }) => {
  await page.clock.setFixedTime(THURSDAY)
  // Seed storage from a static page so the app can't save over it first.
  await page.goto('/offline.html')
  await page.evaluate(() => {
    localStorage.clear()
    localStorage.setItem(
      'biblically-schooled-v5',
      JSON.stringify({
        children: [
          { id: 'c-alijah', name: 'Alijah', grade: '1st Grade', gradeBand: '1st', householdId: 'h-venessa', color: 'child-alijah', childMode: true, lowDistraction: false },
          { id: 'c-test', name: 'Zion', grade: 'Kindergarten', gradeBand: 'k', householdId: 'h-venessa', color: 'child-olori', childMode: false, lowDistraction: false },
        ],
        readAloud: [{ id: 'b1', title: 'Charlotte’s Web', status: 'currently-reading', householdId: 'h-venessa' }],
        schoolYearStartDate: '2026-08-24',
      }),
    )
  })
  await page.goto('/')
  await expect(page.getByText('Welcome to the new Biblically Schooled.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Zion', exact: true })).toBeVisible()
  await page.goto('/library')
  await expect(page.getByText('Charlotte’s Web')).toBeVisible()
  expect(await page.evaluate(() => !!localStorage.getItem('biblically-schooled-v5'))).toBe(true)
})

test('restart flow offers a welcome-back review after time away', async ({ page }) => {
  await fresh(page)
  await page.getByRole('checkbox', { name: 'Bible done for Alijah' }).click()
  await page.clock.setFixedTime(new Date('2026-11-02T09:00:00'))
  await page.reload()
  await expect(page.getByText(/Welcome back! It’s been/)).toBeVisible()
  await page.getByRole('link', { name: /We’re starting again/ }).click()
  await page.getByRole('button', { name: /welcome-back review day/ }).click()
  await expect(page.getByText(/Welcome-back review day/)).toBeVisible()
})

test('print packet: every worksheet page renders fully, with pictures, and as a PDF', async ({ page }) => {
  await fresh(page)
  await page.goto('/print/packet?week=8&children=c-alijah,c-olori,c-seraiah,c-amelia&subjects=bible,literacy,math,handwriting&days=0,1,2,3&overview=1&checklists=1&key=1')
  await expect(page.locator('[data-ws-page]').first()).toBeVisible()
  const report = await page.evaluate(() => {
    const pages = [...document.querySelectorAll<HTMLElement>('[data-ws-page]')]
    return {
      count: pages.length,
      initials: pages.map((p) => p.querySelector('[data-student-initial]')?.getAttribute('data-student-initial') ?? ''),
      clipped: pages.filter((p) => {
        const c = p.querySelector<HTMLElement>('[data-ws-content]')!
        return c.scrollHeight > c.clientHeight + 2 || c.scrollWidth > c.clientWidth + 2
      }).map((p) => p.dataset.wsPage),
      missing: document.querySelectorAll('[data-missing-picture]').length,
    }
  })
  // Per child per week — Pre-K 6 (incl. 2 handwriting), K 8 (incl. 2 handwriting), 1st 6; two Pre-K copies
  expect(report.count).toBe(6 + 6 + 8 + 6)
  expect(report.initials.filter((n) => n === 'S').length).toBe(6)
  expect(report.initials.filter((n) => n === 'A').length).toBe(12)
  expect(report.clipped).toEqual([])
  expect(report.missing).toBe(0)
  await expect(page.getByText('Answer Key — Week 8')).toBeVisible()
  const pdf = await page.pdf({ format: 'Letter', printBackground: true })
  expect(pdf.byteLength).toBeGreaterThan(50_000)
})

test('kid view: big tasks, star progress, and a grown-up gate', async ({ page }) => {
  await fresh(page)
  await page.goto('/kid/c-olori')
  await expect(page.getByText('Hi Olori-Joy!')).toBeVisible()
  await page.getByRole('button', { name: /I did it!/ }).first().click()
  await expect(page.getByLabel(/1 of \d done/)).toBeVisible()
  await page.getByRole('button', { name: /Letter sounds/ }).click()
  await expect(page.getByRole('button', { name: 'Letter name' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Letter sound' })).toBeVisible()
  await page.getByRole('button', { name: 'Back' }).click()
  await page.getByRole('button', { name: /Grown-ups only/ }).click()
  await page.getByLabel('Answer').fill('0')
  await page.getByRole('button', { name: 'Leave', exact: true }).click()
  await expect(page.getByText('Not quite.')).toBeVisible()
})

test('every main page loads without errors and retired URLs redirect', async ({ page }) => {
  const errors = trackErrors(page)
  await fresh(page)
  for (const path of ['/week', '/curriculum', '/students', '/print', '/progress', '/library', '/library/family', '/settings', '/restart']) {
    await page.goto(path)
    await expect(page.locator('h1').first()).toBeVisible()
  }
  for (const [from, to] of [['/today', '/'], ['/printables', '/print'], ['/children', '/students'], ['/planner', '/week']]) {
    await page.goto(from)
    await expect(page).toHaveURL(url => url.pathname === to)
  }
  expect(errors).toEqual([])
})

test('@mobile Today and Print fit a phone screen without sideways scrolling', async ({ page }) => {
  await fresh(page)
  for (const path of ['/', '/week', '/print', '/progress']) {
    await page.goto(path)
    await expect(page.locator('h1').first()).toBeVisible()
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow, path).toBeLessThanOrEqual(1)
  }
  await expect(page.getByRole('navigation', { name: 'Quick' })).toBeVisible()
})

test('whole year: no worksheet page is clipped or missing a picture (36 weeks × 4 learners)', async ({ page }) => {
  test.setTimeout(300_000)
  await fresh(page)
  const problems: string[] = []
  for (let week = 1; week <= 36; week++) {
    await page.goto(`/print/packet?week=${week}&children=c-alijah,c-olori,c-seraiah,c-amelia&subjects=bible,literacy,math,handwriting&days=0,1,2,3&overview=0&checklists=0&key=0`)
    await expect(page.locator('[data-ws-page]').first()).toBeVisible()
    const r = await page.evaluate(() => ({
      count: document.querySelectorAll('[data-ws-page]').length,
      clipped: [...document.querySelectorAll<HTMLElement>('[data-ws-page]')]
        .filter((p) => {
          const c = p.querySelector<HTMLElement>('[data-ws-content]')!
          return c.scrollHeight > c.clientHeight + 2 || c.scrollWidth > c.clientWidth + 2
        })
        .map((p) => p.dataset.wsPage),
      missing: [...document.querySelectorAll<HTMLElement>('[data-missing-picture]')].map((e) => e.dataset.missingPicture),
    }))
    if (r.count !== 26) problems.push(`week ${week}: ${r.count} pages`)
    r.clipped.forEach((id) => problems.push(`clipped ${id}`))
    r.missing.forEach((m) => problems.push(`week ${week}: missing picture ${m}`))
  }
  expect(problems).toEqual([])
})

test('Video day lists this week’s videos from the vetted channels', async ({ page }) => {
  await fresh(page)
  await page.getByRole('button', { name: 'I need an easy day' }).click()
  await page.getByRole('link', { name: /Videos for this week/ }).click()
  await expect(page.getByRole('heading', { name: /Video day — Week 8/ })).toBeVisible()
  const hrefs = await page.locator('#videos').locator('..').locator('a[href^="https://www.youtube.com"]').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href))
  expect(hrefs.some((h) => h.includes('@saddlebackkids/search?query=Noah'))).toBe(true)
  expect(hrefs.every((h) => /youtube\.com\/(@(saddlebackkids|jackhartmann|numberblocks)\/search|results\?search_query=(Suitcase|SciShow))/.test(h))).toBe(true)
})

test('daily review: all 50 regular + 50 challenge sheets per child fit one page with every picture', async ({ page }) => {
  test.setTimeout(300_000)
  await fresh(page)
  await page.goto('/print/review?children=c-alijah,c-olori,c-seraiah&from=1&to=50&level=regular,challenge&key=1')
  await expect(page.locator('[data-ws-page]').first()).toBeVisible()
  const r = await page.evaluate(() => ({
    count: document.querySelectorAll('[data-ws-page]').length,
    clipped: [...document.querySelectorAll<HTMLElement>('[data-ws-page]')]
      .filter((p) => {
        const c = p.querySelector<HTMLElement>('[data-ws-content]')!
        return c.scrollHeight > c.clientHeight + 2 || c.scrollWidth > c.clientWidth + 2
      })
      .map((p) => p.dataset.wsPage),
    missing: [...document.querySelectorAll<HTMLElement>('[data-missing-picture]')].map((e) => e.dataset.missingPicture),
  }))
  expect(r.count).toBe(300)
  expect(r.clipped).toEqual([])
  expect(r.missing).toEqual([])
  await expect(page.getByText(/Answer Key — Daily review #1–50/)).toBeVisible()
})

test('focused career setup and catch-up preserve existing records @mobile', async ({ page }) => {
  await fresh(page)
  const box = page.getByRole('checkbox', { name: 'Bible done for Alijah' })
  await box.click()
  // Generic, synthetic mapping to check the setup UI, not a real career choice.
  await page.goto('/students#c-alijah=doctor&c-olori=speaker&c-seraiah=journalist&c-amelia=doctor')
  await expect(page.getByText('Apply your personalized setup')).toBeVisible()
  await expect(page.getByText('Amelia: Doctor · focused kid view')).toHaveCount(0)
  await page.getByRole('button', { name: 'Apply setup' }).click()
  await expect(page.getByLabel('Career exploration for Alijah')).toHaveValue('doctor')
  await page.reload()
  await expect(page.getByLabel('Career exploration for Alijah')).toHaveValue('doctor')
  await page.goto('/')
  await expect(page.getByRole('checkbox', { name: 'Bible done for Alijah' })).toHaveAttribute('aria-checked', 'true')
  await page.getByRole('button', { name: 'Seraiah', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Seraiah', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Olori-Joy', exact: true })).toHaveCount(0)
  await page.getByText('Career skills · one project per child each week').click()
  await expect(page.getByText(/Alijah · Doctor/)).toBeVisible()
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem('biblically-schooled-v6')!).pointer)
  await page.getByRole('checkbox', { name: 'Career practice done for Alijah' }).click()
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('biblically-schooled-v6')!).pointer)).toBe(before)
  await page.getByText('Catch up without rushing · reading and math').click()
  await page.getByRole('button', { name: /^Alijah:.*needs practice$/ }).first().click()
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('biblically-schooled-v6')!).pointer)).toBe(before)
  await page.goto('/kid/c-seraiah')
  await expect(page.getByRole('button', { name: 'I did it!' })).toHaveCount(1)
  await expect(page.getByText('Play & practice')).toHaveCount(0)
  await expect(page.getByText('Journalist practice · optional')).toHaveCount(0)
  // No horizontal overflow on a narrow phone.
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('recover saved partial learning, choose paper/extra days, and print level-matched packet @mobile',async({page})=>{
  await page.clock.setFixedTime(new Date('2026-12-29T09:00:00'))
  await page.goto('/')
  await expect(page.getByText('Today’s School')).toBeVisible()
  await page.evaluate(()=>{
    const key='biblically-schooled-v6'
    const s=JSON.parse(localStorage.getItem(key)!)
    s.pointer=72
    s.completions={'30|c-alijah|literacy':{at:'2026-10-22T12:00:00Z',date:'2026-10-22',mode:'standard'}}
    s.dayLog={30:{date:'2026-10-22',mode:'standard',easy:false}}
    localStorage.setItem(key,JSON.stringify(s))
  })
  await page.goto('/restart')
  await expect(page.getByText(/Last recorded instruction:/)).toContainText('Week 8, Day 3')
  await expect(page.getByText(/5 lesson blocks per week/)).toBeVisible()
  await page.getByRole('button',{name:'Resume here & apply schedule'}).click()
  await expect(page.getByText(/Week 8 · Day 3 of 4/)).toBeVisible()
  await expect(page.getByRole('checkbox',{name:'Literacy done for Alijah'})).toHaveAttribute('aria-checked','true')
  await expect(page.getByRole('button',{name:'Finish block & start next'})).toBeDisabled()
  await expect(page.getByRole('link',{name:'Print paper packets'})).toBeVisible()
  await page.getByRole('link',{name:'Print paper packets'}).click()
  await expect(page.getByRole('heading',{name:/Dad’s quick start/})).toBeVisible()
  for(const name of ['Alijah','Olori-Joy','Seraiah'])await expect(page.getByRole('heading',{name:name+'’s paper work'})).toBeVisible()
  await expect(page.getByRole('heading',{name:/Answer Key — Dad/})).toBeVisible()
  const report=await page.evaluate(()=>({
    pages:document.querySelectorAll('[data-ws-page]').length,
    missing:document.querySelectorAll('[data-missing-picture]').length,
    clipped:[...document.querySelectorAll<HTMLElement>('[data-ws-content]')].filter(c=>c.scrollHeight>c.clientHeight+2||c.scrollWidth>c.clientWidth+2).length
  }))
  expect(report.pages).toBeGreaterThanOrEqual(8)
  expect(report.missing).toBe(0)
  expect(report.clipped).toBe(0)
  await page.goto('/week')
  await expect(page.getByText('Upcoming shifted blocks')).toBeVisible()
  await expect(page.getByRole('link',{name:'Print the next three paper days'})).toBeVisible()
  await page.getByRole('link',{name:'Print the next three paper days'}).click()
  await expect(page.getByText('Next paper days · 4 blocks')).toBeVisible()
  await expect(page.getByRole('heading',{name:/Dad’s quick start/})).toHaveCount(4)
  const batchReport=await page.evaluate(()=>({
    missing:document.querySelectorAll('[data-missing-picture]').length,
    clipped:[...document.querySelectorAll<HTMLElement>('[data-ws-content]')].filter(c=>c.scrollHeight>c.clientHeight+2||c.scrollWidth>c.clientWidth+2).length
  }))
  expect(batchReport).toEqual({missing:0,clipped:0})
  await page.goto('/')
  for(const name of ['Alijah','Olori-Joy','Seraiah'])for(const subject of ['Bible','Literacy','Math','Handwriting','Language']){
    const item=page.getByRole('checkbox',{name:`${subject} done for ${name}`,exact:true})
    if(await item.count()&&await item.getAttribute('aria-checked')!=='true')await item.click()
  }
  await expect(page.getByRole('button',{name:'Finish block & start next'})).toBeEnabled()
  await page.getByRole('button',{name:'Finish block & start next'}).click()
  await expect(page.getByText('Block 2 of 2 today')).toBeVisible()
  await expect(page.getByText(/Week 8 · Day 4 of 4/)).toBeVisible()
})

test('name headers trace only through the chosen family week, then leave an empty line',async({page})=>{
  await fresh(page)
  for(const [id,initial,last] of [['c-seraiah','S',20],['c-olori','O',5],['c-alijah','A',0]] as const){
    for(const week of [...new Set([1,Math.max(1,last),Math.max(1,last+1),36])]){
      await page.goto(`/print/packet?week=${week}&children=${id}&days=1&subjects=bible,literacy,math,handwriting&key=0`)
      const header=page.locator('[data-name-practice]').first()
      await expect(header).toHaveAttribute('data-student-initial',initial)
      await expect(header).toHaveAttribute('data-name-week',String(week))
      await expect(header).toHaveAttribute('data-name-practice',week<=last?'trace':'write')
      if(week>last)expect(await header.locator('svg path').count()).toBe(0)
    }
  }
  // A child reading above grade still has their own name-writing schedule.
  await page.goto('/students')
  await page.getByLabel('Seraiah literacy level').selectOption('1st')
  await page.goto('/print/packet?week=20&children=c-seraiah&days=1&subjects=literacy&key=0')
  await expect(page.locator('[data-name-practice]').first()).toHaveAttribute('data-name-practice','trace')
  await expect(page.locator('[data-name-practice]').first()).toHaveAttribute('data-name-week','20')
  await page.goto('/print/review?children=c-seraiah&from=28&to=28&level=challenge&key=0')
  await expect(page.locator('[data-name-practice]').first()).toHaveAttribute('data-name-practice','write')
})
