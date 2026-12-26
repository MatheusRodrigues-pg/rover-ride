import { faker } from '@faker-js/faker';
import { test, expect } from '../../support';
import {
  buildOrder,
  buildRover,
  cleanAndInsertOrder,
  cleanAndInsertRover,
  cleanRover,
} from '../../support/db';
import { formatReceiptDaysBreakdown, formatUsd } from '../../support/helpers';

test.describe('Consulta de reserva', () => {
  test('A consulta encontra a reserva pelo código e pelo passaporte, ignorando maiúsculas e espaços nas pontas @N10', async ({
    app,
  }) => {
    const rover = buildRover();
    const order = buildOrder(rover, { daysCount: 2 });
    const queries = [
      { label: 'código exato', query: order.reservationCode },
      { label: 'código em minúsculas', query: order.reservationCode.toLowerCase() },
      { label: 'código com espaços nas extremidades', query: `  ${order.reservationCode}  ` },
      { label: 'passaporte exato', query: order.customerPassport },
      { label: 'passaporte em minúsculas', query: order.customerPassport.toLowerCase() },
      { label: 'passaporte com espaços nas extremidades', query: `  ${order.customerPassport}  ` },
    ];

    try {
      await cleanAndInsertRover(rover);
      await cleanAndInsertOrder(order);

      for (const { label, query } of queries) {
        await test.step(`Buscar por ${label}`, async () => {
          await app.kiosk.lookupPage.goto();
          await app.kiosk.lookupPage.search(query);

          await expect(app.kiosk.lookupPage.receiptHeading).toHaveText('Sua reserva');
          await expect(app.kiosk.lookupPage.receipt).toBeVisible();
          await expect(app.kiosk.lookupPage.receiptCreatedAt).toHaveText(
            /^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/,
          );
          await expect(app.kiosk.lookupPage.receiptReservationCode).toHaveText(
            order.reservationCode,
          );
          await expect(app.kiosk.lookupPage.receiptRoverModel).toHaveText(rover.model);
          await expect(app.kiosk.lookupPage.receiptRoverCode).toHaveText(rover.code);
          await expect(app.kiosk.lookupPage.receipt).toContainText(
            formatReceiptDaysBreakdown(order.daysCount, order.dailyRate),
          );
          await expect(app.kiosk.lookupPage.receiptSubtotal).toHaveText(
            formatUsd(order.totalAmount),
          );
          await expect(app.kiosk.lookupPage.receiptTotal).toHaveText(formatUsd(order.totalAmount));
          await expect(app.kiosk.lookupPage.receipt).toContainText('Pagamento na retirada');
          await expect(app.kiosk.lookupPage.receiptCustomerName).toHaveText(order.customerName);
          await expect(app.kiosk.lookupPage.receiptCustomerPassport).toHaveText(
            order.customerPassport,
          );
          await expect(app.kiosk.lookupPage.receipt).toContainText(
            'Apresente este código na retirada.',
          );
          await expect(app.kiosk.lookupPage.receipt).not.toContainText(order.customerEmail);
          await expect(app.kiosk.lookupPage.receipt).not.toContainText(order.customerBirthDate);
          await expect(app.kiosk.lookupPage.newSearchButton).toBeVisible();
          await expect(app.kiosk.lookupPage.newSearchButton).toBeEnabled();
          await expect(app.kiosk.lookupPage.finishLink).toBeVisible();
          await expect(app.kiosk.lookupPage.finishLink).toHaveAttribute('href', '/');
        });
      }
    } finally {
      await cleanRover(rover.id);
    }
  });

  test('A consulta exige o campo preenchido @N12', async ({ app }) => {
    await app.kiosk.lookupPage.goto();

    await app.kiosk.lookupPage.submit();

    await expect(app.kiosk.lookupPage.queryInput).toHaveAttribute('aria-invalid', 'true');
    await expect(app.kiosk.lookupPage.alertMessage).toHaveText(
      'Informe o passaporte ou o código da reserva',
    );
    await expect(app.kiosk.lookupPage.receipt).toBeHidden();
    expect(app.kiosk.lookupPage.currentUrl()).toMatch(/\/lookup$/);
  });

  test('A consulta não encontra reserva cancelada nem valor parcial: "Nenhuma reserva encontrada" @N11', async ({ app }) => {
    const confirmedRover = buildRover();
    const cancelledRover = buildRover();
    const confirmedOrder = buildOrder(confirmedRover, { status: 'confirmed' });
    const cancelledOrder = buildOrder(cancelledRover, { status: 'cancelled' });
    const invalidQueries = [
      { label: 'código inexistente', query: `LR-${faker.string.alphanumeric(6).toUpperCase()}` },
      { label: 'correspondência parcial de código', query: confirmedOrder.reservationCode.slice(0, 5) },
      { label: 'correspondência parcial de passaporte', query: confirmedOrder.customerPassport.slice(0, 5) },
      { label: 'código de reserva cancelada', query: cancelledOrder.reservationCode },
      { label: 'passaporte de reserva cancelada', query: cancelledOrder.customerPassport },
    ];

    try {
      await cleanAndInsertRover(confirmedRover);
      await cleanAndInsertOrder(confirmedOrder);
      await cleanAndInsertRover(cancelledRover);
      await cleanAndInsertOrder(cancelledOrder);

      await app.kiosk.lookupPage.goto();

      for (const { label, query } of invalidQueries) {
        await test.step(`Buscar por ${label}`, async () => {
          await app.kiosk.lookupPage.search(query);

          await expect(app.kiosk.lookupPage.alertMessage).toHaveText('Nenhuma reserva encontrada');
          await expect(app.kiosk.lookupPage.receipt).toBeHidden();
        });
      }
    } finally {
      await cleanRover(confirmedRover.id);
      await cleanRover(cancelledRover.id);
    }
  });

  test('Quando o termo da consulta corresponde a um código de reserva e a um passaporte, o código tem prioridade @B3', async ({
    app,
  }) => {
    const sharedTerm = `LR-${faker.string.alphanumeric(6).toUpperCase()}`;
    const codeRover = buildRover();
    const passportRover = buildRover();
    const orderByCode = buildOrder(codeRover, {
      reservationCode: sharedTerm,
      status: 'confirmed',
    });
    const orderByPassport = buildOrder(passportRover, {
      customerPassport: sharedTerm,
      status: 'confirmed',
    });

    try {
      await cleanAndInsertRover(codeRover);
      await cleanAndInsertOrder(orderByCode);
      await cleanAndInsertRover(passportRover);
      await cleanAndInsertOrder(orderByPassport);

      await app.kiosk.lookupPage.goto();
      await app.kiosk.lookupPage.search(sharedTerm);

      await expect(app.kiosk.lookupPage.receiptHeading).toHaveText('Sua reserva');
      await expect(app.kiosk.lookupPage.receiptReservationCode).toHaveText(
        orderByCode.reservationCode,
      );
      await expect(app.kiosk.lookupPage.receiptRoverModel).toHaveText(codeRover.model);
      await expect(app.kiosk.lookupPage.receiptCustomerName).toHaveText(orderByCode.customerName);
      await expect(app.kiosk.lookupPage.receiptCustomerPassport).toHaveText(
        orderByCode.customerPassport,
      );
    } finally {
      await cleanRover(codeRover.id);
      await cleanRover(passportRover.id);
    }
  });
});
