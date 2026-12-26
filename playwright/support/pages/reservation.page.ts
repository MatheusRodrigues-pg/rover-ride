import { Locator, Page } from '@playwright/test';

export interface CustomerFormData {
  name: string;
  email: string;
  passport: string;
  birthDate: string;
}

export class ReservationPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly orderSummary: Locator;
  readonly summaryRoverModel: Locator;
  readonly summaryBreakdown: Locator;
  readonly summaryTotal: Locator;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly passportInput: Locator;
  readonly birthDateInput: Locator;
  readonly backLink: Locator;
  readonly confirmButton: Locator;
  readonly nameError: Locator;
  readonly emailError: Locator;
  readonly passportError: Locator;
  readonly birthDateError: Locator;
  readonly orderError: Locator;
  readonly receiptHeading: Locator;
  readonly receipt: Locator;
  readonly receiptCreatedAt: Locator;
  readonly receiptReservationCode: Locator;
  readonly receiptRoverModel: Locator;
  readonly receiptRoverCode: Locator;
  readonly receiptSubtotal: Locator;
  readonly receiptTotal: Locator;
  readonly receiptCustomerName: Locator;
  readonly receiptCustomerPassport: Locator;
  readonly receiptCountdown: Locator;
  readonly finishLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { level: 1 });
    this.orderSummary = page.getByRole('region', { name: 'Sua locação' });
    this.summaryRoverModel = page.getByTestId('rover-model');
    this.summaryBreakdown = page.getByTestId('order-breakdown');
    this.summaryTotal = page.getByTestId('order-total');
    this.nameInput = page.getByRole('textbox', { name: 'Nome completo' });
    this.emailInput = page.getByRole('textbox', { name: 'E-mail' });
    this.passportInput = page.getByRole('textbox', { name: 'Passaporte' });
    this.birthDateInput = page.getByRole('textbox', { name: 'Data de nascimento' });
    this.backLink = page.getByRole('link', { name: 'Voltar' });
    this.confirmButton = page.getByTestId('confirm-order-button');
    this.nameError = page.getByTestId('customer-name-error');
    this.emailError = page.getByTestId('customer-email-error');
    this.passportError = page.getByTestId('customer-passport-error');
    this.birthDateError = page.getByTestId('customer-birth-date-error');
    this.orderError = page.getByTestId('order-error');
    this.receiptHeading = page.getByRole('heading', { level: 1 });
    this.receipt = page.getByRole('article', { name: 'Recibo da reserva' });
    this.receiptCreatedAt = page.getByTestId('receipt-created-at');
    this.receiptReservationCode = page.getByTestId('reservation-code');
    this.receiptRoverModel = page.getByTestId('receipt-rover-model');
    this.receiptRoverCode = page.getByTestId('receipt-rover-code');
    this.receiptSubtotal = page.getByTestId('receipt-subtotal');
    this.receiptTotal = page.getByTestId('receipt-total');
    this.receiptCustomerName = page.getByTestId('receipt-customer-name');
    this.receiptCustomerPassport = page.getByTestId('receipt-customer-passport');
    this.receiptCountdown = page.getByTestId('receipt-countdown');
    this.finishLink = page.getByRole('link', { name: 'Concluir' });
  }

  async goto(roverCode: string, days: 1 | 2 | 3 = 1) {
    await this.page.goto(`/reservation/${roverCode}?days=${days}`);
  }

  async fillCustomerData(data: CustomerFormData) {
    await this.nameInput.fill(data.name);
    await this.emailInput.fill(data.email);
    await this.passportInput.fill(data.passport);
    await this.birthDateInput.fill(data.birthDate);
  }

  async goBack() {
    await this.backLink.click();
  }

  async confirm() {
    await this.confirmButton.click();
  }

  async finish() {
    await this.finishLink.click();
  }

  async forceConfirmClick() {
    await this.confirmButton.click({ force: true });
  }

  async delayCreateOrderRequest(delayMs: number): Promise<{ getRequestCount: () => number }> {
    let requestCount = 0;

    await this.page.route('**/rest/v1/rpc/create_order*', async (route) => {
      requestCount += 1;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      await route.continue();
    });

    return {
      getRequestCount: () => requestCount,
    };
  }
}
