import { type Locator, type Page } from '@playwright/test';
import type { ProductInfo } from '../utils/products';

export class ProductPage {
  readonly page: Page;

  readonly nameHeading: Locator;
  readonly priceText: Locator;
  readonly descriptionText: Locator;
  readonly addToCartLink: Locator;

  constructor(page: Page) {
    this.page = page;

    this.nameHeading = page.locator('#tbodyid h2');
    this.priceText = page.locator('#tbodyid .price-container');
    this.descriptionText = page.locator('#more-information');
    this.addToCartLink = page.getByRole('link', { name: 'Add to cart', exact: true });
  }

  async addToCart(): Promise<void> {
    await this.addToCartLink.click();
  }

  async readProductInfo(): Promise<ProductInfo> {
    const name = (await this.nameHeading.textContent())?.trim() ?? '';
    const rawPrice = (await this.priceText.textContent()) ?? '';
    const price = Number(rawPrice.replace(/[^\d]/g, ''));

    if (!name) {
      throw new Error('Product name could not be read from the product detail page.');
    }

    if (Number.isNaN(price)) {
      throw new Error(`Product price could not be parsed from: "${rawPrice}"`);
    }

    return { name, price };
  }
}