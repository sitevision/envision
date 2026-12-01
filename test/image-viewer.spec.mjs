import { expect, serveExample, test } from './browser.mjs';

test('Image Viewer opens a lightbox, navigates with arrows and closes with Escape', async ({
   page,
}) => {
   await page.goto('/components/image-viewer-2/');
   const opener = page.getByRole('button', {
      name: 'Zoom image: Dry grass in sunlight',
   });
   const lightbox = page.getByRole('dialog');
   await opener.press('Enter');
   await expect(
      lightbox.getByRole('img', { name: 'Dry grass in sunlight' })
   ).toBeVisible();
   await page.keyboard.press('ArrowRight');
   await expect(
      lightbox.getByRole('img', { name: 'Bright green fern leaves' })
   ).toBeVisible();
   await page.keyboard.press('Escape');
   await expect(lightbox).toBeHidden();
});

for (const reducedMotion of ['no-preference', 'reduce']) {
   test(`Image Viewer autoplay respects ${reducedMotion}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion });
      await page.clock.install();
      await serveExample(
         page,
         `
         <section id="gallery" aria-label="Nature photos">
            <img src="/placeholders/900x400/10.webp" alt="Castle">
            <img src="/placeholders/900x400/05.webp" alt="Manor">
            <img src="/placeholders/900x400/02.webp" alt="Cattle">
         </section>
         <script>
            envision.imageViewer2('#gallery', {
               i18n: 'en',
               slides: { auto: 2000, playing: true, transition: 'none' },
            });
         </script>
      `
      );
      await page.goto('/test-example/');
      const gallery = page.locator('#gallery');
      const announcements = gallery.locator('[aria-live]');
      const initialImage = gallery.getByRole('img', { name: 'Castle' });
      await expect(initialImage).toBeVisible();
      await expect(announcements).toHaveAttribute(
         'aria-live',
         reducedMotion === 'reduce' ? 'polite' : 'off'
      );

      await page.clock.runFor(2500);

      if (reducedMotion === 'reduce') {
         await expect(initialImage).toBeVisible();
      } else {
         await expect(
            gallery.getByRole('img', { name: 'Manor' })
         ).toBeVisible();
         await expect(initialImage).toHaveCount(0);
      }
   });
}
