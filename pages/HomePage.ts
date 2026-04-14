import { expect, type Locator, type Page } from '@playwright/test';
import type { CatalogProductInfo } from '../utils/products';

export type ProductCategory = 'Phones' | 'Laptops' | 'Monitors';

export class HomePage {
  readonly page: Page;

  readonly homeLink: Locator;
  readonly cartLink: Locator;
  readonly loginLink: Locator;
  readonly logoutLink: Locator;
  readonly signUpLink: Locator;
  readonly contactLink: Locator;
  readonly welcomeUserMessage: Locator;

  readonly phonesCategoryLink: Locator;
  readonly laptopsCategoryLink: Locator;
  readonly monitorsCategoryLink: Locator;

  readonly previousCatalogPageLink: Locator;
  readonly nextCatalogPageLink: Locator;

  readonly productCards: Locator;
  readonly productLinks: Locator;

  constructor(page: Page) {
    this.page = page;

    this.homeLink = page.getByRole('link', { name: 'Home', exact: true });
    this.cartLink = page.getByRole('link', { name: 'Cart', exact: true });
    this.loginLink = page.getByRole('link', { name: 'Log in', exact: true });
    this.logoutLink = page.getByRole('link', { name: 'Log out', exact: true });
    this.signUpLink = page.getByRole('link', { name: 'Sign up', exact: true });
    this.contactLink = page.getByRole('link', { name: 'Contact', exact: true });
    this.welcomeUserMessage = page.locator('#nameofuser');

    this.phonesCategoryLink = page.getByRole('link', { name: 'Phones', exact: true });
    this.laptopsCategoryLink = page.getByRole('link', { name: 'Laptops', exact: true });
    this.monitorsCategoryLink = page.getByRole('link', { name: 'Monitors', exact: true });

    // Demoblaze uses a dedicated pair of controls for the catalog pagination.
    this.previousCatalogPageLink = page.locator('#prev2');
    this.nextCatalogPageLink = page.locator('#next2');

    this.productCards = page.locator('#tbodyid .card');
    this.productLinks = this.productCards.locator('.card-title a');
  }

  async open(): Promise<void> {
    await this.page.goto('/');
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }

  async openLoginModal(): Promise<void> {
    await this.loginLink.click();
  }

  async openSignUpModal(): Promise<void> {
    await this.signUpLink.click();
  }

  async openContactModal(): Promise<void> {
    await this.contactLink.click();
  }

  async clickLogout(): Promise<void> {
    await this.logoutLink.click();
  }

  async openCategory(category: ProductCategory): Promise<void> {
    const categoryLink = {
      Phones: this.phonesCategoryLink,
      Laptops: this.laptopsCategoryLink,
      Monitors: this.monitorsCategoryLink,
    }[category];

    await categoryLink.click();
  }

  async openProduct(productName: string): Promise<void> {
    await this.getProductLink(productName).click();
  }

  async readVisibleProductNames(): Promise<string[]> {
    await this.waitForProductGridToBeReady();

    const productNames = await this.productLinks.allTextContents();

    return productNames
      .map((productName) => productName.trim())
      .filter((productName) => productName.length > 0);
  }

  async readVisibleCatalogProducts(): Promise<CatalogProductInfo[]> {
    await this.waitForProductGridToBeReady();

    const cardCount = await this.productCards.count();
    const products: CatalogProductInfo[] = [];

    for (let index = 0; index < cardCount; index += 1) {
      const card = this.productCards.nth(index);
      const productLink = card.locator('.card-title a');
      const priceText = card.locator('h5');

      const name = ((await productLink.textContent()) ?? '').trim();
      const rawPrice = ((await priceText.textContent()) ?? '').trim();
      const relativeUrl = await productLink.getAttribute('href');
      const price = Number(rawPrice.replace(/[^\d]/g, ''));

      if (!name) {
        throw new Error(`Product card ${index} does not contain a valid product name.`);
      }

      if (Number.isNaN(price)) {
        throw new Error(`Product card ${index} does not contain a valid numeric price: "${rawPrice}"`);
      }

      if (!relativeUrl) {
        throw new Error(`Product card ${index} does not contain a valid product URL.`);
      }

      products.push({
        name,
        price,
        url: new URL(relativeUrl, this.page.url()).toString(),
      });
    }

    return products;
  }

  async openNextCatalogPage(): Promise<void> {
    const currentProducts = await this.readVisibleCatalogProducts();
    const currentFirstProductName = currentProducts[0]?.name ?? '';

    await this.nextCatalogPageLink.click();

    if (currentFirstProductName) {
      await expect
        .poll(async () => {
          const updatedProducts = await this.readVisibleCatalogProducts();
          return updatedProducts[0]?.name ?? '';
        })
        .not.toBe(currentFirstProductName);
    }
  }

  private getProductLink(productName: string): Locator {
    return this.page.getByRole('link', { name: productName, exact: true });
  }

  private async waitForProductGridToBeReady(): Promise<void> {
    // Demoblaze loads product cards asynchronously after navigation completes.
    await expect(this.productLinks.first()).toBeVisible();
  }
}