import { test, expect } from '../../fixtures/test';
import { validOrderData } from '../../data/orders';
import { acceptProductAddedDialog } from '../../utils/dialogs';
import { pickRandomItem } from '../../utils/products';

test(
  'should complete a purchase from home to confirmation',
  { tag: ['@smoke', '@regression'] },
  async ({ page, homePage, productPage, cartPage, orderModal }, testInfo) => {
    let selectedProductPrice = 0;

    await test.step('Select a random product from the visible catalog', async () => {
      await homePage.open();

      const availableProductNames = await homePage.readVisibleProductNames();
      expect(availableProductNames.length).toBeGreaterThan(0);

      const selectedProductName = pickRandomItem(availableProductNames);

      await homePage.openProduct(selectedProductName);

      const selectedProduct = await productPage.readProductInfo();
      selectedProductPrice = selectedProduct.price;

      await testInfo.attach('selected-product', {
        body: JSON.stringify(
          {
            availableProductNames,
            selectedProduct,
          },
          null,
          2,
        ),
        contentType: 'application/json',
      });

      const addToCartDialogPromise = acceptProductAddedDialog(page);

      await productPage.addToCart();
      await addToCartDialogPromise;
    });

    await test.step('Validate the selected product in the cart', async () => {
      await homePage.openCart();

      await expect(cartPage.productsHeading).toBeVisible();
      await cartPage.waitForDisplayedTotal(selectedProductPrice);

      const cartProducts = await cartPage.readProducts();
      expect(cartProducts).toHaveLength(1);

      const [cartProduct] = cartProducts;

      expect(cartProduct.price).toBe(selectedProductPrice);
      await expect(cartPage.rowByProductName(cartProduct.name)).toBeVisible();

      const displayedTotal = await cartPage.readTotal();
      expect(displayedTotal).toBe(selectedProductPrice);
    });

    await test.step('Submit the order and validate the confirmation details', async () => {
      await cartPage.openPlaceOrder();

      await expect(orderModal.title).toBeVisible();

      await orderModal.fillForm(validOrderData);
      await orderModal.submit();

      const confirmationTitle = page.getByRole('heading', {
        name: 'Thank you for your purchase!',
      });
      const confirmationDetails = page.locator('.sweet-alert p');

      await expect(confirmationTitle).toBeVisible();
      await expect(confirmationDetails).toContainText(
        `Amount: ${selectedProductPrice} USD`,
      );
      await expect(confirmationDetails).toContainText(
        `Card Number: ${validOrderData.creditCard}`,
      );
    });
  },
);