import { test as base, expect } from '@playwright/test';

import { HomePage } from '../pages/HomePage';
import { ProductPage } from '../pages/ProductPage';
import { CartPage } from '../pages/CartPage';

import { LoginModal } from '../components/LoginModal';
import { SignUpModal } from '../components/SignUpModal';
import { OrderModal } from '../components/OrderModal';

type AppFixtures = {
  homePage: HomePage;
  productPage: ProductPage;
  cartPage: CartPage;
  loginModal: LoginModal;
  signUpModal: SignUpModal;
  orderModal: OrderModal;
};

export const test = base.extend<AppFixtures>({
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },

  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },

  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },

  loginModal: async ({ page }, use) => {
    await use(new LoginModal(page));
  },

  signUpModal: async ({ page }, use) => {
    await use(new SignUpModal(page));
  },

  orderModal: async ({ page }, use) => {
    await use(new OrderModal(page));
  },
});

export { expect };