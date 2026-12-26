import { Locator, Page } from '@playwright/test';

export class KioskShellPage {
  readonly page: Page;
  readonly header: Locator;
  readonly stepIndicator: Locator;
  readonly restartLink: Locator;
  readonly idleDialog: Locator;
  readonly idleCountdown: Locator;
  readonly idleContinueButton: Locator;
  readonly idleRestartButton: Locator;
  readonly errorScreen: Locator;
  readonly errorHeading: Locator;
  readonly retryButton: Locator;
  readonly backToStartLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.header = page.getByRole('banner');
    this.stepIndicator = page.getByRole('list', { name: 'Etapas da reserva' });
    this.restartLink = page.getByRole('link', { name: 'Recomeçar' });
    this.idleDialog = page.getByRole('alertdialog');
    this.idleCountdown = page.getByTestId('idle-countdown');
    this.idleContinueButton = page.getByRole('button', { name: 'Sim, continuar' });
    this.idleRestartButton = page.getByRole('button', { name: 'Recomeçar' });
    this.errorScreen = page.getByTestId('error-screen');
    this.errorHeading = page.getByRole('heading', { level: 1, name: 'Não foi possível continuar' });
    this.retryButton = page.getByRole('button', { name: 'Tentar novamente' });
    this.backToStartLink = page.getByRole('link', { name: 'Voltar ao início' });
  }

  async installClock() {
    await this.page.clock.install();
  }

  async advanceTime(ms: number) {
    await this.page.clock.runFor(ms);
  }

  async advanceSeconds(seconds: number) {
    for (let i = 0; i < seconds; i += 1) {
      await this.page.clock.runFor(1_000);
    }
  }

  async resumeClock() {
    await this.page.clock.resume();
  }

  async continueSession() {
    await this.idleContinueButton.click();
  }

  async restartFromIdleDialog() {
    await this.idleRestartButton.click();
  }

  async mockFleetError() {
    await this.page.route('**/rest/v1/rpc/get_fleet*', (route) =>
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Internal Server Error' }),
      }),
    );
  }

  currentUrl(): string {
    return this.page.url();
  }
}
