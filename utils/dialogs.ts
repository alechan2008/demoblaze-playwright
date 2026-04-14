import { expect, type Page } from '@playwright/test';

export async function acceptDialogContainingText(
  page: Page,
  expectedText: string,
): Promise<void> {
  // Browser dialogs block page execution until they are explicitly handled.
  const dialog = await page.waitForEvent('dialog');

  expect(dialog.message()).toContain(expectedText);
  await dialog.accept();
}

export async function acceptProductAddedDialog(page: Page): Promise<void> {
  await acceptDialogContainingText(page, 'Product added');
}