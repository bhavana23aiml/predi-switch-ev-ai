import { test, expect } from '@playwright/test';

test('Demo startup completes once per session and never replays on navigation or reload', async ({ page }) => {
  const start = new Date('2026-01-01T12:00:00Z');
  await page.clock.install({ time: start });
  await page.clock.pauseAt(start);
  await page.goto('/');
  await expect(page.getByTestId('startup-screen')).toBeVisible();
  await expect(page.getByTestId('startup-screen')).toContainText('SIMULATION DRIVE MODE');
  await page.clock.runFor(1600);
  await expect(page.getByText('DEMO SYSTEM READY', { exact: true })).toBeVisible();
  await expect(page.getByTestId('startup-screen')).not.toContainText('SYSTEM ONLINE');
  await page.clock.runFor(200);
  await expect(page.getByTestId('startup-screen')).toHaveClass(/startup-leaving/);
  await page.clock.runFor(350);
  await expect(page.getByTestId('startup-screen')).toHaveCount(0);
  await expect(page.getByTestId('system-status')).toHaveText('DEMO SYSTEM ACTIVE');
  await page.clock.runFor(700);
  await page.getByRole('link', { name: 'AI Prediction Center', exact: true }).filter({ visible: true }).click();
  await expect(page.getByTestId('startup-screen')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'AI Prediction Center', exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByTestId('system-status')).toBeVisible();
  await expect(page.getByTestId('startup-screen')).toHaveCount(0);
  expect(await page.evaluate(() => sessionStorage.getItem('prediswitch-startup-seen'))).toBe('1');
});

test('Startup Skip reveals the cockpit immediately and preserves session completion', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('startup-screen')).toBeVisible();
  await page.getByRole('button', { name: 'SKIP', exact: true }).click();
  await expect(page.getByTestId('startup-screen')).toHaveCount(0);
  await expect(page.getByTestId('system-status')).toBeVisible();
  await page.reload();
  await expect(page.getByTestId('startup-screen')).toHaveCount(0);
  await expect(page.getByTestId('system-status')).toHaveText('DEMO SYSTEM ACTIVE');
});

test('Reduced motion skips startup and disables page, battery and chart motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByTestId('startup-screen')).toHaveCount(0);
  await expect(page.getByTestId('system-status')).toBeVisible();
  await expect(page.getByTestId('page-content')).toHaveCSS('animation-name', 'none');
  await expect(page.getByTestId('main-flow')).toHaveCSS('animation-name', 'none');
  await page.getByRole('link', { name: 'Battery Analytics', exact: true }).filter({ visible: true }).click();
  await expect(page.getByTestId('chart-voltage')).toBeVisible();
  await expect(page.getByTestId('chart-voltage').locator('.recharts-line')).toHaveCSS('animation-name', 'none');
});
