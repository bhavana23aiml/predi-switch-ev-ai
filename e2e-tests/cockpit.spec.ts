import { test, expect, Page } from '@playwright/test';

const navigate = async (page: Page, name: string) => {
  await page.getByRole('link', { name, exact: true }).filter({ visible: true }).click();
  await expect(page.getByTestId('system-status')).toHaveText('DEMO SYSTEM ACTIVE');
  await expect(page.getByText('SYSTEM ONLINE', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Blynk Connected', { exact: true })).toHaveCount(0);
};

test('Mock cockpit scenarios, cached offline state, and all five pages', async ({ page }) => {
  const backendRequests: string[] = [];
  page.on('request', request => {
    const url = new URL(request.url());
    if (url.pathname.startsWith('/api/') || /blynk/i.test(url.hostname)) backendRequests.push(request.url());
  });
  await page.goto('/');
  await expect(page.getByText('DEMO SYSTEM ACTIVE', { exact: true })).toBeVisible();
  await expect(page.getByText('Blynk Simulation', { exact: true })).toBeVisible();
  await expect(page.getByTestId('voltage-value')).not.toHaveText('—');
  await expect(page.getByText('≈28.9 Wh nominal · 11.1 V × 2.6 Ah', { exact: true })).toBeVisible();
  await expect(page.getByText('Available energy not calibrated from SOC', { exact: true })).toBeVisible();
  await expect(page.getByText('REPORTED LEVEL', { exact: true })).toBeVisible();
  await expect(page.getByText('VOLTAGE WINDOW · NOT SOC', { exact: true })).toBeVisible();
  await expect(page.getByTestId('main-flow')).toHaveAttribute('data-active', 'true');
  await expect(page.getByTestId('reserve-flow')).toHaveAttribute('data-active', 'false');
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await page.getByRole('button', { name: 'Refresh AI', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Refresh AI', exact: true })).toBeEnabled();
  await page.getByLabel('Scenario').selectOption('approaching');
  await expect(page.getByText('SWITCH APPROACHING', { exact: true })).toBeVisible();
  await expect(page.getByTestId('prediction-forecast')).toHaveText('NOT APPLICABLE');
  await expect(page.getByTestId('reserve-module-state')).toHaveText('READY / STANDBY');
  await expect(page.getByText('EXPERIMENTAL', { exact: true })).toBeVisible();
  const cachedVoltage = await page.getByTestId('voltage-value').textContent();
  await page.getByLabel('Scenario').selectOption('offline');
  await expect(page.getByText('DEMO SYSTEM ACTIVE', { exact: true })).toBeVisible();
  await expect(page.getByText('Blynk Simulation', { exact: true })).toBeVisible();
  await expect(page.getByRole('alert')).toContainText('LAST KNOWN / CACHED DATA');
  await expect(page.getByRole('heading', { name: 'SIMULATED HARDWARE OFFLINE', exact: true })).toBeVisible();
  await expect(page.getByTestId('operational-content')).toHaveCSS('filter', 'blur(2px)');
  await expect(page.getByTestId('operational-content')).toHaveCSS('opacity', '0.5');
  await expect(page.getByRole('button', { name: 'Refresh AI', exact: true })).toBeDisabled();
  await expect(page.getByTestId('voltage-value')).toHaveText(cachedVoltage!);
  const received = await page.getByTestId('last-received').textContent();
  for (const id of ['runtime', 'forecast', 'condition']) {
    await expect(page.getByTestId(`prediction-${id}`)).toHaveText('OFFLINE');
  }
  await navigate(page, 'AI Prediction Center');
  await expect(page.getByTestId('prediction-runtime')).toHaveText('OFFLINE');
  await expect(page.getByTestId('last-received')).toHaveText(received!);
  await navigate(page, 'Battery Analytics');
  await expect(page.getByTestId('operational-content')).toHaveAttribute('data-offline', 'true');
  await navigate(page, 'Model Performance');
  await expect(page.getByText('1.6204 min', { exact: true })).toBeVisible();
  await expect(page.getByTestId('operational-content')).toHaveCount(0);
  await navigate(page, 'System Architecture');
  await expect(page.getByRole('heading', { name: 'Control stays at the edge.' })).toBeVisible();
  await expect(page.getByTestId('operational-content')).toHaveCount(0);
  await navigate(page, 'Cockpit Overview');
  await expect(page.getByTestId('voltage-value')).toHaveText(cachedVoltage!);
  await expect(page.getByTestId('last-received')).toHaveText(received!);
  await page.getByLabel('Scenario').selectOption('stable');
  await expect(page.getByText('DEMO SYSTEM ACTIVE', { exact: true })).toBeVisible();
  await expect(page.getByTestId('operational-content')).toHaveCSS('filter', 'blur(0px)');
  await expect(page.getByTestId('operational-content')).toHaveCSS('opacity', '1');
  await expect(page.getByRole('heading', { name: 'SIMULATED HARDWARE OFFLINE', exact: true })).not.toBeVisible();
  await expect(page.getByRole('button', { name: 'Refresh AI', exact: true })).toBeEnabled();
  await expect(page.getByText('STABLE', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Resume', exact: true }).click();
  await navigate(page, 'AI Prediction Center');
  await expect(page.getByText('voltage_slope_per_min', { exact: true })).toBeVisible();
  await navigate(page, 'Battery Analytics');
  await expect(page.getByRole('heading', { name: 'Voltage vs Time' })).toBeVisible();
  await expect(page.getByText('DEMO SESSION · LAST 120 SAMPLES', { exact: true })).toBeVisible();
  expect(backendRequests).toEqual([]);
});

test('Reserve path activates at transfer and main recovers above the recovery threshold', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await page.clock.runFor(500);
  await expect(page.getByText('DEMO SYSTEM ACTIVE', { exact: true })).toBeVisible();
  await page.getByLabel('Scenario').selectOption('approaching');
  await page.clock.runFor(400);
  await expect(page.getByTestId('reserve-module-state')).toHaveText('READY / STANDBY');
  await page.clock.runFor(75000);
  await expect(page.getByTestId('voltage-value')).toHaveText('11.80');
  await expect(page.getByTestId('main-flow')).toHaveAttribute('data-active', 'false');
  await expect(page.getByTestId('reserve-flow')).toHaveAttribute('data-active', 'true');
  await expect(page.getByTestId('reserve-module-state')).toHaveText('ACTIVE');
  await page.getByLabel('Scenario').selectOption('stable');
  await page.clock.runFor(400);
  await expect(page.getByTestId('main-flow')).toHaveAttribute('data-active', 'true');
  await expect(page.getByTestId('reserve-flow')).toHaveAttribute('data-active', 'false');
});

test('Mobile cockpit can navigate and reconnect while operational content is disabled', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByText('DEMO SYSTEM ACTIVE', { exact: true })).toBeVisible();
  await page.getByLabel('Scenario').selectOption('offline');
  await expect(page.getByRole('heading', { name: 'SIMULATED HARDWARE OFFLINE', exact: true })).toBeVisible();
  await expect(page.getByTestId('operational-content')).toHaveAttribute('inert', '');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
  await navigate(page, 'Model Performance');
  await expect(page.getByText('1.6204 min', { exact: true })).toBeVisible();
  await navigate(page, 'Cockpit Overview');
  await page.getByLabel('Scenario').selectOption('stable');
  await expect(page.getByText('DEMO SYSTEM ACTIVE', { exact: true })).toBeVisible();
  await expect(page.getByTestId('operational-content')).not.toHaveAttribute('inert');
});
