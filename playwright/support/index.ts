import { test as base, expect, Page } from '@playwright/test';

import { StartPage } from './pages/start.page';
import { CatalogPage } from './pages/catalog.page';
import { LookupPage } from './pages/lookup.page';
import { ReservationPage } from './pages/reservation.page';
import { RoverDetailPage } from './pages/rover-detail.page';
import { KioskShellPage } from './pages/kiosk-shell.page';

const createApp = (page: Page) => ({
  kiosk: {
    startPage: new StartPage(page),
    catalogPage: new CatalogPage(page),
    lookupPage: new LookupPage(page),
    reservationPage: new ReservationPage(page),
    roverDetailPage: new RoverDetailPage(page),
    shell: new KioskShellPage(page),
  },
});

type App = ReturnType<typeof createApp>;

export const test = base.extend<{ app: App }>({
  app: async ({ page }, use) => {
    await use(createApp(page));
  },
});

export { expect };
