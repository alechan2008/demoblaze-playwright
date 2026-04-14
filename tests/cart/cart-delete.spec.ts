import { test, expect } from '../../fixtures/test';
import { acceptProductAddedDialog } from '../../utils/dialogs';
import {
  pickRandomUniqueItems,
  type ProductInfo,
} from '../../utils/products';

test(
  'should add five random products to cart and delete them while updating totals correctly',
  { tag: '@regression' },
  async ({ page, homePage, productPage, cartPage }, testInfo) => {
    const selectedProducts: ProductInfo[] = [];

    await test.step('Select five unique products and add them to the cart', async () => {
      await homePage.open();

      const availableProductNames = await homePage.readVisibleProductNames();
      expect(availableProductNames.length).toBeGreaterThanOrEqual(5);

      const selectedProductNames = pickRandomUniqueItems(availableProductNames, 5);

      for (const productName of selectedProductNames) {
        // Each product is added from its detail page, so the test returns to the
        // home catalog before selecting the next product.
        await homePage.open();

        const refreshedProductNames = await homePage.readVisibleProductNames();
        expect(refreshedProductNames).toContain(productName);

        await homePage.openProduct(productName);

        const selectedProduct = await productPage.readProductInfo();
        selectedProducts.push(selectedProduct);

        const addToCartDialogPromise = acceptProductAddedDialog(page);

        await productPage.addToCart();
        await addToCartDialogPromise;
      }

      const initialExpectedTotal = selectedProducts.reduce(
        (total, product) => total + product.price,
        0,
      );

      let runningExpectedTotal = initialExpectedTotal;
      const expectedTotalsAfterDeletion = selectedProducts.map((product) => {
        runningExpectedTotal -= product.price;

        return {
          deletedProductName: product.name,
          expectedRemainingTotal: runningExpectedTotal,
        };
      });

      await testInfo.attach('selected-products-and-totals', {
        body: JSON.stringify(
          {
            selectedProducts,
            initialExpectedTotal,
            expectedTotalsAfterDeletion,
          },
          null,
          2,
        ),
        contentType: 'application/json',
      });
    });

    await test.step('Validate the initial cart contents and total', async () => {
      const expectedInitialTotal = selectedProducts.reduce(
        (total, product) => total + product.price,
        0,
      );

      await homePage.openCart();

      await expect(cartPage.productsHeading).toBeVisible();
      await cartPage.waitForDisplayedTotal(expectedInitialTotal);

      for (const product of selectedProducts) {
        await expect(cartPage.rowByProductName(product.name)).toBeVisible();
      }

      const cartProducts = await cartPage.readProducts();
      expect(cartProducts).toHaveLength(selectedProducts.length);

      for (const product of selectedProducts) {
        expect(cartProducts).toContainEqual(product);
      }

      const displayedTotal = await cartPage.readTotal();
      expect(displayedTotal).toBe(expectedInitialTotal);
    });

    await test.step('Delete products one by one and validate the remaining total', async () => {
      let expectedRemainingTotal = selectedProducts.reduce(
        (total, product) => total + product.price,
        0,
      );

      for (const product of selectedProducts) {
        await cartPage.deleteProduct(product.name);

        expectedRemainingTotal -= product.price;

        await expect(cartPage.rowByProductName(product.name)).toHaveCount(0);
        await cartPage.waitForDisplayedTotal(expectedRemainingTotal);

        const remainingProducts = await cartPage.readProducts();
        expect(remainingProducts).not.toContainEqual(product);

        const displayedTotal = await cartPage.readTotal();
        expect(displayedTotal).toBe(expectedRemainingTotal);
      }
    });
  },
);