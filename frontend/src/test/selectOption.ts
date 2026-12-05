import { screen, waitFor, within } from '@testing-library/react';
import type userEvent from '@testing-library/user-event';
import { expect } from 'vitest';

type User = ReturnType<typeof userEvent.setup>;

/** Open a Mantine Select and choose an option (options may be aria-hidden in jsdom). */
export async function selectOption(
  user: User,
  comboboxName: RegExp,
  optionName: RegExp | string,
  root?: HTMLElement,
) {
  const scope = root ? within(root) : screen;
  const combobox = scope.getByRole('combobox', { name: comboboxName });
  await user.click(combobox);
  await waitFor(() => expect(combobox).toHaveAttribute('aria-expanded', 'true'));

  const dropdownId = combobox.getAttribute('aria-controls');
  expect(dropdownId).toBeTruthy();
  const dropdown = await waitFor(() => {
    const node = document.getElementById(dropdownId!);
    expect(node).toBeTruthy();
    return node!;
  });

  const option = within(dropdown).getByRole('option', { name: optionName, hidden: true });
  await user.click(option);
}
