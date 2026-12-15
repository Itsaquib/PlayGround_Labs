import { expect, test } from '@playwright/test'

// A static Pages preview can supply its repository prefix; normal builds use /.
const base = process.env.NUXT_APP_BASE_URL || '/'
const path = (route = '') => `${base}${route}`

test('deployment serves assets, downloads, deep links, and interactive game navigation', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error' || /hydration mismatch/i.test(message.text())) errors.push(message.text())
  })
  await page.goto(path())
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Thoughtful code.')
  await expect(page.locator('a[download]')).toHaveCount(2)
  for (const anchor of await page.locator('a[download]').all()) {
    await expect(anchor).toHaveAttribute('href', path('Aquib_Resume_2026.pdf'))
  }
  const resume = await page.request.get(path('Aquib_Resume_2026.pdf'))
  expect(resume.status()).toBe(200)
  expect(resume.headers()['content-type']).toContain('application/pdf')
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', path('favicon.svg'))
  expect((await page.request.get(path('favicon.svg'))).status()).toBe(200)
  const styles = await page.locator('link[rel="stylesheet"]').evaluateAll(links => links.map(link => (link as HTMLLinkElement).getAttribute('href')!))
  expect(styles.length).toBeGreaterThan(0)
  for (const href of styles) {
    expect(new URL(href, page.url()).pathname.startsWith(path('_nuxt/')), href).toBe(true)
    expect((await page.request.get(href)).status()).toBe(200)
  }

  async function navigate(name: string | RegExp) {
    const toggle = page.getByRole('button', { name: 'Open navigation', exact: true })
    const mobile = await toggle.isVisible()
    if (mobile) await toggle.click()
    await page.getByRole('navigation', { name: mobile ? 'Mobile navigation' : 'Main navigation', exact: true }).getByRole('link', { name, exact: true }).click()
  }
  await navigate('Projects')
  await expect(page).toHaveURL(new RegExp(`${path('projects')}/?$`))
  await expect(page.getByRole('button', { name: /View .+ project details/ })).toHaveCount(8)
  await navigate(/Playground/)
  await expect(page.locator('.game-card')).toHaveCount(5)

  for (const slug of ['paint-mixer', 'power-cut', 'shadow-match', 'ludo', 'chain-lab']) {
    await page.locator(`.game-card[href="${path(`playground/${slug}`)}"]`).click()
    await expect(page).toHaveURL(new RegExp(`${path(`playground/${slug}`)}/?$`))
    // Refresh each deep link to test static HTML rather than router-only navigation.
    expect((await page.reload())?.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    if (slug === 'paint-mixer') {
      await page.getByRole('button', { name: 'Instructions', exact: true }).click()
      await expect(page.getByRole('dialog')).toBeVisible()
      await page.getByRole('button', { name: 'Close instructions' }).click()
      await expect(page.getByRole('slider').first()).toBeEnabled()
    } else if (slug === 'power-cut') {
      await expect(page.locator('.wire-tile')).toHaveCount(9)
      await page.locator('.wire-tile').first().click()
      await expect(page.locator('.move-count')).toHaveText('1')
    } else if (slug === 'chain-lab') {
      await page.locator('.chain-tile').first().click()
      await expect(page.locator('.chain-tile').first()).toHaveAttribute('aria-pressed', 'true')
    } else if (slug === 'ludo') {
      await page.getByRole('button', { name: '3 players' }).click()
      await expect(page.getByRole('button', { name: '3 players' })).toHaveAttribute('aria-pressed', 'true')
    } else {
      const rotation = page.getByRole('slider', { name: 'Object 1 rotation', exact: true })
      await expect(rotation).toBeEnabled()
      await rotation.focus()
      await page.keyboard.press('Home')
      await page.keyboard.press('ArrowRight')
      await expect(rotation).toHaveValue('5')
    }
    await page.getByRole('link', { name: 'Back to Playground', exact: true }).click()
    await expect(page).toHaveURL(new RegExp(`${path('playground')}/?$`))
  }
  expect(errors).toEqual([])
})
