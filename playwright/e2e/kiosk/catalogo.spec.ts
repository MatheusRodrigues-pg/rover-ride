import { test, expect } from '../../support';
import {
  buildOrder,
  buildRover,
  cleanAndInsertOrder,
  cleanAndInsertRover,
  cleanRover,
} from '../../support/db';

test.describe('Início e catálogo de rovers', () => {
  test('Exibir a tela inicial do totem', async ({ app }) => {
    await app.kiosk.startPage.goto();

    await expect(app.kiosk.startPage.brandIdentity).toBeVisible();
    await expect(app.kiosk.startPage.brandIdentity).toHaveText('Rover Ride');
    await expect(app.kiosk.startPage.heroImage).toBeVisible();
    await expect(app.kiosk.startPage.slogan).toHaveText('A Lua é grande demais para ir a pé.');
    await expect(app.kiosk.startPage.startRentalLink).toBeVisible();
    await expect(app.kiosk.startPage.lookupReservationLink).toBeVisible();
  });

  test('O catálogo mostra os 10 rovers em ordem crescente de diária @N01', async ({ app }) => {
    await app.kiosk.catalogPage.goto();

    await expect(app.kiosk.catalogPage.heading).toBeVisible();
    await expect(app.kiosk.catalogPage.roverLists).toHaveCount(1);

    const displayedModels = await app.kiosk.catalogPage.getDisplayedModels();
    expect(displayedModels.length).toBeGreaterThanOrEqual(10);

    const displayedRates = await app.kiosk.catalogPage.getDisplayedDailyRates();
    expect(displayedRates.length).toBeGreaterThanOrEqual(10);
    expect(displayedRates).toEqual([...displayedRates].sort((a, b) => a - b));
  });

  test('Um rover com reserva confirmada aparece como "Indisponível", sem preço e sem poder ser escolhido @N02', async ({
    app,
  }) => {
    const rover = buildRover();
    const confirmedOrder = buildOrder(rover, { status: 'confirmed' });

    try {
      await cleanAndInsertRover(rover);
      await cleanAndInsertOrder(confirmedOrder);

      await app.kiosk.catalogPage.goto();

      await expect(app.kiosk.catalogPage.roverItem(rover.model)).toBeVisible();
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

  test('Informar quando não houver rovers cadastrados', async ({ app }) => {
    await app.kiosk.catalogPage.mockEmptyFleet();
    await app.kiosk.startPage.goto();

    await app.kiosk.startPage.startRental();

    await expect(app.kiosk.catalogPage.heading).toBeVisible();
    await expect(app.kiosk.catalogPage.emptyMessage).toBeVisible();
    await expect(app.kiosk.catalogPage.emptyMessage).toHaveText('Nenhum rover no catálogo.');
    await expect(app.kiosk.catalogPage.roverLists).toHaveCount(0);
  });
});
