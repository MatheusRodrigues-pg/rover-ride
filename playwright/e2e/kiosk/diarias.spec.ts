import { test, expect } from '../../support';
import {
  buildOrder,
  buildRover,
  cleanAndInsertOrder,
  cleanAndInsertRover,
  cleanRover,
} from '../../support/db';
import {
  formatDaysFooterBreakdown,
  formatReceiptDaysBreakdown,
  formatUsd,
} from '../../support/helpers';

test.describe('Escolha das diárias', () => {
  test('Apresentar detalhes do rover com 1 diária como escolha inicial', async ({ app }) => {
    const rover = buildRover({
      dailyRate: 100,
      seats: 4,
      rangeKm: 180,
      pressurized: true,
      maxSpeedKmh: 40,
    });

    try {
      await cleanAndInsertRover(rover);

      await app.kiosk.roverDetailPage.goto(rover.code);

      await expect(app.kiosk.roverDetailPage.image).toBeVisible();
      await expect(app.kiosk.roverDetailPage.heading).toHaveText(rover.model);
      await expect(app.kiosk.roverDetailPage.description).toHaveText(rover.description);
      await expect(app.kiosk.roverDetailPage.specSeats).toContainText('4 pessoas');
      await expect(app.kiosk.roverDetailPage.specRange).toContainText('180 km');
      await expect(app.kiosk.roverDetailPage.specCabin).toContainText('Pressurizada');
      await expect(app.kiosk.roverDetailPage.specSpeed).toContainText('40 km/h');
      await expect(app.kiosk.roverDetailPage.daysOption(1)).toBeChecked();
      await expect(app.kiosk.roverDetailPage.orderTotal).toHaveText(formatUsd(100));
    } finally {
      await cleanRover(rover.id);
    }
  });

  test('O total para 1, 2 e 3 diárias, com 1 diária como escolha inicial @N03', async ({ app }) => {
    const rover = buildRover({ dailyRate: 125.5 });
    const cases: Array<{ diarias: 1 | 2 | 3; expectedAmount: number; fronteira: string }> = [
      { diarias: 1, expectedAmount: 125.5, fronteira: 'limite mínimo válido' },
      { diarias: 2, expectedAmount: 251, fronteira: 'valor intermediário válido' },
      { diarias: 3, expectedAmount: 376.5, fronteira: 'limite máximo válido' },
    ];

    try {
      await cleanAndInsertRover(rover);
      await app.kiosk.roverDetailPage.goto(rover.code);

      await expect(app.kiosk.roverDetailPage.daysOption(1)).toBeChecked();
      await expect(app.kiosk.roverDetailPage.orderTotal).toHaveText(formatUsd(125.5));

      for (const { diarias, expectedAmount, fronteira } of cases) {
        await test.step(`${diarias} diária(s) — ${fronteira}`, async () => {
          await app.kiosk.roverDetailPage.selectDays(diarias);

          await expect(app.kiosk.roverDetailPage.daysOption(diarias)).toBeChecked();
          await expect(app.kiosk.roverDetailPage.orderBreakdown).toHaveText(
            formatDaysFooterBreakdown(diarias, 125.5),
          );
          await expect(app.kiosk.roverDetailPage.orderTotal).toHaveText(formatUsd(expectedAmount));
        });
      }
    } finally {
      await cleanRover(rover.id);
    }
  });

  test('Permitir retornar ao catálogo antes de informar os dados', async ({ app }) => {
    const rover = buildRover();

    try {
      await cleanAndInsertRover(rover);

      await app.kiosk.roverDetailPage.goto(rover.code);
      await app.kiosk.roverDetailPage.goBack();

      await expect(app.kiosk.catalogPage.heading).toBeVisible();
      await expect(app.kiosk.catalogPage.roverModel(rover.model)).toBeVisible();
    } finally {
      await cleanRover(rover.id);
    }
  });

  test('Impedir continuação quando o rover não existir ou não estiver mais disponível', async ({
    app,
  }) => {
    const unavailableRover = buildRover();
    const confirmedOrder = buildOrder(unavailableRover, { status: 'confirmed' });

    try {
      await cleanAndInsertRover(unavailableRover);
      await cleanAndInsertOrder(confirmedOrder);

      await test.step('Rover indisponível por reserva confirmada', async () => {
        await app.kiosk.roverDetailPage.goto(unavailableRover.code);

        await expect(app.kiosk.roverDetailPage.heading).toHaveText(
          `${unavailableRover.model} indisponível`,
        );
        await expect(app.kiosk.roverDetailPage.continueLink).toBeHidden();
        await expect(app.kiosk.roverDetailPage.viewRoversLink).toBeVisible();
        await expect(app.kiosk.roverDetailPage.viewRoversLink).toHaveAttribute('href', '/rovers');
        await expect(app.kiosk.roverDetailPage.backToStartLink).toBeVisible();
        await expect(app.kiosk.roverDetailPage.backToStartLink).toHaveAttribute('href', '/');
      });

      await test.step('Rover inexistente', async () => {
        await app.kiosk.roverDetailPage.goto('RVR-000000');

        await expect(app.kiosk.roverDetailPage.heading).toHaveText('Rover não encontrado');
        await expect(app.kiosk.roverDetailPage.continueLink).toBeHidden();
        await expect(app.kiosk.roverDetailPage.viewRoversLink).toBeVisible();
        await expect(app.kiosk.roverDetailPage.viewRoversLink).toHaveAttribute('href', '/rovers');
        await expect(app.kiosk.roverDetailPage.backToStartLink).toBeVisible();
        await expect(app.kiosk.roverDetailPage.backToStartLink).toHaveAttribute('href', '/');
      });
    } finally {
      await cleanRover(unavailableRover.id);
    }
  });

  test('Atualizar o resumo ao voltar e alterar a quantidade de diárias antes da confirmação', async ({
    app,
  }) => {
    const rover = buildRover({ dailyRate: 100 });

    try {
      await cleanAndInsertRover(rover);

      await app.kiosk.roverDetailPage.goto(rover.code);
      await app.kiosk.roverDetailPage.continue();

      await expect(app.kiosk.reservationPage.summaryBreakdown).toHaveText(
        formatReceiptDaysBreakdown(1, 100),
      );
      await expect(app.kiosk.reservationPage.summaryTotal).toHaveText(formatUsd(100));

      await app.kiosk.reservationPage.goBack();
      await app.kiosk.roverDetailPage.selectDays(3);
      await app.kiosk.roverDetailPage.continue();

      await expect(app.kiosk.reservationPage.summaryBreakdown).toHaveText(
        formatReceiptDaysBreakdown(3, 100),
      );
      await expect(app.kiosk.reservationPage.summaryTotal).toHaveText(formatUsd(300));
    } finally {
      await cleanRover(rover.id);
    }
  });
});
