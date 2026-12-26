import { Locator, Page } from '@playwright/test';

export class LookupPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly queryInput: Locator;
  readonly searchButton: Locator;
  readonly alertMessage: Locator;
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
  readonly newSearchButton: Locator;
  readonly finishLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { level: 1, name: 'Encontre sua reserva' });
    this.queryInput = page.getByRole('textbox', { name: 'Passaporte ou código da reserva' });
    this.searchButton = page.getByRole('button', { name: 'Buscar' });
    this.alertMessage = page.getByRole('alert');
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
    this.newSearchButton = page.getByRole('button', { name: 'Nova busca' });
    this.finishLink = page.getByRole('link', { name: 'Concluir' });
  }

  async goto() {
    await this.page.goto('/lookup');
  }

  async submit() {
    await this.searchButton.click();
  }

  async search(query: string) {
    await this.queryInput.fill(query);
    await this.submit();
  }

  currentUrl(): string {
    return this.page.url();
  }
}
