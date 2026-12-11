import { expect, serveExample, test } from './browser.mjs';

test('Button groups keep seams aligned and show keyboard focus', async ({
   page,
}) => {
   await page.goto('/forms/button-group/');
   const group = page
      .getByRole('group')
      .filter({ has: page.getByRole('button', { name: 'Success' }) });
   const first = group.getByRole('button', { name: 'Default' });
   const second = group.getByRole('button', { name: 'Primary' });
   await first.focus();
   await page.keyboard.press('Tab');
   await expect(second).toBeFocused();
   await expect(second).toHaveCSS('outline-style', 'solid');
   await expect(second).toHaveCSS('z-index', '2');
   await expect(first).toHaveCSS('border-top-right-radius', '0px');
   const before = await first.boundingBox();
   const after = await second.boundingBox();
   expect(after.x).toBeCloseTo(before.x + before.width, 0);
});

test('Disabled buttons have the disabled styling', async ({ page }) => {
   await page.goto('/forms/button/');
   const button = page.getByRole('button', { name: 'Disabled', exact: true });
   await expect(button).toBeDisabled();
   await expect(button).toHaveCSS('opacity', '0.55');
});

test('Form fields show keyboard focus, error descriptions and checked indicators', async ({
   page,
}) => {
   await page.goto('/forms/form-elements/');
   const invalid = page.getByRole('textbox', { name: 'Error', exact: true });
   await invalid.focus();
   await expect(invalid).toHaveCSS('outline-style', 'solid');
   await expect(invalid).toHaveAccessibleDescription('Error feedback');
   await expect(
      page.getByText('Error feedback', { exact: true })
   ).toBeVisible();
   await expect(
      page.getByRole('textbox', { name: 'Full name', exact: true })
   ).toHaveAccessibleDescription('Enter your full name');

   for (const id of ['checkbox-2', 'radio-1', 'switch-1']) {
      const option = page.locator(`#${id}`);
      const checked = await option.isChecked();
      const indicator = () =>
         option.evaluate((element) => {
            const { content, transform } = getComputedStyle(
               element,
               '::before'
            );
            return { content, transform };
         });
      const before = await indicator();
      const otherRadio = page.locator('#radio-2');
      if (id === 'radio-1' && checked) {
         await otherRadio.press('Space');
      } else {
         await option.press('Space');
      }
      await expect(option).toBeChecked({ checked: !checked });
      await expect.poll(indicator).not.toEqual(before);
   }
});

test('Standalone select uses the configured input font and weight', async ({
   page,
}) => {
   await serveExample(
      page,
      `
      <div class="env-form-select" style="--env-form-input-font-family: monospace; --env-form-input-font-weight: 700;">
         <select aria-label="Standalone select"><option>Option</option></select>
      </div>
      `
   );
   await page.goto('/test-example/');

   const standaloneSelect = page.getByRole('combobox', {
      name: 'Standalone select',
   });
   await expect(standaloneSelect).toHaveCSS('font-family', 'monospace');
   await expect(standaloneSelect).toHaveCSS('font-weight', '700');
});

test('Form columns stack as the form container narrows', async ({ page }) => {
   await page.goto('/forms/form-layout/');
   const form = page.locator('form:has(#text-5)');
   const row = form.locator('.env-form-row--stack-m');
   await form.evaluate((element) => {
      element.style.width = '640px';
   });
   await expect(row).toHaveCSS('display', 'flex');
   await expect(row).toHaveCSS('flex-direction', 'row');
   await form.evaluate((element) => {
      element.style.width = '300px';
   });
   await expect(row).toHaveCSS('flex-direction', 'column');
});

test('Navigation marks the current page', async ({ page }) => {
   await page.goto('/components/navigation/');
   const nav = page.locator('.env-nav--fill').first();
   const current = nav.locator('[aria-current="page"]');
   const other = nav.getByRole('link').first();
   await expect(current).toBeVisible();
   const inactiveBackground = await other.evaluate(
      (link) => getComputedStyle(link).backgroundColor
   );
   await expect(current).not.toHaveCSS('background-color', inactiveBackground);
});

test('Breadcrumb identifies the current page and hides decorative separators from assistive technology', async ({
   page,
}) => {
   await page.goto('/components/breadcrumb/');
   const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
   const current = breadcrumb.getByText('Current', { exact: true });
   await expect(current).toBeVisible();
   await expect(current).toHaveAttribute('aria-current', 'page');
   await expect(breadcrumb.getByRole('link')).toHaveCount(2);
   await expect(
      breadcrumb.locator('.env-breadcrumb__separator[aria-hidden="true"]')
   ).toHaveCount(2);
});

