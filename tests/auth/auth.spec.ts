import { test, expect } from '../../fixtures/test';
import { buildUniqueTestUser } from '../../data/users';
import { acceptDialogContainingText } from '../../utils/dialogs';

test(
  'should sign up, log in, and log out successfully',
  { tag: ['@smoke', '@regression'] },
  async ({ page, homePage, loginModal, signUpModal }) => {
    const user = buildUniqueTestUser();

    await test.step('Create a new user account', async () => {
      await homePage.open();

      await homePage.openSignUpModal();
      await expect(signUpModal.title).toBeVisible();

      await signUpModal.fillCredentials(user.username, user.password);

      const signUpDialogPromise = acceptDialogContainingText(
        page,
        'Sign up successful',
      );

      await signUpModal.submit();
      await signUpDialogPromise;
    });

    await test.step('Log in with the newly created user', async () => {
      await homePage.openLoginModal();
      await expect(loginModal.title).toBeVisible();

      await loginModal.fillCredentials(user.username, user.password);
      await loginModal.submit();

      await expect(homePage.welcomeUserMessage).toHaveText(
        `Welcome ${user.username}`,
      );
      await expect(homePage.logoutLink).toBeVisible();
    });

    await test.step('Log out and confirm the user session is cleared', async () => {
      await homePage.clickLogout();

      await expect(homePage.loginLink).toBeVisible();
      await expect(homePage.welcomeUserMessage).not.toBeVisible();
    });
  },
);