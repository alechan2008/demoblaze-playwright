import { type Locator, type Page } from '@playwright/test';

export type OrderFormData = {
  name: string;
  country: string;
  city: string;
  creditCard: string;
  month: string;
  year: string;
};

export class OrderModal {
  readonly modal: Locator;
  readonly title: Locator;
  readonly nameInput: Locator;
  readonly countryInput: Locator;
  readonly cityInput: Locator;
  readonly creditCardInput: Locator;
  readonly monthInput: Locator;
  readonly yearInput: Locator;
  readonly submitButton: Locator;
  readonly closeButton: Locator;

  constructor(page: Page) {
    // Demoblaze keeps multiple modal elements in the DOM.
    // Scope all locators to the order modal container to keep interactions deterministic.
    this.modal = page.locator('#orderModal');

    this.title = this.modal.getByRole('heading', { name: 'Place order', exact: true });
    this.nameInput = this.modal.locator('#name');
    this.countryInput = this.modal.locator('#country');
    this.cityInput = this.modal.locator('#city');
    this.creditCardInput = this.modal.locator('#card');
    this.monthInput = this.modal.locator('#month');
    this.yearInput = this.modal.locator('#year');
    this.submitButton = this.modal.getByRole('button', { name: 'Purchase', exact: true });
    this.closeButton = this.modal.getByRole('button', { name: 'Close', exact: true });
  }

  async fillForm(data: OrderFormData): Promise<void> {
    await this.nameInput.fill(data.name);
    await this.countryInput.fill(data.country);
    await this.cityInput.fill(data.city);
    await this.creditCardInput.fill(data.creditCard);
    await this.monthInput.fill(data.month);
    await this.yearInput.fill(data.year);
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
  }

  async close(): Promise<void> {
    await this.closeButton.click();
  }
}