test('Pagination highlights the current page and skips the unavailable previous control', async ({
   page,
}) => {
   await page.goto('/components/pagination/');
   const current = page.getByRole('link', { name: 'Current Page, Page 2' });
   await expect(current).toHaveAttribute('aria-current', 'true');
   await expect(current).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');

   const disabledExample = page.locator('.env-pagination').filter({
      has: page.locator('span.env-pagination__link', { hasText: 'Previous' }),
   });
   await expect(disabledExample.getByText('Previous')).toBeVisible();
   await expect(
      disabledExample.getByRole('link', { name: 'Previous' })
   ).toHaveCount(0);
   await disabledExample
      .getByRole('link', { name: 'Page 1', exact: true })
      .focus();
   await page.keyboard.press('Shift+Tab');
   await expect(disabledExample.getByText('Previous')).not.toBeFocused();
});

test('Cards align in a grid that stacks on narrow containers', async ({
   page,
}) => {
   await serveExample(
      page,
      `
      <div class="env-cardholder-grid" style="width: 640px; --env-cardholder-grid-column-width: 12rem;">
         <article class="env-card"><div class="env-card__body">Short</div></article>
         <article class="env-card"><div class="env-card__body">Longer<br>content</div></article>
      </div>
   `
   );
   await page.goto('/test-example/');
   const grid = page.locator('.env-cardholder-grid');
   const cards = grid.getByRole('article');
   const first = await cards.nth(0).boundingBox();
   const second = await cards.nth(1).boundingBox();
   expect(second.x).toBeGreaterThan(first.x);
   expect(second.y).toBe(first.y);
   expect(second.height).toBe(first.height);

   await grid.evaluate((element) => {
      element.style.width = '280px';
   });
   const stackedFirst = await cards.nth(0).boundingBox();
   const stackedSecond = await cards.nth(1).boundingBox();
   expect(stackedSecond.x).toBe(stackedFirst.x);
   expect(stackedSecond.y).toBeGreaterThanOrEqual(
      stackedFirst.y + stackedFirst.height
   );
});

test('Zebra tables stripe alternating data rows and retain their headings', async ({
   page,
}) => {
   await page.goto('/components/table/');
   const table = page.getByRole('table', { name: 'Zebra table' });
   const rows = table.locator('tbody tr');
   await expect(
      table.getByRole('columnheader', { name: 'Department' })
   ).toBeVisible();
   await expect(
      rows.nth(0).getByRole('cell', { name: 'Development' })
   ).toBeVisible();
   const stripe = await rows
      .nth(0)
      .evaluate((row) => getComputedStyle(row).backgroundColor);
   expect(stripe).not.toBe('rgba(0, 0, 0, 0)');
   await expect(rows.nth(1)).not.toHaveCSS('background-color', stripe);
   await expect(rows.nth(2)).toHaveCSS('background-color', stripe);
});

test('Alert examples present visible messages with the alert role', async ({
   page,
}) => {
   await page.goto('/components/alert/');
   const warning = page
      .getByRole('alert')
      .and(page.locator('.env-alert--warning'));
   await expect(warning).toBeVisible();
   await expect(warning).toContainText(/warning/i);
});

test('Multiline Toast content leaves space for its close button', async ({
   page,
}) => {
   await page.goto('/components/toast/');
   const toast = page.locator('.env-toast--primary');
   await toast.evaluate((element) => {
      element.style.width = '320px';
   });
   const message = toast.getByText(/This Toast has several lines/);
   const close = toast.getByRole('button', { name: 'Close' });
   await expect(message).toBeVisible();
   await expect(close).toBeVisible();
   await expect(toast).toHaveCSS('opacity', '1');
   const textBox = await message.boundingBox();
   const closeBox = await close.boundingBox();
   expect(textBox.x + textBox.width).toBeLessThanOrEqual(closeBox.x);
});

test('Progress bars render at the announced progress', async ({ page }) => {
   await page.goto('/components/progress/');
   const bar = page
      .locator('.example-progress')
      .first()
      .getByRole('progressbar', { name: 'Example progress bar' })
      .and(page.locator('[aria-valuenow="50"]'));
   await expect(bar).toBeVisible();
   await expect(bar).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
   const fraction = await bar.evaluate(
      (element) =>
         element.getBoundingClientRect().width /
         element.parentElement.getBoundingClientRect().width
   );
   expect(fraction).toBeCloseTo(0.5, 2);
});

test('A Spinner fits beside its button label', async ({ page }) => {
   await serveExample(
      page,
      `
      <button class="env-cta" type="button">
         <span>Loading</span>
         <span class="env-spinner-bounce" aria-hidden="true"><span></span><span></span><span></span></span>
      </button>
   `
   );
   await page.goto('/test-example/');
   const button = page.getByRole('button', { name: 'Loading' });
   const label = button.getByText('Loading');
   const spinner = button.locator('.env-spinner-bounce');
   await expect(spinner).toBeVisible();
   const labelBox = await label.boundingBox();
   const spinnerBox = await spinner.boundingBox();
   const buttonBox = await button.boundingBox();
   expect(labelBox.x + labelBox.width).toBeLessThanOrEqual(spinnerBox.x);
   expect(spinnerBox.x + spinnerBox.width).toBeLessThanOrEqual(
      buttonBox.x + buttonBox.width
   );
});
