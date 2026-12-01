import { expect, test } from './browser.mjs';

test('Customizable Select preserves native selection and displays the selected content when supported', async ({
   browserName,
   page,
}) => {
   await page.goto('/forms/form-elements/');
   const select = page.getByRole('combobox', {
      name: 'Customizable select component',
   });
   const supportsCustomSelect = await page.evaluate(() =>
      CSS.supports('appearance', 'base-select')
   );
   expect(supportsCustomSelect).toBe(browserName === 'chromium');

   await select.selectOption({ index: 1 });
   await expect(select.locator('option:checked')).toHaveText('Option 2');
   if (supportsCustomSelect) {
      await expect(select).toHaveCSS('appearance', 'base-select');
      await expect(select.locator('selectedcontent')).toBeVisible();
      await expect(select.locator('selectedcontent')).toHaveText('Option 2');
   } else {
      await expect(select).toBeVisible();
      await expect(select).toHaveCSS('appearance', 'none');
   }
});
