import { faker } from '@faker-js/faker';
import { test, expect } from '../../support';
import {
  buildOrder,
  buildRover,
  cleanAndInsertOrder,
  cleanAndInsertRover,
  cleanRover,
  countOrdersByRover,
} from '../../support/db';
import {
  birthDateForAge,
  buildCustomerData,
  buildPassportWithLength,
  buildTextWithLength,
  formatIsoDateToBr,
  formatReceiptDaysBreakdown,
  formatUsd,
  shiftIsoDateDays,
} from '../../support/helpers';

test.describe('Identificação do cliente e confirmação da reserva', () => {
  test('Apresentar o resumo da locação antes da confirmação', async ({ app }) => {
    const rover = buildRover({ dailyRate: 150 });

    try {
      await cleanAndInsertRover(rover);

      await app.kiosk.reservationPage.goto(rover.code, 2);

      await expect(app.kiosk.reservationPage.orderSummary).toBeVisible();
      await expect(app.kiosk.reservationPage.summaryRoverModel).toHaveText(rover.model);
      await expect(app.kiosk.reservationPage.summaryBreakdown).toHaveText(
        formatReceiptDaysBreakdown(2, 150),
      );
      await expect(app.kiosk.reservationPage.summaryTotal).toHaveText(formatUsd(300));
    } finally {
      await cleanRover(rover.id);
    }
  });

  test('Permitir nova reserva quando rover e passaporte possuem apenas reserva anterior cancelada', async ({
    app,
  }) => {
    const rover = buildRover();
    const passport = `BR${faker.string.alphanumeric(8).toUpperCase()}`;
    const cancelledOrder = buildOrder(rover, {
      customerPassport: passport,
      status: 'cancelled',
    });
    const customer = buildCustomerData({ passport });

    try {
      await cleanAndInsertRover(rover);
      await cleanAndInsertOrder(cancelledOrder);

      await app.kiosk.reservationPage.goto(rover.code, 1);
      await app.kiosk.reservationPage.fillCustomerData(customer);
      await app.kiosk.reservationPage.confirm();

      await expect(app.kiosk.reservationPage.receiptHeading).toHaveText('Reserva confirmada!');
      await expect(app.kiosk.reservationPage.receiptCustomerPassport).toHaveText(passport);
    } finally {
      await cleanRover(rover.id);
    }
  });

  test('Validação dos campos com valores-limite (nome 3 e 120, passaporte 5 e 30, e-mail inválido), sem perder os demais dados @N07', async ({
    app,
  }) => {
    const minRover = buildRover();
    const maxRover = buildRover();
    const invalidCases: Array<{
      label: string;
      field: 'name' | 'passport' | 'email';
      overrides: { name?: string; passport?: string; email?: string };
      expectedMessage: string;
    }> = [
      {
        label: 'nome vazio (0 caracteres)',
        field: 'name',
        overrides: { name: '' },
        expectedMessage: 'Informe o nome completo',
      },
      {
        label: 'nome abaixo do mínimo (2 caracteres)',
        field: 'name',
        overrides: { name: buildTextWithLength(2) },
        expectedMessage: 'O nome deve ter pelo menos 3 caracteres',
      },
      {
        label: 'nome acima do máximo (121 caracteres)',
        field: 'name',
        overrides: { name: buildTextWithLength(121) },
        expectedMessage: 'O nome deve ter no máximo 120 caracteres',
      },
      {
        label: 'passaporte vazio (0 caracteres)',
        field: 'passport',
        overrides: { passport: '' },
        expectedMessage: 'Informe o passaporte',
      },
      {
        label: 'passaporte abaixo do mínimo (4 caracteres)',
        field: 'passport',
        overrides: { passport: buildPassportWithLength(4) },
        expectedMessage: 'O passaporte deve ter pelo menos 5 caracteres',
      },
      {
        label: 'passaporte acima do máximo (31 caracteres)',
        field: 'passport',
        overrides: { passport: buildPassportWithLength(31) },
        expectedMessage: 'O passaporte deve ter no máximo 30 caracteres',
      },
      {
        label: 'e-mail em formato inválido',
        field: 'email',
        overrides: { email: 'email-invalido' },
        expectedMessage: 'Informe um e-mail válido',
      },
    ];

    try {
      await cleanAndInsertRover(minRover);
      await cleanAndInsertRover(maxRover);
      await app.kiosk.reservationPage.goto(minRover.code, 1);

      for (const { label, field, overrides, expectedMessage } of invalidCases) {
        await test.step(`Recusa ${label} preservando os demais dados`, async () => {
          const customer = buildCustomerData({
            birthDate: formatIsoDateToBr(birthDateForAge(25)),
            ...overrides,
          });

          await app.kiosk.reservationPage.fillCustomerData(customer);
          await app.kiosk.reservationPage.confirm();

          await expect(app.kiosk.reservationPage.receipt).toBeHidden();

          if (field === 'name') {
            await expect(app.kiosk.reservationPage.nameInput).toHaveAttribute('aria-invalid', 'true');
            await expect(app.kiosk.reservationPage.nameError).toHaveText(expectedMessage);
            await expect(app.kiosk.reservationPage.emailInput).toHaveValue(customer.email);
            await expect(app.kiosk.reservationPage.passportInput).toHaveValue(customer.passport);
          } else if (field === 'passport') {
            await expect(app.kiosk.reservationPage.passportInput).toHaveAttribute(
              'aria-invalid',
              'true',
            );
            await expect(app.kiosk.reservationPage.passportError).toHaveText(expectedMessage);
            await expect(app.kiosk.reservationPage.nameInput).toHaveValue(customer.name);
            await expect(app.kiosk.reservationPage.emailInput).toHaveValue(customer.email);
          } else {
            await expect(app.kiosk.reservationPage.emailInput).toHaveAttribute(
              'aria-invalid',
              'true',
            );
            await expect(app.kiosk.reservationPage.emailError).toHaveText(expectedMessage);
            await expect(app.kiosk.reservationPage.nameInput).toHaveValue(customer.name);
            await expect(app.kiosk.reservationPage.passportInput).toHaveValue(customer.passport);
          }

          await expect(app.kiosk.reservationPage.birthDateInput).toHaveValue(customer.birthDate);
        });
      }

      await test.step('Aceita limites mínimos (nome=3, passaporte=5)', async () => {
        const customer = buildCustomerData({
          name: buildTextWithLength(3),
          passport: buildPassportWithLength(5),
          birthDate: formatIsoDateToBr(birthDateForAge(25)),
        });

        await app.kiosk.reservationPage.fillCustomerData(customer);
        await app.kiosk.reservationPage.confirm();

        await expect(app.kiosk.reservationPage.receiptHeading).toHaveText('Reserva confirmada!');
      });

      await test.step('Aceita limites máximos (nome=120, passaporte=30)', async () => {
        const customer = buildCustomerData({
          name: buildTextWithLength(120),
          passport: buildPassportWithLength(30),
          birthDate: formatIsoDateToBr(birthDateForAge(25)),
        });

        await app.kiosk.reservationPage.goto(maxRover.code, 1);
        await app.kiosk.reservationPage.fillCustomerData(customer);
        await app.kiosk.reservationPage.confirm();

        await expect(app.kiosk.reservationPage.receiptHeading).toHaveText('Reserva confirmada!');
      });
    } finally {
      await cleanRover(minRover.id);
      await cleanRover(maxRover.id);
    }
  });

  test('Idade mínima no limite: 18 anos completos hoje confirma; um dia a menos recusa @N06', async ({
    app,
  }) => {
    const exact18Rover = buildRover();
    const plusOneDayRover = buildRover();

    try {
      await cleanAndInsertRover(exact18Rover);
      await cleanAndInsertRover(plusOneDayRover);

      await test.step('Recusar 17 anos completos (faltando 1 dia para 18) preservando dados', async () => {
        const underageCustomer = buildCustomerData({
          birthDate: formatIsoDateToBr(shiftIsoDateDays(birthDateForAge(18), 1)),
        });

        await app.kiosk.reservationPage.goto(exact18Rover.code, 1);
        await app.kiosk.reservationPage.fillCustomerData(underageCustomer);
        await app.kiosk.reservationPage.confirm();

        await expect(app.kiosk.reservationPage.receipt).toBeHidden();
        await expect(app.kiosk.reservationPage.birthDateInput).toHaveAttribute(
          'aria-invalid',
          'true',
        );
        await expect(app.kiosk.reservationPage.birthDateError).toHaveText(
          'O piloto precisa ter 18 anos ou mais.',
        );
        await expect(app.kiosk.reservationPage.nameInput).toHaveValue(underageCustomer.name);
        await expect(app.kiosk.reservationPage.emailInput).toHaveValue(underageCustomer.email);
        await expect(app.kiosk.reservationPage.passportInput).toHaveValue(
          underageCustomer.passport,
        );
      });

      await test.step('Aceitar 18 anos completos exatamente hoje', async () => {
        const customer = buildCustomerData({
          birthDate: formatIsoDateToBr(birthDateForAge(18)),
        });

        await app.kiosk.reservationPage.fillCustomerData(customer);
        await app.kiosk.reservationPage.confirm();

        await expect(app.kiosk.reservationPage.receiptHeading).toHaveText('Reserva confirmada!');
        await expect(app.kiosk.reservationPage.receipt).toBeVisible();
      });

      await test.step('Aceitar 18 anos e 1 dia na data da reserva', async () => {
        const customer = buildCustomerData({
          birthDate: formatIsoDateToBr(shiftIsoDateDays(birthDateForAge(18), -1)),
        });

        await app.kiosk.reservationPage.goto(plusOneDayRover.code, 1);
        await app.kiosk.reservationPage.fillCustomerData(customer);
        await app.kiosk.reservationPage.confirm();

        await expect(app.kiosk.reservationPage.receiptHeading).toHaveText('Reserva confirmada!');
        await expect(app.kiosk.reservationPage.receipt).toBeVisible();
      });
    } finally {
      await cleanRover(exact18Rover.id);
      await cleanRover(plusOneDayRover.id);
    }
  });

  test('Recusar data de nascimento inválida ou ausente preservando os demais dados', async ({
    app,
  }) => {
    const rover = buildRover();
    const invalidDates = [
      {
        label: 'data inexistente no calendário',
        birthDate: '31/02/2000',
        expectedMessage: 'Informe uma data de nascimento válida',
      },
      {
        label: 'data futura em relação à data da reserva',
        birthDate: formatIsoDateToBr(shiftIsoDateDays(birthDateForAge(0), 30)),
        expectedMessage: 'O piloto precisa ter 18 anos ou mais.',
      },
      {
        label: 'data ausente',
        birthDate: '',
        expectedMessage: 'Informe a data de nascimento',
      },
    ];

    try {
      await cleanAndInsertRover(rover);
      await app.kiosk.reservationPage.goto(rover.code, 1);

      for (const { label, birthDate, expectedMessage } of invalidDates) {
        await test.step(label, async () => {
          const customer = buildCustomerData({ birthDate });

          await app.kiosk.reservationPage.fillCustomerData(customer);
          await app.kiosk.reservationPage.confirm();

          await expect(app.kiosk.reservationPage.receipt).toBeHidden();
          await expect(app.kiosk.reservationPage.birthDateInput).toHaveAttribute(
            'aria-invalid',
            'true',
          );
          await expect(app.kiosk.reservationPage.birthDateError).toHaveText(expectedMessage);
          await expect(app.kiosk.reservationPage.nameInput).toHaveValue(customer.name);
          await expect(app.kiosk.reservationPage.emailInput).toHaveValue(customer.email);
          await expect(app.kiosk.reservationPage.passportInput).toHaveValue(customer.passport);
        });
      }
    } finally {
      await cleanRover(rover.id);
    }
  });

  test('Um passaporte com reserva confirmada é recusado, com mensagem e dados mantidos @N08', async ({
    app,
  }) => {
    const roversToClean: string[] = [];

    try {
      await test.step('Rover disponível + passaporte associado a outra reserva confirmada', async () => {
        const targetRover = buildRover();
        const extraRover = buildRover();
        const customer = buildCustomerData();
        roversToClean.push(targetRover.id, extraRover.id);

        await cleanAndInsertRover(targetRover);
        await cleanAndInsertRover(extraRover);
        await cleanAndInsertOrder(
          buildOrder(extraRover, { customerPassport: customer.passport, status: 'confirmed' }),
        );

        await app.kiosk.reservationPage.goto(targetRover.code, 1);
        await app.kiosk.reservationPage.fillCustomerData(customer);
        await app.kiosk.reservationPage.confirm();

        await expect(app.kiosk.reservationPage.receipt).toBeHidden();
        await expect(app.kiosk.reservationPage.orderError).toHaveText(
          'Este passaporte já possui uma locação.',
        );
        await expect(app.kiosk.reservationPage.nameInput).toHaveValue(customer.name);
        await expect(app.kiosk.reservationPage.emailInput).toHaveValue(customer.email);
        await expect(app.kiosk.reservationPage.passportInput).toHaveValue(customer.passport);
        await expect(app.kiosk.reservationPage.birthDateInput).toHaveValue(customer.birthDate);
      });

      await test.step('Rover ocupado + passaporte associado a outra reserva confirmada', async () => {
        const targetRover = buildRover();
        const extraRover = buildRover();
        const customer = buildCustomerData();
        roversToClean.push(targetRover.id, extraRover.id);

        await cleanAndInsertRover(targetRover);
        await cleanAndInsertRover(extraRover);
        await cleanAndInsertOrder(
          buildOrder(extraRover, { customerPassport: customer.passport, status: 'confirmed' }),
        );

        await app.kiosk.reservationPage.goto(targetRover.code, 1);
        await app.kiosk.reservationPage.fillCustomerData(customer);
        await cleanAndInsertOrder(buildOrder(targetRover, { status: 'confirmed' }));
        await app.kiosk.reservationPage.confirm();

        await expect(app.kiosk.reservationPage.receipt).toBeHidden();
        await expect(app.kiosk.reservationPage.orderError).toBeVisible();
        await expect(app.kiosk.reservationPage.nameInput).toHaveValue(customer.name);
        await expect(app.kiosk.reservationPage.emailInput).toHaveValue(customer.email);
        await expect(app.kiosk.reservationPage.passportInput).toHaveValue(customer.passport);
        await expect(app.kiosk.reservationPage.birthDateInput).toHaveValue(customer.birthDate);
      });
    } finally {
      for (const roverId of roversToClean) {
        await cleanRover(roverId);
      }
    }
  });

  test('O rover é reservado por outra pessoa enquanto o cliente preenche os dados: a confirmação é recusada @N09', async ({
    app,
  }) => {
    const rover = buildRover();
    const customer = buildCustomerData();

    try {
      await cleanAndInsertRover(rover);

      await app.kiosk.reservationPage.goto(rover.code, 1);
      await app.kiosk.reservationPage.fillCustomerData(customer);

      await cleanAndInsertOrder(buildOrder(rover, { status: 'confirmed' }));

      await app.kiosk.reservationPage.confirm();

      await expect(app.kiosk.reservationPage.receipt).toBeHidden();
      await expect(app.kiosk.reservationPage.orderError).toHaveText('Este rover está indisponível.');
      await expect(app.kiosk.reservationPage.nameInput).toHaveValue(customer.name);
      await expect(app.kiosk.reservationPage.emailInput).toHaveValue(customer.email);
      await expect(app.kiosk.reservationPage.passportInput).toHaveValue(customer.passport);
      await expect(app.kiosk.reservationPage.birthDateInput).toHaveValue(customer.birthDate);
    } finally {
      await cleanRover(rover.id);
    }
  });

  test('Impedir confirmações duplicadas enquanto a solicitação está em processamento', async ({
    app,
  }) => {
    const rover = buildRover();
    const customer = buildCustomerData();

    try {
      await cleanAndInsertRover(rover);

      await app.kiosk.reservationPage.goto(rover.code, 1);
      await app.kiosk.reservationPage.fillCustomerData(customer);

      const tracker = await app.kiosk.reservationPage.delayCreateOrderRequest(600);

      await app.kiosk.reservationPage.confirm();
      await expect(app.kiosk.reservationPage.confirmButton).toBeDisabled();
      await app.kiosk.reservationPage.forceConfirmClick();

      await expect(app.kiosk.reservationPage.receiptHeading).toHaveText('Reserva confirmada!');
      expect(tracker.getRequestCount()).toBe(1);
      expect(await countOrdersByRover(rover.id)).toBe(1);
    } finally {
      await cleanRover(rover.id);
    }
  });

  test('Depois da reserva, o rover fica indisponível no catálogo @N05', async ({ app }) => {
    const rover = buildRover();
    const customer = buildCustomerData();

    try {
      await cleanAndInsertRover(rover);

      await app.kiosk.reservationPage.goto(rover.code, 1);
      await app.kiosk.reservationPage.fillCustomerData(customer);
      await app.kiosk.reservationPage.confirm();

      await expect(app.kiosk.reservationPage.receiptHeading).toHaveText('Reserva confirmada!');

      await app.kiosk.catalogPage.goto();

      await expect(app.kiosk.catalogPage.roverUnavailableBadge(rover.model)).toBeVisible();
      await expect(app.kiosk.catalogPage.roverUnavailableBadge(rover.model)).toHaveText(
        'Indisponível',
      );
      await expect(app.kiosk.catalogPage.roverDailyRate(rover.model)).toBeHidden();
      await expect(app.kiosk.catalogPage.roverLink(rover.model)).toHaveCount(0);
    } finally {
      await cleanRover(rover.id);
    }
  });
});
