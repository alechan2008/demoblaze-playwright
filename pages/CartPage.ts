import { expect, type Locator, type Page } from '@playwright/test';
import type { ProductInfo } from '../utils/products';

export class CartPage {
  readonly page: Page;

  readonly productsHeading: Locator;
  readonly placeOrderButton: Locator;
  readonly totalAmount: Locator;
  readonly rows: Locator;

  constructor(page: Page) {
    this.page = page;

    this.productsHeading = page.getByRole('heading', { name: 'Products', exact: true });
    this.placeOrderButton = page.getByRole('button', { name: 'Place Order', exact: true });
    this.totalAmount = page.locator('#totalp');
    this.rows = page.locator('#tbodyid > tr');
  }

  rowByProductName(productName: string): Locator {
    return this.rows.filter({ hasText: productName });
  }

  async deleteProduct(productName: string): Promise<void> {
    await this.getDeleteLink(productName).click();
  }

  async openPlaceOrder(): Promise<void> {
    await this.placeOrderButton.click();
  }

  async waitForDisplayedTotal(expectedTotal: number): Promise<void> {
    if (expectedTotal === 0) {
      // Demoblaze renders an empty total when the cart becomes empty.
      await expect(this.totalAmount).toBeEmpty();
      return;
    }

    await expect(this.totalAmount).toHaveText(String(expectedTotal));
  }

  async readTotal(): Promise<number> {
    const rawTotal = (await this.totalAmount.textContent())?.trim() ?? '';

    if (rawTotal === '') {
      return 0;
    }

    const total = Number(rawTotal);

    if (Number.isNaN(total)) {
      throw new Error(`Cart total could not be parsed from: "${rawTotal}"`);
    }

    return total;
  }

  async readProducts(): Promise<ProductInfo[]> {
    const rowCount = await this.rows.count();
    const products: ProductInfo[] = [];

    for (let index = 0; index < rowCount; index += 1) {
      const row = this.rows.nth(index);
      const cells = row.locator('td');

      const name = ((await cells.nth(1).textContent()) ?? '').trim();
      const rawPrice = ((await cells.nth(2).textContent()) ?? '').trim();
      const price = Number(rawPrice);

      if (!name) {
        throw new Error(`Cart row ${index} does not contain a valid product name.`);
      }

      if (Number.isNaN(price)) {
        throw new Error(
          `Cart row ${index} does not contain a valid numeric price: "${rawPrice}"`,
        );
      }

      products.push({ name, price });
    }

    return products;
  }

  private getDeleteLink(productName: string): Locator {
    return this.rowByProductName(productName).getByRole('link', {
      name: 'Delete',
      exact: true,
    });
  }
}