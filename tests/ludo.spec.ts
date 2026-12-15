import { test, expect } from '@playwright/test'
import { HOME, YARD, createLudo, moveToken, rollDie } from '../app/games/ludo'

test('a six allows entry or movement and keeps the turn', () => {
  const game = createLudo(3)
  rollDie(game, 4)
  expect(game.moves).toEqual([])
  expect(game.turn).toBe(1)
  rollDie(game, 6)
  moveToken(game, 2)
  expect(game.players[1]!.tokens).toEqual([YARD, YARD, 0, YARD])
  expect(game.turn).toBe(1)
  rollDie(game, 6)
  expect(game.moves).toEqual([0, 1, 2, 3])
  moveToken(game, 2)
  expect(game.players[1]!.tokens[2]).toBe(6)
  rollDie(game, 2)
  expect(game.moves).toEqual([2])
  moveToken(game, 2)
  expect(game.turn).toBe(2)
})

test('opposing tokens share start arrows and stars but are captured elsewhere', () => {
  const game = createLudo(4)
  const red = game.players[0]!
  const green = game.players[1]!
  // Green starts 13 squares ahead of Red on the 52-square track.
  for (const [redEnd, greenStep, expected] of [[8, 47, 47], [13, 0, 0], [14, 1, YARD]] as const) {
    game.turn = 0
    red.tokens[0] = redEnd - 2
    green.tokens[0] = greenStep
    rollDie(game, 2)
    moveToken(game, 0)
    expect(green.tokens[0]).toBe(expected)
  }
})

test('private lanes cannot capture, and only an exact roll wins', () => {
  const game = createLudo(2)
  const red = game.players[0]!
  const yellow = game.players[1]!
  red.tokens = [HOME, HOME, HOME, 50]
  yellow.tokens[0] = 25
  rollDie(game, 1)
  moveToken(game, 3)
  expect(yellow.tokens[0]).toBe(25)
  expect(game.won).toBe(false)
  game.turn = 0
  rollDie(game, 6)
  expect(game.moves).toEqual([])
  expect(game.turn).toBe(0)
  rollDie(game, 5)
  expect(game.moves).toEqual([3])
  moveToken(game, 3)
  expect(red.tokens).toEqual([HOME, HOME, HOME, HOME])
  expect(game.won).toBe(true)
  expect(game.turn).toBe(0)
})

test('Playground opens Ludo with selectable pawns and alternative move buttons', async ({ page }) => {
  await page.goto('/playground')
  await page.getByRole('link', { name: /Ludo/ }).click()
  await expect(page).toHaveURL(/\/playground\/ludo$/)
  await page.getByRole('button', { name: '2 players' }).click()
  const board = page.getByRole('group', { name: 'Ludo board' })
  const roll = page.getByRole('button', { name: 'Roll dice' })
  await expect(board.getByRole('button')).toHaveCount(8)
  await page.evaluate(() => { Math.random = () => 0.99 })
  await roll.click()
  await expect(page.getByRole('img', { name: 'Last roll: 6' })).toBeVisible()
  await board.getByRole('button', { name: 'Red token 1, in yard' }).click()
  await expect(roll).toBeEnabled()
  await expect(page.getByRole('status').filter({ hasText: 'Red’s turn' })).toContainText('Roll again')
  await page.evaluate(() => { Math.random = () => 0 })
  await roll.click()
  await expect(board.locator('button:enabled')).toHaveCount(1)
  await page.getByRole('group', { name: 'Legal moves' }).getByRole('button').click()
  await expect(page.getByRole('heading', { name: 'Yellow’s turn' })).toBeVisible()
  await expect(board.getByRole('button', { name: 'Red token 1, 55 steps from home' })).toBeVisible()
  await roll.click()
  await expect(page.getByRole('heading', { name: 'Red’s turn' })).toBeVisible()
  await page.getByRole('button', { name: 'New game' }).click()
  await page.getByRole('button', { name: 'Start game' }).click()
  await expect(board.getByRole('button', { name: /in yard/ })).toHaveCount(8)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('link', { name: 'Back to Playground' }).click()
  await expect(page).toHaveURL(/\/playground$/)
})

test('turn actions match the player and sound can be muted', async ({ page }) => {
  await page.goto('/playground/ludo')
  const roll = page.getByRole('button', { name: 'Roll dice' })
  const sound = page.getByRole('button', { name: 'Game sound' })
  const moves = page.getByRole('group', { name: 'Legal moves' })
  const turnColor = () => page.locator('.turn .eyebrow').evaluate(node => getComputedStyle(node).color)
  const colors = new Set<string>()
  await page.evaluate(() => {
    Math.random = () => 0
    const start = OscillatorNode.prototype.start
    OscillatorNode.prototype.start = function (time) {
      performance.mark('ludo-note')
      start.call(this, time)
    }
  })
  const notes = () => page.evaluate(() => performance.getEntriesByName('ludo-note').length)
  for (const name of ['Red', 'Green', 'Yellow', 'Blue']) {
    await expect(page.getByRole('heading', { name: name + '’s turn' })).toBeVisible()
    const color = await turnColor()
    colors.add(color)
    await expect(roll).toHaveCSS('background-color', color)
    await roll.press('Enter')
  }
  expect(colors.size).toBe(4)
  await expect(page.getByRole('heading', { name: 'Red’s turn' })).toBeVisible()
  await page.evaluate(() => { Math.random = () => 0.99 })
  await roll.press('Enter')
  await expect(moves.getByRole('button').first()).toHaveCSS('background-color', await turnColor())
  const afterRoll = await notes()
  expect(afterRoll).toBeGreaterThan(0)
  await moves.getByRole('button').first().click()
  await expect(roll).toBeEnabled()
  expect(await notes()).toBe(afterRoll + 1)

  await roll.click()
  const moveSix = moves.getByRole('button', { name: 'Move token 1 by 6' })
  await expect(moveSix).toBeVisible()
  const beforeSteps = await notes()
  await moveSix.click()
  await expect(roll).toBeEnabled()
  expect(await notes()).toBe(beforeSteps + 6)

  await sound.click()
  await expect(sound).toHaveAttribute('aria-pressed', 'false')
  await roll.click()
  await moveSix.click()
  await expect(roll).toBeEnabled()
  expect(await notes()).toBe(beforeSteps + 6)
})
