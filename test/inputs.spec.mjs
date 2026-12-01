import { expect, serveExample, test } from './browser.mjs';

test('Tag Select removes the middle tag and preserves the other form values', async ({
   page,
}) => {
   await serveExample(
      page,
      `
      <form>
         <label for="tags">Fruit</label>
         <select id="tags" name="fruit" multiple>
            <option value="apple">Apple</option>
            <option value="banana">Banana</option>
            <option value="pear">Pear</option>
         </select>
      </form>
      <script>envision.select('#tags', { i18n: 'en' });</script>
   `
   );
   await page.goto('/test-example/');
   const input = page.getByRole('combobox', { name: 'Fruit' });
   const options = page.getByRole('listbox', { name: 'Fruit' });
   const form = page.locator('form');
   const tags = form.locator('.env-select__item');
   const formValues = () =>
      form.evaluate((form) => new FormData(form).getAll('fruit'));

   for (const fruit of ['Apple', 'Banana', 'Pear']) {
      await input.fill(fruit);
      await options.getByRole('option', { name: fruit }).click();
   }
   await expect.poll(formValues).toEqual(['apple', 'banana', 'pear']);
   await expect(tags).toHaveCount(3);
   const banana = tags.filter({ hasText: 'Banana' });
   await banana.getByTitle('Remove').click();

   await expect(tags).toHaveCount(2);
   await expect(banana).toHaveCount(0);
   await expect.poll(formValues).toEqual(['apple', 'pear']);
});

test('Range input updates track progress and places step markers', async ({
   page,
}) => {
   await page.goto('/forms/form-elements/');
   const range = page.getByRole('slider', { name: 'Range with markers' });
   const markers = page.locator('#range-2 + .env-range__markers > span');

   await expect(range).toHaveValue('100');
   await expect(range).toHaveCSS('--rng-progress', '25%');
   await range.press('ArrowRight');
   await expect(range).toHaveValue('150');
   await expect(range).toHaveCSS('--rng-progress', '50%');
   await expect(markers).toHaveCount(5);
   const positions = await markers.evaluateAll((items) =>
      items.map((marker) => [marker.dataset.value, marker.style.left])
   );
   expect(positions).toEqual([
      ['50', '0%'],
      ['100', '25%'],
      ['150', '50%'],
      ['200', '75%'],
      ['250', '100%'],
   ]);
});
