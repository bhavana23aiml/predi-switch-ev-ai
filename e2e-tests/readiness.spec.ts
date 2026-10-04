import { test, expect } from '@playwright/test';

const routes = [
  ['/', 'PrediSwitch-EV AI'], ['/predictions', 'AI Prediction Center'],
  ['/analytics', 'Battery Analytics'], ['/performance', 'Model Performance'], ['/architecture', 'System Architecture'],
];

test('All pages and refresh feedback fit a 320px mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [path, heading] of routes) {
    await page.goto(path);
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
    await expect(page.getByTestId('refresh-ai')).toBeEnabled();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${path} should not scroll horizontally`).toBeLessThanOrEqual(320);
    await page.getByTestId('refresh-ai').click();
    await expect(page.getByTestId('refresh-ai')).toHaveText('ANALYZING VEHICLE STATE...');
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${path} analyzing state should fit`).toBeLessThanOrEqual(320);
    await expect(page.getByTestId('refresh-ai')).toHaveText('AI STATE UPDATED');
  }
});

test('Startup keeps keyboard focus on Skip and hands it to the cockpit heading', async ({ page }) => {
  const start = new Date('2026-01-01T12:00:00Z');
  await page.clock.install({ time: start });
  await page.clock.pauseAt(start);
  await page.goto('/');
  const skip = page.getByRole('button', { name: 'SKIP', exact: true });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(skip).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('startup-screen')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'PrediSwitch-EV AI', exact: true })).toBeFocused();
});

test('Offline before first sample and rapid scenario changes do not fabricate or accept stale data', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const start = new Date('2026-01-01T12:00:00Z');
  await page.clock.install({ time: start });
  await page.clock.pauseAt(start);
  await page.goto('/');
  await page.getByLabel('Scenario').selectOption('offline');
  await page.clock.runFor(400);
  await expect(page.getByRole('alert')).toContainText('NO TELEMETRY AVAILABLE');
  await expect(page.getByTestId('last-received')).toHaveText('No samples received');
  await expect(page.getByTestId('voltage-value')).toHaveText('—');
  await expect(page.getByTestId('refresh-ai')).toBeDisabled();
  await page.getByLabel('Scenario').selectOption('stable');
  await page.clock.runFor(400);
  await expect(page.getByTestId('refresh-ai')).toBeEnabled();
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  const cached = await page.getByTestId('voltage-value').textContent();
  await page.getByTestId('refresh-ai').click();
  await page.getByLabel('Scenario').selectOption('approaching');
  await page.getByLabel('Scenario').selectOption('offline');
  await page.clock.runFor(800);
  await expect(page.getByTestId('voltage-value')).toHaveText(cached!);
  await expect(page.getByTestId('prediction-runtime')).toHaveText('OFFLINE');
  await expect(page.getByTestId('refresh-ai')).toHaveText('Refresh AI');
  await page.getByLabel('Scenario').selectOption('stable');
  await page.clock.runFor(400);
  await expect(page.getByTestId('refresh-ai')).toBeEnabled();
  await expect(page.getByRole('button', { name: 'Resume', exact: true })).toBeEnabled();
});
