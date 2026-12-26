import { test, expect } from '../../support';
import {
  buildRover,
  cleanAndInsertRover,
  cleanRover,
  countOrdersByRover,
} from '../../support/db';
import { buildCustomerData } from '../../support/helpers';

test.describe('Continuidade, inatividade e recuperação de falhas no atendimento', () => {
  test('Exibir indicador de progresso nas etapas da reserva e disponibilizar a opção Recomeçar exceto no recibo', async ({
    app,
  }) => {
    const rover = buildRover();
    const customer = buildCustomerData();

    try {
      await cleanAndInsertRover(rover);

      await app.kiosk.catalogPage.goto();
      await expect(app.kiosk.shell.stepIndicator).toBeVisible();
      await expect(app.kiosk.shell.header).toContainText('Passo 1 de 4 · Rover');
      await expect(app.kiosk.shell.restartLink).toBeVisible();

      await app.kiosk.catalogPage.roverLink(rover.model).click();
      await expect(app.kiosk.shell.stepIndicator).toBeVisible();
      await expect(app.kiosk.shell.header).toContainText('Passo 2 de 4 · Diárias');
      await expect(app.kiosk.shell.restartLink).toBeVisible();

      await app.kiosk.roverDetailPage.continue();
      await expect(app.kiosk.shell.stepIndicator).toBeVisible();
      await expect(app.kiosk.shell.header).toContainText('Passo 3 de 4 · Seus dados');
      await expect(app.kiosk.shell.restartLink).toBeVisible();

      await app.kiosk.reservationPage.fillCustomerData(customer);
      await app.kiosk.reservationPage.confirm();

      await expect(app.kiosk.reservationPage.receiptHeading).toHaveText('Reserva confirmada!');
      await expect(app.kiosk.shell.stepIndicator).toBeVisible();
      await expect(app.kiosk.shell.header).toContainText('Passo 4 de 4 · Recibo');
      await expect(app.kiosk.shell.restartLink).toBeHidden();
    } finally {
      await cleanRover(rover.id);
    }
  });

  test('Exibir aviso de inatividade após 75 segundos sem interação', async ({ app }) => {
    const rover = buildRover();

    try {
      await cleanAndInsertRover(rover);
      await app.kiosk.shell.installClock();

      await app.kiosk.reservationPage.goto(rover.code, 1);
      await app.kiosk.shell.advanceTime(75_000);

      await expect(app.kiosk.shell.idleDialog).toBeVisible();
      await expect(app.kiosk.shell.idleDialog).toContainText('Ainda está aí?');
      await expect(app.kiosk.shell.idleCountdown).toHaveText('15 s');
    } finally {
      await cleanRover(rover.id);
    }
  });

  test('Retomar o atendimento durante a contagem de inatividade', async ({ app }) => {
    const rover = buildRover();
    const customer = buildCustomerData();

    try {
      await cleanAndInsertRover(rover);
      await app.kiosk.shell.installClock();

      await app.kiosk.reservationPage.goto(rover.code, 1);
      await app.kiosk.reservationPage.fillCustomerData(customer);

      await app.kiosk.shell.advanceTime(75_000);
      await expect(app.kiosk.shell.idleDialog).toBeVisible();

      await app.kiosk.shell.continueSession();

      await expect(app.kiosk.shell.idleDialog).toBeHidden();
      expect(app.kiosk.shell.currentUrl()).toContain(`/reservation/${rover.code}`);
      await app.kiosk.reservationPage.fillCustomerData(customer);

    } finally {
      await cleanRover(rover.id);
    }
  });

  test('Recomeçar imediatamente a partir do aviso de inatividade', async ({ app }) => {
    const rover = buildRover();

    try {
      await cleanAndInsertRover(rover);
      await app.kiosk.shell.installClock();

      await app.kiosk.reservationPage.goto(rover.code, 1);

      await app.kiosk.shell.advanceTime(75_000);
      await expect(app.kiosk.shell.idleDialog).toBeVisible();

      await app.kiosk.shell.restartFromIdleDialog();

      await expect(app.kiosk.startPage.slogan).toHaveText('A Lua é grande demais para ir a pé.');
      expect(app.kiosk.shell.currentUrl()).toMatch(/\/$/);
    } finally {
      await cleanRover(rover.id);
    }
  });

  test('Depois de 75 s sem toque aparece "Ainda está aí?" e, sem resposta em 15 s, o Kiosk volta ao início @B1', async ({
    app,
  }) => {
    const rover = buildRover();
    const customer = buildCustomerData();

    try {
      await cleanAndInsertRover(rover);
      await app.kiosk.shell.installClock();

      await app.kiosk.reservationPage.goto(rover.code, 1);
      await app.kiosk.reservationPage.fillCustomerData(customer);

      await app.kiosk.shell.advanceTime(75_000);
      await expect(app.kiosk.shell.idleDialog).toBeVisible();
      await expect(app.kiosk.shell.idleDialog).toContainText('Ainda está aí?');
      await expect(app.kiosk.shell.idleCountdown).toHaveText('15 s');

      await app.kiosk.shell.advanceSeconds(15);
      await app.kiosk.shell.resumeClock();

      await expect(app.kiosk.startPage.slogan).toHaveText('A Lua é grande demais para ir a pé.');
      expect(app.kiosk.shell.currentUrl()).toMatch(/\/$/);
      expect(await countOrdersByRover(rover.id)).toBe(0);

    } finally {
      await cleanRover(rover.id);
    }
  });

  test('Não aplicar contagem de inatividade na tela inicial', async ({ app }) => {
    await app.kiosk.shell.installClock();

    await app.kiosk.startPage.goto();
    await app.kiosk.shell.advanceTime(90_000);

    await expect(app.kiosk.shell.idleDialog).toBeHidden();
    await expect(app.kiosk.startPage.slogan).toBeVisible();
  });

  test('Apresentar recuperação amigável em caso de erro que impeça a continuidade', async ({
    app,
  }) => {
    await app.kiosk.shell.mockFleetError();
    await app.kiosk.startPage.goto();

    await app.kiosk.startPage.startRental();

    await expect(app.kiosk.shell.errorScreen).toBeVisible();
    await expect(app.kiosk.shell.errorHeading).toBeVisible();
    await expect(app.kiosk.shell.errorScreen).toContainText(
      'Se o problema persistir, procure a equipe da garagem.',
    );
    await expect(app.kiosk.shell.retryButton).toBeVisible();
    await expect(app.kiosk.shell.retryButton).toBeEnabled();
    await expect(app.kiosk.shell.backToStartLink).toBeVisible();
    await expect(app.kiosk.shell.backToStartLink).toHaveAttribute('href', '/');
  });
});
