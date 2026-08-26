import { expect, test } from '@playwright/test';
import { e2eOwner } from '../fixtures/e2eOwner.ts';
import { signIn } from '../helpers/signIn.ts';

test('owner can sign in and reach home', async ({ page }) => {
  await signIn(page, e2eOwner);
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible();
  await expect(page.getByText('Workout Entry')).toBeVisible();
});
