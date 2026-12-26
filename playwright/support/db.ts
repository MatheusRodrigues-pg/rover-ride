import fs from 'node:fs';
import path from 'node:path';
import { Pool } from 'pg';
import { Kysely, PostgresDialect, CamelCasePlugin } from 'kysely';
import { faker } from '@faker-js/faker';
import { birthDateForAge } from './helpers';
import { Order, Rover } from './types';

interface Database {
  rovers: Rover;
  orders: Order;
}

const envPath = path.resolve(__dirname, '../../.env');
if (!process.env.DATABASE_URL && fs.existsSync(envPath)) {
  process.loadEnvFile(envPath);
}

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('Defina DATABASE_URL no arquivo .env ou nas variáveis de ambiente.');
}

const dialect = new PostgresDialect({
  pool: new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
  }),
});

export const db = new Kysely<Database>({
  dialect,
  plugins: [new CamelCasePlugin()],
});

export async function cleanRover(id: string) {
  await deleteOrdersByRover(id);
  await deleteRover(id);
}

export async function cleanAndInsertRover(rover: Rover) {
  await cleanRover(rover.id);
  await insertRover(rover);
}

export async function insertRover(rover: Rover) {
  await db.insertInto('rovers').values(rover).execute();
}

export async function deleteRover(id: string) {
  await db.deleteFrom('rovers').where('id', '=', id).execute();
}

export async function updateRoverDailyRate(id: string, dailyRate: number) {
  await db.updateTable('rovers').set({ dailyRate }).where('id', '=', id).execute();
}

export async function cleanAndInsertOrder(order: Order) {
  await deleteOrder(order.id);
  await insertOrder(order);
}

export async function insertOrder(order: Order) {
  await db.insertInto('orders').values(order).execute();
}

export async function deleteOrder(id: string) {
  await db.deleteFrom('orders').where('id', '=', id).execute();
}

export async function deleteOrdersByRover(roverId: string) {
  await db.deleteFrom('orders').where('roverId', '=', roverId).execute();
}

export async function deleteOrdersByPassport(customerPassport: string) {
  await db
    .deleteFrom('orders')
    .where('customerPassport', '=', customerPassport.toUpperCase())
    .execute();
}

export async function countOrdersByRover(roverId: string): Promise<number> {
  const rows = await db
    .selectFrom('orders')
    .select('id')
    .where('roverId', '=', roverId)
    .execute();
  return rows.length;
}

export function buildRover(overrides: Partial<Rover> = {}): Rover {
  return {
    id: faker.string.uuid(),
    code: `RVR-${faker.string.numeric(6)}`,
    model: `Rover ${faker.string.alphanumeric(6).toUpperCase()}`,
    seats: faker.number.int({ min: 1, max: 6 }),
    rangeKm: faker.number.int({ min: 70, max: 250 }),
    maxSpeedKmh: faker.number.int({ min: 20, max: 50 }),
    pressurized: faker.datatype.boolean(),
    dailyRate: faker.number.int({ min: 50, max: 200 }),
    description: faker.lorem.sentence(),
    features: ['GPS lunar'],
    imageUrl: null,
    ...overrides,
  };
}

export function buildOrder(rover: Rover, overrides: Partial<Order> = {}): Order {
  const daysCount = overrides.daysCount ?? 1;

  return {
    id: faker.string.uuid(),
    reservationCode: `LR-${faker.string.alphanumeric(6).toUpperCase()}`,
    roverId: rover.id,
    customerName: faker.person.fullName(),
    customerEmail: faker.internet.email().toLowerCase(),
    customerPassport: `BR${faker.string.alphanumeric(6).toUpperCase()}`,
    customerBirthDate: birthDateForAge(30),
    daysCount,
    dailyRate: rover.dailyRate,
    totalAmount: Number((rover.dailyRate * daysCount).toFixed(2)),
    status: 'confirmed',
    ...overrides,
  };
}
