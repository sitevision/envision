import { expect, test } from './browser.mjs';

test('Dropdown moves focus between items and returns it on Escape', async ({
   page,
}) => {
   await page.goto('/components/dropdown/');
   const button = page.locator('#example0-button');
   const menu = page.locator('#example0-menu');
   const items = menu.getByRole('menuitem');

   await button.press('ArrowDown');
   await expect(button).toHaveAttribute('aria-expanded', 'true');
   await expect(items.nth(0)).toBeFocused();
   await page.keyboard.press('ArrowDown');
   await expect(items.nth(1)).toBeFocused();
   await page.keyboard.press('Escape');
   await expect(menu).toBeHidden();
   await expect(button).toHaveAttribute('aria-expanded', 'false');
   await expect(button).toBeFocused();
});

test('Popover content can be reached by tabbing from the opener', async ({
   page,
}) => {
   await page.goto('/components/popover/');
   const button = page.locator('#example-popover-button');
   const link = page.getByRole('link', { name: 'nunc bibendum laoreet' });

   await button.click();
   await expect(link).toBeVisible();
   await page.keyboard.press('Tab');
   await expect(link).toBeFocused();
});

test('Popover menu supports keyboard navigation and Escape', async ({
   page,
}) => {
   await page.goto('/components/popover/');
   const button = page.locator('#example-popover-menu-button');
   const action = page.getByRole('menuitem', { name: 'Action' });
   const properties = page.getByRole('menuitem', { name: 'Properties' });

   await button.press('ArrowDown');
   await expect(button).toHaveAttribute('aria-expanded', 'true');
   await expect(action).toBeFocused();
   await page.keyboard.press('ArrowDown');
   await expect(properties).toBeFocused();
   await page.keyboard.press('Escape');
   await expect(action).toBeHidden();
   await expect(button).toHaveAttribute('aria-expanded', 'false');
   await expect(button).toBeFocused();
});

test('Tooltip describes its trigger and supports focus, Escape and hover', async ({
   page,
}) => {
   await page.goto('/components/tooltip/');
   const input = page.getByLabel(/Password - show tooltip/);
   const tooltip = page.locator('#password-example-tooltip');
   await expect(tooltip).toBeHidden();

   await input.focus();
   await expect(tooltip).toBeVisible();
   await expect(input).toHaveAccessibleDescription('Minimum of 8 characters');
   await page.keyboard.press('Escape');
   await expect(tooltip).toBeHidden();

   await input.hover();
   await expect(tooltip).toBeVisible();
   await page.locator('h1').hover();
   await expect(tooltip).toBeHidden();
});
