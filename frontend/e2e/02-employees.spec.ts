import { expect, test } from '@playwright/test';
import { selectOption, uniqueEmployeeCode } from './helpers';

test.describe('Employee journeys', () => {
  test('search → open employee → change salary → history updated', async ({ page }) => {
    await page.goto('/employees');
    await expect(page.getByRole('heading', { name: 'Employees' })).toBeVisible();

    await page.getByLabel('Search employees').fill('EMP-00001');
    const table = page.getByRole('table', { name: 'Employees' });
    await expect(table.getByText('EMP-00001')).toBeVisible();
    await table.getByRole('link', { name: 'Neha Rao' }).click();

    await expect(page.getByRole('heading', { name: 'Neha Rao' })).toBeVisible();
    await expect(page.getByText('EMP-00001')).toBeVisible();

    const list = await page.request.get('/api/employees?search=EMP-00001&limit=1');
    expect(list.ok()).toBeTruthy();
    const body = (await list.json()) as { data: { salary: number }[] };
    const currentSalary = body.data[0]!.salary;
    const newSalary = currentSalary + 50_000;
    const reason = `E2E market adjustment ${Date.now()}`;

    await page.getByRole('button', { name: 'Change salary' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByText('Change salary')).toBeVisible();

    await dialog.getByLabel('New salary').fill(String(newSalary));
    await dialog.getByLabel('Effective date').fill('2026-06-15');
    await dialog.getByLabel('Reason').fill(reason);
    await dialog.getByRole('button', { name: 'Save salary change' }).click();

    await expect(dialog).toBeHidden();
    await expect(page.getByText('Salary updated successfully')).toBeVisible();

    const history = page.getByRole('table', { name: 'Salary history' });
    const topRow = history.locator('tbody tr').first();
    await expect(topRow).toContainText(reason);
    await expect(topRow).toContainText('2026-06-15');
    await expect(topRow).toContainText('INR');
  });

  test('add employee → find via search', async ({ page }) => {
    const code = uniqueEmployeeCode();
    const fullName = `E2E Traveler ${code.slice(-4)}`;
    const email = `e2e.${code.toLowerCase()}@acme.com`;

    await page.goto('/employees');
    await page.getByRole('button', { name: 'Add employee' }).click();

    const dialog = page.getByRole('dialog');
    await expect(
      dialog.getByText('Create an employee and their starting salary record.'),
    ).toBeVisible();
    const form = dialog.getByRole('form', { name: 'Employee form' });

    await form.getByLabel('Employee code').fill(code);
    await form.getByLabel('Full name').fill(fullName);
    await form.getByLabel('Email').fill(email);
    await selectOption(form, /^Job title$/, 'Software Engineer');
    await selectOption(form, /^Department$/, 'Engineering');
    await selectOption(form, /^Country$/, 'United States');
    await selectOption(form, /^Employment type$/, 'Full-time');
    await form.getByLabel('Hire date').fill('2024-01-15');
    await form.getByLabel('Starting salary').fill('120000');
    await form.getByRole('button', { name: 'Add employee' }).click();

    await expect(dialog).toBeHidden();
    await expect(page.getByText('Employee added successfully')).toBeVisible();

    await page.getByLabel('Search employees').fill(code);
    const table = page.getByRole('table', { name: 'Employees' });
    await expect(table.getByText(code, { exact: true })).toBeVisible();
    await expect(table.getByRole('link', { name: fullName })).toBeVisible();
  });
});
