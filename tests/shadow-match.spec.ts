import { expect, test } from '@playwright/test'

test('Shadow Match card, lamp drag, object rotation, reset, and solved puzzle progression', async ({ page }) => {
  await page.goto('/playground')
  await page.getByRole('link', { name: /Spatial puzzle Shadow Match/ }).click()
  await expect(page).toHaveURL(/\/playground\/shadow-match$/)
  const shadow = page.locator('.current-shadow polygon').first()
  await expect(shadow).toHaveAttribute('points', /,/)
  await expect(page.locator('.object-control')).toHaveCount(1)
  const initial = await shadow.getAttribute('points')
  const initialScore = Number((await page.locator('.match-score').textContent())?.match(/\d+/)?.[0])
  expect(initialScore).toBeLessThan(90)
  const handle = await page.locator('.lamp-bulb').boundingBox()
  expect(handle).not.toBeNull()
  await page.mouse.move(handle!.x + handle!.width / 2, handle!.y + handle!.height / 2)
  await page.mouse.down()
  await page.mouse.move(handle!.x + handle!.width / 2 + 25, handle!.y + handle!.height / 2 + 10, { steps: 5 })
  await page.mouse.up()
  await expect(shadow).not.toHaveAttribute('points', initial!)
  const angle = page.getByRole('slider', { name: 'Object 1 rotation', exact: true })
  await angle.focus()
  await page.keyboard.press('Home')
  const beforeRotation = await shadow.getAttribute('points')
  await page.keyboard.press('ArrowRight')
  await expect(angle).toHaveValue('5')
  await expect(shadow).not.toHaveAttribute('points', beforeRotation!)
  await page.getByRole('button', { name: 'Reset Puzzle', exact: true }).click()
  await expect(shadow).toHaveAttribute('points', initial!)

  // Recover a reachable first-puzzle setup from the rendered rectangle geometry.
  // This uses the visible target, not a hidden answer or a production test hook.
  const points = (await page.locator('.target-outline polygon').first().getAttribute('points'))!.split(' ').map(pair => pair.split(',').map(Number))
  const dx = points[1]![0]! - points[0]![0]!
  const dy = points[1]![1]! - points[0]![1]!
  const scale = Math.hypot(dx, dy) / 80
  const x = points.reduce((sum, point) => sum + point[0]!, 0) / points.length
  const y = points.reduce((sum, point) => sum + point[1]!, 0) / points.length
  const solution = [
    [page.getByRole('slider', { name: /Lamp horizontal/ }), Math.round((scale * 240 - x) / (scale - 1) / 480 * 100)],
    [page.getByRole('slider', { name: /Lamp vertical/ }), Math.round((scale * 160 - y) / (scale - 1) / 320 * 100)],
    [angle, (Math.round(Math.atan2(dy, dx) * 180 / Math.PI / 5) * 5 + 360) % 360],
  ] as const
  const next = page.getByRole('button', { name: 'Next Puzzle', exact: true })
  for (const [input, value] of solution) {
    if (await next.isVisible()) break
    await input.evaluate((element, amount) => {
      const control = element as HTMLInputElement
      control.value = String(amount)
      control.dispatchEvent(new Event('input', { bubbles: true }))
    }, value)
  }
  await expect(next).toBeVisible()
  await expect(page.locator('.shadow-wall')).toHaveClass(/solved/)
  await expect(angle).toBeDisabled()
  expect(Number((await page.locator('.match-score').textContent())?.match(/\d+/)?.[0])).toBeGreaterThanOrEqual(90)
  await next.click()
  await expect(page.locator('.puzzle-label')).toContainText('Puzzle 2')
  await expect(page.locator('.object-control')).toHaveCount(2)
  await expect(next).not.toBeVisible()
  await expect(page.getByRole('slider', { name: 'Object 1 rotation', exact: true })).toBeEnabled()
  await page.getByRole('link', { name: 'Back to Playground' }).click()
  await expect(page).toHaveURL(/\/playground$/)
})
