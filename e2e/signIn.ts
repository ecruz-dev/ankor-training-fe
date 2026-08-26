import type { Page } from '@playwright/test';

type SignInAccount = {
  readonly email: string;
  readonly password: string;
};

export const signIn = async (page: Page, account: SignInAccount): Promise<void> => {
  await page.goto('/sign-in');
  await page.getByRole('textbox', { name: 'Email Address' }).fill(account.email);
  await page.getByRole('textbox', { name: 'Password' }).fill(account.password);
  await page.getByRole('button', { name: 'Log In', exact: true }).click();
};
