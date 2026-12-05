import { expect, test } from '@playwright/test';

test.describe('Insights journey', () => {
  test('dashboard shows 10,000 headcount and country rows', async ({ page }) => {
    await page.goto('/insights');

    await expect(page.getByRole('heading', { name: 'Insights' })).toBeVisible();

    const summary = page.getByLabel('Org summary');
    await expect(summary.getByText('Headcount')).toBeVisible();
    await expect(summary.getByText('10,000')).toBeVisible();
    await expect(summary.getByText('Countries')).toBeVisible();
    await expect(summary.getByText('8', { exact: true })).toBeVisible();
    await expect(summary.getByText(/exchange rates as of/i)).toBeVisible();

    const byCountry = page.getByRole('table', { name: /pay by country/i });
    await expect(byCountry).toBeVisible();
    await expect(byCountry.getByText('United States')).toBeVisible();
    await expect(byCountry.getByText('India')).toBeVisible();
    await expect(byCountry.getByText('USD').first()).toBeVisible();
    await expect(byCountry.getByText('INR').first()).toBeVisible();

    await expect(
      page.getByRole('heading', { name: /average salary by country/i }),
    ).toBeVisible();
  });
});
