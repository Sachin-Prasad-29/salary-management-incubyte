import { expect, type Locator, type Page } from '@playwright/test';

/** Open a Mantine Select and choose an option by accessible name. */
export async function selectOption(
  scope: Page | Locator,
  comboboxName: string | RegExp,
  optionName: string | RegExp,
) {
  const combobox = scope.getByRole('combobox', { name: comboboxName });
  await combobox.click();
  await expect(combobox).toHaveAttribute('aria-expanded', 'true');
  await combobox
    .page()
    .getByRole('option', {
      name: optionName,
      exact: typeof optionName === 'string',
    })
    .click();
}

export function uniqueEmployeeCode(prefix = 'EMP-E2E'): string {
  return `${prefix}-${Date.now().toString().slice(-7)}`;
}
