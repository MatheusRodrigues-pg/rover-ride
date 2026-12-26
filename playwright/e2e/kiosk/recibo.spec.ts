import { test, expect } from '../../support';
import {
  buildOrder,
  buildRover,
  cleanAndInsertOrder,
  cleanAndInsertRover,
  cleanRover,
  updateRoverDailyRate,
} from '../../support/db';
import {
  birthDateForAge,
  buildCustomerData,
  formatIsoDateToBr,
  formatReceiptDaysBreakdown,
  formatUsd,
} from '../../support/helpers';

test.describe('Recibo da reserva', () => {
  test('A reserva confirmada mostra o recibo completo, com o passaporte em maiúsculas e sem e-mail nem data de nascimento @N04', async ({
    app,
  }) => {
    const rover = buildRover({ dailyRate: 150 });
    const isoBirthDate = birthDateForAge(30);
    const brBirthDate = formatIsoDateToBr(isoBirthDate);
    const customer = buildCustomerData({ birthDate: brBirthDate });
    const lowercasePassport = customer.passport.toLowerCase();

    try {
      await cleanAndInsertRover(rover);

      await app.kiosk.reservationPage.goto(rover.code, 2);
      await app.kiosk.reservationPage.fillCustomerData({ ...customer, passport: lowercasePassport });
      await app.kiosk.reservationPage.confirm();

      await expect(app.kiosk.reservationPage.receiptHeading).toHaveText('Reserva confirmada!');
      await expect(app.kiosk.reservationPage.receipt).toBeVisible();
      await expect(app.kiosk.reservationPage.receiptCreatedAt).toHaveText(
        /^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/,
      );
      await expect(app.kiosk.reservationPage.receiptReservationCode).toHaveText(/^[A-Z0-9-]+$/);
      await expect(app.kiosk.reservationPage.receiptRoverModel).toHaveText(rover.model);
      await expect(app.kiosk.reservationPage.receiptRoverCode).toHaveText(rover.code);
      await expect(app.kiosk.reservationPage.receipt).toContainText(
        formatReceiptDaysBreakdown(2, 150),
      );
      await expect(app.kiosk.reservationPage.receiptSubtotal).toHaveText(formatUsd(300));
      await expect(app.kiosk.reservationPage.receiptTotal).toHaveText(formatUsd(300));
      await expect(app.kiosk.reservationPage.receipt).toContainText('Pagamento na retirada');
      await expect(app.kiosk.reservationPage.receipt).toContainText('Piloto');
      await expect(app.kiosk.reservationPage.receiptCustomerName).toHaveText(customer.name);
      await expect(app.kiosk.reservationPage.receiptCustomerPassport).toHaveText(customer.passport);
      await expect(app.kiosk.reservationPage.receipt).not.toContainText(customer.email);
      await expect(app.kiosk.reservationPage.receipt).not.toContainText(brBirthDate);
      await expect(app.kiosk.reservationPage.receipt).not.toContainText(isoBirthDate);
      await expect(app.kiosk.reservationPage.receipt).toContainText(
        'Apresente este código na retirada.',
      );
    } finally {
      await cleanRover(rover.id);
    }
  });

  test('Concluir o atendimento manualmente a partir do recibo', async ({ app }) => {
    const rover = buildRover();
    const customer = buildCustomerData();

    try {
      await cleanAndInsertRover(rover);

      await app.kiosk.reservationPage.goto(rover.code, 1);
      await app.kiosk.reservationPage.fillCustomerData(customer);
      await app.kiosk.reservationPage.confirm();

      await expect(app.kiosk.reservationPage.receiptHeading).toHaveText('Reserva confirmada!');

      await app.kiosk.reservationPage.finish();

      await expect(app.kiosk.startPage.slogan).toHaveText('A Lua é grande demais para ir a pé.');
      expect(app.kiosk.shell.currentUrl()).toMatch(/\/$/);
    } finally {
      await cleanRover(rover.id);
    }
  });

  test('O recibo volta sozinho ao início depois de 60 s @B2', async ({ app }) => {
    const rover = buildRover();
    const customer = buildCustomerData();

    try {
      await cleanAndInsertRover(rover);
      await app.kiosk.shell.installClock();

      await app.kiosk.reservationPage.goto(rover.code, 1);
      await app.kiosk.reservationPage.fillCustomerData(customer);
      await app.kiosk.reservationPage.confirm();

      await expect(app.kiosk.reservationPage.receiptHeading).toHaveText('Reserva confirmada!');
      await expect(app.kiosk.reservationPage.receiptCountdown).toBeVisible();

      await app.kiosk.shell.advanceSeconds(60);
      await app.kiosk.shell.resumeClock();

      await expect(app.kiosk.startPage.slogan).toHaveText('A Lua é grande demais para ir a pé.');
      expect(app.kiosk.shell.currentUrl()).toMatch(/\/$/);
    } finally {
      await cleanRover(rover.id);
    }
  });

  test('Manter o valor original da diária no recibo após alteração posterior de preço do rover', async ({
    app,
  }) => {
    const rover = buildRover({ dailyRate: 100 });
    const order = buildOrder(rover, { daysCount: 2, dailyRate: 100, totalAmount: 200 });

    try {
      await cleanAndInsertRover(rover);
      await cleanAndInsertOrder(order);
      await updateRoverDailyRate(rover.id, 180);

      await app.kiosk.lookupPage.goto();
      await app.kiosk.lookupPage.search(order.reservationCode);

      await expect(app.kiosk.lookupPage.receipt).toBeVisible();
      await expect(app.kiosk.lookupPage.receipt).toContainText(formatReceiptDaysBreakdown(2, 100));
      await expect(app.kiosk.lookupPage.receiptSubtotal).toHaveText(formatUsd(200));
      await expect(app.kiosk.lookupPage.receiptTotal).toHaveText(formatUsd(200));
    } finally {
      await cleanRover(rover.id);
    }
  });
});
