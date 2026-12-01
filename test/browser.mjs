import { createRequire } from 'node:module';
import { test as base } from '@playwright/test';

const require = createRequire(import.meta.url);

export const test = base.extend({
   page: async ({ page }, use) => {
      // Serve the same bytes as the documentation's CDN script, including its integrity check.
      await page.route(
         'https://code.jquery.com/jquery-3.7.1.slim.min.js',
         (route) =>
            route.fulfill({
               path: require.resolve('jquery-docs/dist/jquery.slim.min.js'),
               contentType: 'application/javascript',
               headers: { 'access-control-allow-origin': '*' },
            })
      );
      await page.route(
         'https://envisionui.io/placeholders/**',
         async (route) => {
            const { pathname } = new URL(route.request().url());
            const response = await page.request.get(pathname);
            await route.fulfill({ response });
         }
      );
      await use(page);
   },
});

export { expect } from '@playwright/test';

export function serveExample(page, markup) {
   return page.route('**/test-example/', (route) =>
      route.fulfill({
         contentType: 'text/html',
         body: `<!doctype html>
<html lang="en">
<head>
   <meta charset="utf-8">
   <title>Envision component example</title>
   <link href="/dist/envision.css" rel="stylesheet">
   <script src="https://code.jquery.com/jquery-3.7.1.slim.min.js" crossorigin="anonymous"></script>
   <script src="/dist/envision.js"></script>
</head>
<body>${markup}</body>
</html>`,
      })
   );
}
