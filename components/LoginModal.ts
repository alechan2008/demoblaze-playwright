import { type Locator, type Page } from '@playwright/test';

export class LoginModal {
  readonly modal: Locator;
  readonly title: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly closeButton: Locator;

  constructor(page: Page) {
    // Demoblaze keeps multiple modal elements in the DOM.
    // Scope all locators to the modal container to avoid matching controls from other dialogs.
    this.modal = page.locator('#logInModal');

    this.title = this.modal.getByRole('heading', { name: 'Log in', exact: true });
    this.usernameInput = this.modal.locator('#loginusername');
    this.passwordInput = this.modal.locator('#loginpassword');
    this.submitButton = this.modal.getByRole('button', { name: 'Log in', exact: true });
    this.closeButton = this.modal.getByRole('button', { name: 'Close', exact: true });
  }

  async fillCredentials(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
  }

  async close(): Promise<void> {
    await this.closeButton.click();
  }
}