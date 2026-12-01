import { env } from 'node:process';
import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4173';

export default defineConfig({
   testDir: './test',
   forbidOnly: !!env.CI,
   workers: env.CI ? 1 : 2,
   use: { baseURL },
   projects: [
      { name: 'chromium', use: devices['Desktop Chrome'] },
      {
         name: 'firefox-native-select',
         testMatch: 'select.spec.mjs',
         use: {
            ...devices['Desktop Firefox'],
            launchOptions: {
               // Keep the native fallback covered as browsers add customizable select.
               firefoxUserPrefs: {
                  'dom.select.customizable_select.enabled': false,
                  'layout.css.appearance-base.enabled': false,
               },
            },
         },
      },
   ],
   webServer: {
      command:
         'yarn workspace envision-docs preview --ignore-lock --host 127.0.0.1 --port 4173',
      url: baseURL,
   },
});
