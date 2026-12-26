import { Locator, Page } from '@playwright/test';

export class StartPage {
  readonly page: Page;
  readonly brandIdentity: Locator;
  readonly heroImage: Locator;
  readonly slogan: Locator;
  readonly startRentalLink: Locator;
  readonly lookupReservationLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.brandIdentity = page.getByTestId('brand-mark');
    this.heroImage = page.getByTestId('start-screen').locator('img');
    this.slogan = page.getByRole('heading', { level: 1 });
    this.startRentalLink = page.getByRole('link', { name: 'Quero alugar um Rover' });
    this.lookupReservationLink = page.getByRole('link', { name: 'Consultar minha reserva' });
  }

  async goto() {
    await this.page.goto('/');
  }

  async startRental() {
    await this.startRentalLink.click();
  }
}
