import { Locator, Page } from '@playwright/test';

export class RoverDetailPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly image: Locator;
  readonly description: Locator;
  readonly dailyRate: Locator;
  readonly specSeats: Locator;
  readonly specRange: Locator;
  readonly specCabin: Locator;
  readonly specSpeed: Locator;
  readonly orderBreakdown: Locator;
  readonly orderTotal: Locator;
  readonly backLink: Locator;
  readonly continueLink: Locator;
  readonly viewRoversLink: Locator;
  readonly backToStartLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { level: 1 });
    this.image = page.getByTestId('rover-image');
    this.description = page.getByTestId('rover-description');
    this.dailyRate = page.getByTestId('rover-daily-rate');
    this.specSeats = page.getByTestId('rover-spec-seats');
    this.specRange = page.getByTestId('rover-spec-range');
    this.specCabin = page.getByTestId('rover-spec-cabin');
    this.specSpeed = page.getByTestId('rover-spec-speed');
    this.orderBreakdown = page.getByTestId('order-breakdown');
    this.orderTotal = page.getByTestId('order-total');
    this.backLink = page.getByRole('link', { name: 'Voltar' });
    this.continueLink = page.getByRole('link', { name: 'Continuar' });
    this.viewRoversLink = page.getByRole('link', { name: 'Ver os rovers' });
    this.backToStartLink = page.getByRole('link', { name: 'Voltar ao início' });
  }

  daysOption(days: 1 | 2 | 3): Locator {
    return this.page.getByTestId(`days-option-${days}`);
  }

  async goto(roverCode: string, days?: number) {
    const query = days !== undefined ? `?days=${days}` : '';
    await this.page.goto(`/rovers/${roverCode}${query}`);
  }

  async selectDays(days: 1 | 2 | 3) {
    await this.page.locator('label', { has: this.daysOption(days) }).click();
  }

  async goBack() {
    await this.backLink.click();
  }

  async continue() {
    await this.continueLink.click();
  }
}
