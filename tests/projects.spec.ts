import { expect, test } from '@playwright/test'
import { projects } from '../app/data/portfolio'

test('Fun Ad Blocker is filterable and exposes its implementation note and GitHub source', async ({ page }) => {
  for (const route of ['/', '/projects']) {
    await page.goto(route)
    await page.getByRole('button', { name: 'Browser Extensions', exact: true }).click()
    const card = page.getByRole('button', { name: 'View Fun Ad Blocker project details', exact: true })
    await expect(page.getByRole('button', { name: /View .+ project details/ })).toHaveCount(1)
    await expect(card.locator('.project-visual-adblock')).toBeVisible()
    await card.click()
    const dialog = page.getByRole('dialog', { name: 'Fun Ad Blocker', exact: true })
    await expect(dialog).toBeVisible()
    await expect(dialog).toContainText('removes all iframes')
    await expect(dialog).toContainText('reloading restores removed content')
    await expect(dialog).toContainText('chrome.storage.local')
    const source = dialog.getByRole('link', { name: /View source on GitHub/ })
    await expect(source).toHaveAttribute('href', 'https://github.com/Itsaquib/fun_extensions')
    await expect(source).toHaveAttribute('target', '_blank')
    await expect(source).toHaveAttribute('rel', 'noopener noreferrer')
    await page.keyboard.press('Escape')
    await expect(card).toBeFocused()
  }
})

test('All Projects opens from home, lists unique projects, and shows new project details', async ({ page }) => {
  await page.goto('/')
  const cards = page.getByRole('button', { name: /View .+ project details/ })
  await expect(cards).toHaveCount(4)
  await page.getByRole('button', { name: 'Full-stack', exact: true }).click()
  await expect(cards).toHaveCount(4)
  await page.getByRole('link', { name: `View all ${projects.length} projects` }).click()
  await expect(page).toHaveURL(/\/projects$/)
  await expect(page.getByRole('heading', { name: 'All projects.', exact: true })).toBeVisible()
  await expect(cards).toHaveCount(projects.length)
  expect(new Set(projects.map(project => project.id)).size).toBe(projects.length)
  for (const [name, detail] of [
    ['Ticketing System', 'Power BI'],
    ['Mortgage Assets Management', 'loan positions'],
    ['Payment Management', 'settlements'],
  ] as const) {
    await page.getByRole('button', { name: `View ${name} project details`, exact: true }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog).toContainText(detail)
    await page.keyboard.press('Escape')
    await expect(dialog).not.toBeVisible()
  }
  await page.getByRole('button', { name: 'Real-time', exact: true }).click()
  await expect(cards).toHaveCount(1)
  await page.reload()
  await expect(cards).toHaveCount(projects.length)
  await expect(page.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('link', { name: 'Projects', exact: true })).toHaveAttribute('aria-current', 'page')
})
