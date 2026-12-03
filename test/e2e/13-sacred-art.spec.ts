import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

for (const width of [375, 1280])
  for (const path of [
    '/sacred/f/ganesha',
    '/sacred/f/kartikeya',
    '/sacred/wonders',
    '/sacred/hindu',
  ])
    test(`${path} at ${width}: no sideways scroll, axe clean`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await page.waitForTimeout(600);
      const r = await new AxeBuilder({ page }).include('main').analyze();
      expect(r.violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
      const wide = await page.evaluate(
        () =>
          [...document.querySelectorAll('main *')].filter(
            (e) =>
              e.matches('.art-hero, .art-grid, .won-list, .won-deities') &&
              e.getBoundingClientRect().right > innerWidth + 1,
          ).length,
      );
      expect(wide).toBe(0);
    });

test('a Hindu figure shows credited art; the gallery zooms and closes', async ({ page }) => {
  await page.goto('/sacred/f/ganesha');
  const hero = page.getByTestId('hero-art');
  const stage = hero.locator('.d3-stage');
  await expect(async () => {
    await stage.focus();
    await page.keyboard.press('ArrowRight');
    expect(await stage.evaluate((e) => (e as HTMLElement).style.getPropertyValue('--yaw'))).toMatch(
      /deg/,
    );
  }).toPass();
  await hero.getByRole('button', { name: 'Pause' }).click();
  await expect(stage).toHaveAttribute('data-still', 'true');
  const img = hero.locator('img[data-front]');
  await expect(img).toHaveJSProperty('complete', true);
  expect(await img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(100);
  await expect(hero.locator('.art-credit a')).toHaveAttribute('href', /wikimedia|clevelandart/);
  await expect(async () => {
    await page.locator('.art-open').first().click();
    await expect(page.locator('dialog[open]')).toBeVisible({ timeout: 1000 });
  }).toPass();
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
});

test('Sikh, Jain and Buddhist figures never show an image', async ({ page }) => {
  for (const s of ['guru-nanak', 'mahavira', 'ananda']) {
    const r = await page.goto(`/sacred/f/${s}`);
    if (r?.status() !== 200) continue;
    await expect(page.getByTestId('hero-art')).toHaveCount(0);
  }
});

test('Surprise me shows a wonder with its source', async ({ page }) => {
  await page.goto('/sacred/wonders');
  await expect(async () => {
    await page.getByRole('button', { name: 'Surprise me' }).click();
    await expect(page.locator('.won-surprise')).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(page.locator('.won-surprise a')).toHaveAttribute('href', /^https:/);
});
