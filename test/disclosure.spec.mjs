import { expect, serveExample, test } from './browser.mjs';

test('Dialog traps keyboard focus and restores it on Escape', async ({
   page,
}) => {
   await page.goto('/components/dialog/');
   const opener = page.locator('#example-dialog-1-opener');
   const dialog = page.locator('#example-dialog-1');
   const save = dialog.getByRole('button', { name: 'Save' });
   const cancel = dialog.getByRole('button', { name: 'Cancel' });

   await opener.press('Enter');
   await expect(save).toBeFocused();
   await page.keyboard.press('Tab');
   await expect(cancel).toBeFocused();
   await page.keyboard.press('Tab');
   await expect(save).toBeFocused();
   await page.keyboard.press('Shift+Tab');
   await expect(cancel).toBeFocused();
   await page.keyboard.press('Escape');
   await expect(dialog).toBeHidden();
   await expect(opener).toBeFocused();
});

test('Alert dialog waits for an explicit response', async ({ page }) => {
   await page.goto('/components/dialog/');
   const alert = page.locator('#example-alertdialog-1');
   await page.locator('#example-alertdialog-1-opener').press('Enter');
   await expect(alert).toBeVisible();
   await page.keyboard.press('Escape');
   await expect(alert).toBeVisible();
   await alert.getByRole('button', { name: 'OK' }).click();
   await expect(alert).toBeHidden();
});

test('Collapse keeps visibility and expanded state in sync', async ({
   page,
}) => {
   await page.goto('/components/collapse/');
   const toggle = page.getByRole('button', { name: 'Example 1' });
   const panel = page.locator('#collapse-1');

   await expect(panel).toBeHidden();
   await toggle.press('Enter');
   await expect(panel).toBeVisible();
   await expect(toggle).toHaveAttribute('aria-expanded', 'true');
   // Collapse clears its transition styles when the opening timer finishes.
   await expect
      .poll(() =>
         panel.evaluate((element) => ({
            transition: element.style.transitionProperty,
            animations: element.getAnimations().length,
         }))
      )
      .toEqual({ transition: '', animations: 0 });
   await toggle.press('Space');
   await expect(panel).toBeHidden();
   await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test('Collapse opens for an initial URL fragment and a same-page link', async ({
   page,
}) => {
   await serveExample(
      page,
      `
      <a href="#target">Go to details</a>
      <button type="button" data-env-collapse data-target="#details"
         aria-controls="details" aria-expanded="false">Details</button>
      <div id="details" class="env-collapse"><p id="target">Target content</p></div>
   `
   );

   await page.goto('/test-example/#target');
   const toggle = page.getByRole('button', { name: 'Details' });
   const target = page.getByText('Target content');
   await expect(target).toBeVisible();
   await expect(toggle).toHaveAttribute('aria-expanded', 'true');
   await toggle.click();
   await expect(target).toBeHidden();
   await page.getByRole('link', { name: 'Go to details' }).click();
   await expect(target).toBeVisible();
   await expect(toggle).toHaveAttribute('aria-expanded', 'true');
});

test('Accordion opens one panel at a time in a group', async ({ page }) => {
   await page.goto('/components/accordion/');
   const first = page.locator('[aria-controls="container1"]');
   const second = page.locator('[aria-controls="container2"]');
   await expect(page.locator('#container1')).toBeVisible();
   await expect(page.locator('#container2')).toBeHidden();

   await second.press('Enter');

   await expect(page.locator('#container1')).toBeHidden();
   await expect(page.locator('#container2')).toBeVisible();
   await expect(first).toHaveAttribute('aria-expanded', 'false');
   await expect(second).toHaveAttribute('aria-expanded', 'true');
});

for (const { firstId, secondId, arrow, activation } of [
   { firstId: 1, secondId: 2, arrow: 'ArrowRight', activation: 'Enter' },
   { firstId: 7, secondId: 8, arrow: 'ArrowDown', activation: 'Space' },
]) {
   test(`Tabs move focus with ${arrow} and select with ${activation}`, async ({
      page,
   }) => {
      await page.goto('/components/tab/');
      const first = page.locator(`#tab${firstId}`);
      const second = page.locator(`#tab${secondId}`);
      const firstPanel = page.locator(`#panel${firstId}`);
      const secondPanel = page.locator(`#panel${secondId}`);

      await first.press(arrow);
      await expect(second).toBeFocused();
      await expect(firstPanel).toBeVisible();
      await expect(secondPanel).toBeHidden();
      await page.keyboard.press(activation);
      await expect(first).toHaveAttribute('aria-selected', 'false');
      await expect(second).toHaveAttribute('aria-selected', 'true');
      await expect(firstPanel).toBeHidden();
      await expect(secondPanel).toBeVisible();
   });
}
