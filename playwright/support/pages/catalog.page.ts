import { Locator, Page } from '@playwright/test';

export class CatalogPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly emptyMessage: Locator;
  readonly roverLists: Locator;
  readonly roverModelHeadings: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { level: 1, name: 'Conheça nossa frota' });
    this.emptyMessage = page.getByRole('status');
    this.roverLists = page.getByRole('main').getByRole('list');
    this.roverModelHeadings = page.getByTestId('rover-list').getByRole('heading', { level: 2 });
  }

  async goto() {
    await this.page.goto('/rovers');
  }

  async mockEmptyFleet() {
    await this.page.route('**/rest/v1/rpc/get_fleet*', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      }),
    );
  }

  roverItem(model: string): Locator {
    return this.page
      .getByTestId('rover-list')
      .getByRole('listitem')
      .filter({ has: this.page.getByRole('heading', { level: 2, name: model, exact: true }) });
  }

  roverImage(model: string): Locator {
    return this.roverItem(model).getByTestId('rover-image');
  }

  roverModel(model: string): Locator {
    return this.roverItem(model).getByRole('heading', { level: 2, name: model, exact: true });
  }

  roverSummary(model: string): Locator {
    return this.roverItem(model).getByTestId('rover-summary');
  }

  roverDailyRate(model: string): Locator {
    return this.roverItem(model).getByTestId('rover-daily-rate');
  }

  roverUnavailableBadge(model: string): Locator {
    return this.roverItem(model).getByTestId('rover-unavailable-badge');
  }

  roverLink(model: string): Locator {
    return this.roverItem(model).getByRole('link');
  }

  async getDisplayedModels(): Promise<string[]> {
    return this.roverModelHeadings.allTextContents();
  }

  async getModelsOrderFor(models: string[]): Promise<string[]> {
    const displayedModels = await this.getDisplayedModels();
    const targetModels = new Set(models);
    return displayedModels.filter((model) => targetModels.has(model));
  }

  async getDisplayedDailyRates(): Promise<number[]> {
    const texts = await this.page.getByTestId('rover-daily-rate').allTextContents();
    return texts.map((text) => Number(text.match(/USD\s+([\d.]+)/)?.[1] ?? Number.NaN));
  }
}
