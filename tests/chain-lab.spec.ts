import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { boards, directions, reactionWaves } from '../app/games/chainLab'

test('converging pulses queue one tile, and a loop back to a starter ends', () => {
  const { N, E, S, W } = directions
  // Both top corners reach the center of the top row; the bottom row feeds back.
  const board = {
    name: 'Loop', size: 3,
    tiles: [[E], [S], [W], [N], [S], [N], [N], [E, W], [N]],
  }
  expect(reactionWaves(board, [0, 2, 6])).toEqual([[0, 2, 6], [1, 3], [4], [7], [8], [5]])
  expect(() => reactionWaves(board, [0, 0, 1])).toThrow()
})

test('every board is solvable and every possible trio scores each tile at most once', () => {
  expect(boards).toHaveLength(5)
  for (const board of boards) {
    const { size, tiles } = board
    expect(tiles).toHaveLength(size ** 2)
    for (const [i, arrows] of tiles.entries()) {
      expect(arrows.length).toBeGreaterThan(0)
      for (const { row, col } of arrows) {
        const x = i % size + col
        const y = Math.floor(i / size) + row
        expect(x >= 0 && x < size && y >= 0 && y < size).toBe(true)
      }
    }
    let max = 0
    for (let a = 0; a < tiles.length; a++) {
      for (let b = a + 1; b < tiles.length; b++) {
        for (let c = b + 1; c < tiles.length; c++) {
          const fired = reactionWaves(board, [a, b, c]).flat()
          if (new Set(fired).size !== fired.length) throw new Error(`Duplicate on ${board.name}: ${a}, ${b}, ${c}`)
          max = Math.max(max, fired.length)
        }
      }
    }
    expect(max).toBe(tiles.length)
  }
})

test('select three, run in waves, retry and keep the highest score per board', async ({ page }) => {
  await page.goto('/playground')
  await page.getByRole('link', { name: /Strategy puzzle Chain Lab/ }).click()
  await expect(page).toHaveURL(/\/playground\/chain-lab$/)
  const tiles = page.locator('.chain-tile')
  const run = page.getByRole('button', { name: 'Run', exact: true })
  const best = page.locator('.stats b').last()
  await expect(tiles).toHaveCount(25)
  await tiles.nth(0).click()
  await tiles.nth(4).click()
  await expect(run).toBeDisabled()
  await tiles.nth(20).click()
  await expect(tiles.nth(1)).toHaveAttribute('aria-disabled', 'true')
  await tiles.nth(20).click()
  await expect(run).toBeDisabled()
  await tiles.nth(20).click()
  await run.click()
  await expect(page.locator('.firing')).not.toHaveCount(0)
  await expect(page.locator('.result')).toHaveText('25 reached · 0 missed Perfect!')
  await page.getByRole('button', { name: 'Retry' }).click()
  await expect(page.locator('.starter, .reached, .missed')).toHaveCount(0)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const i of [0, 1, 2]) await tiles.nth(i).click()
  await run.click()
  await expect(page.locator('.result')).toHaveText('20 reached · 5 missed')
  await expect(page.locator('.reached')).toHaveCount(20)
  await expect(page.locator('.missed')).toHaveCount(5)
  await expect(best).toHaveText('25')
  await page.getByRole('button', { name: /Board 4/ }).click()
  await expect(tiles).toHaveCount(36)
  await expect(best).toHaveText('—')
  await page.getByRole('button', { name: /Board 1/ }).click()
  await expect(tiles).toHaveCount(25)
  await page.reload()
  await expect(best).toHaveText('25')
  await page.getByRole('link', { name: 'Back to Playground' }).click()
  await expect(page).toHaveURL(/\/playground$/)
})

test('a copied link opens the scored board without changing personal records', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/playground/chain-lab?board=2')
  await expect(page.getByRole('heading', { name: /Crossroads/ })).toBeVisible()
  for (const i of [0, 1, 2]) await page.locator('.chain-tile').nth(i).click()
  await page.getByRole('button', { name: 'Run' }).click()
  await page.getByRole('button', { name: 'Copy score link' }).click()
  await expect(page.getByText('Copied!')).toBeVisible()
  const link = await page.evaluate(() => navigator.clipboard.readText())
  expect(link).toBe(page.url() + '&score=19')
  await page.evaluate(() => localStorage.clear())
  await page.goto(link)
  await expect(page.getByText('Target 19/25')).toBeVisible()
  await expect(page.locator('.stats b').last()).toHaveText('—')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  const report = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
  expect(report.violations).toEqual([])
})
