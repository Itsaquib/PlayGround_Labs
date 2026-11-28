import { expect, test } from '@playwright/test'

test('Power Cut card opens a solvable board, saves moves, and unlocks the next puzzle', async ({ page }) => {
  await page.goto('/playground')
  await page.evaluate(() => localStorage.removeItem('aquib-power-cut-best-v1'))
  await page.getByRole('link', { name: /Logic puzzle Power Cut/ }).click()
  await expect(page).toHaveURL(/\/playground\/power-cut$/)
  const tiles = page.getByRole('group', { name: 'Rotatable wire tiles' }).getByRole('button')
  await expect(tiles).toHaveCount(9)
  await expect(page.getByRole('button', { name: 'Next Puzzle' })).not.toBeVisible()
  const initial = await tiles.locator('.wire-rotation').evaluateAll(elements => elements.map(element => element.getAttribute('style')))
  await tiles.first().focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('.move-count')).toHaveText('1')
  // The canonical wire paths form the generated connected layout; restore their orientation through clicks.
  for (let index = 0; index < 9; index++) {
    const transform = await tiles.nth(index).locator('.wire-rotation').getAttribute('style')
    const angle = Number(transform?.match(/rotate\((\d+)deg\)/)?.[1])
    const rotations = (4 - angle / 90 % 4) % 4
    for (let turn = 0; turn < rotations; turn++) {
      if (await page.getByRole('button', { name: 'Next Puzzle' }).isVisible()) break
      await tiles.nth(index).click()
    }
    if (await page.getByRole('button', { name: 'Next Puzzle' }).isVisible()) break
  }
  await expect(page.getByRole('heading', { name: 'Lights on!' })).toBeVisible()
  const moves = Number(await page.locator('.move-count').textContent())
  expect(moves).toBeGreaterThan(0)
  await expect(page.locator('.best-count')).toHaveText(String(moves))
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('aquib-power-cut-best-v1') || '{}'))
  expect(saved['1']).toBe(moves)
  await page.getByRole('button', { name: 'Next Puzzle' }).click()
  await expect(page.locator('.puzzle-number')).toContainText('Puzzle 2')
  await expect(page.getByRole('button', { name: 'Next Puzzle' })).not.toBeVisible()
  await expect(page.locator('.move-count')).toHaveText('0')
  await page.getByRole('button', { name: 'Previous Puzzle' }).click()
  await expect(page.locator('.best-count')).toHaveText(String(moves))
  expect(await tiles.locator('.wire-rotation').evaluateAll(elements => elements.map(element => element.getAttribute('style')))).toEqual(initial)
  await page.reload()
  await expect(page.locator('.best-count')).toHaveText(String(moves))
  await page.getByRole('link', { name: 'Back to Playground' }).click()
  await expect(page).toHaveURL(/\/playground$/)
})
