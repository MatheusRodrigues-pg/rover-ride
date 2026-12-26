import { faker } from '@faker-js/faker';
import { cleanAndInsertOrder, cleanAndInsertRover, cleanRover } from './db';
import { CustomerFormData } from './pages/reservation.page';
import { Order, Rover } from './types';

export function formatRoverSummary(rover: Rover): string {
  const seatsLabel = rover.seats === 1 ? '1 lugar' : `${rover.seats} lugares`;
  return `${seatsLabel} · ${rover.rangeKm} km de autonomia`;
}

export function formatDailyRate(dailyRate: number): string {
  return `USD ${dailyRate.toFixed(2)} por diária`;
}

export function formatUsd(amount: number): string {
  return `USD ${amount.toFixed(2)}`;
}

export function formatReceiptDaysBreakdown(daysCount: number, dailyRate: number): string {
  const daysLabel = daysCount === 1 ? '1 diária' : `${daysCount} diárias`;
  return `${daysLabel} × ${formatUsd(dailyRate)}`;
}

export function formatDaysFooterBreakdown(daysCount: number, dailyRate: number): string {
  const daysLabel = daysCount === 1 ? '1 diária' : `${daysCount} diárias`;
  return `${formatUsd(dailyRate)} × ${daysLabel}`;
}

export function birthDateForAge(age: number): string {
  const today = new Date();
  const date = new Date(today.getFullYear() - age, today.getMonth(), today.getDate());
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function shiftIsoDateDays(isoDate: string, deltaDays: number): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day + deltaDays);
  const nextYear = date.getFullYear();
  const nextMonth = String(date.getMonth() + 1).padStart(2, '0');
  const nextDay = String(date.getDate()).padStart(2, '0');
  return `${nextYear}-${nextMonth}-${nextDay}`;
}

export function formatIsoDateToBr(isoDate: string): string {
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

export function buildCustomerData(overrides: Partial<CustomerFormData> = {}): CustomerFormData {
  return {
    name: faker.person.fullName(),
    email: faker.internet.email().toLowerCase(),
    passport: `BR${faker.string.alphanumeric(8).toUpperCase()}`,
    birthDate: formatIsoDateToBr(birthDateForAge(25)),
    ...overrides,
  };
}

export function buildTextWithLength(length: number, prefix = 'A'): string {
  if (length === 0) return '';
  if (length <= prefix.length) return prefix.slice(0, length);
  return `${prefix}${faker.string.alpha({ length: length - prefix.length })}`;
}

export function buildPassportWithLength(length: number): string {
  if (length === 0) return '';
  if (length <= 2) return faker.string.alphanumeric(length).toUpperCase();
  return `BR${faker.string.alphanumeric(length - 2).toUpperCase()}`;
}

export async function seedCatalog(rovers: Rover[], order: Order) {
  for (const rover of rovers) {
    await cleanAndInsertRover(rover);
  }
  await cleanAndInsertOrder(order);
}

export async function cleanupRovers(rovers: Rover[]) {
  for (const rover of rovers) {
    await cleanRover(rover.id);
  }
}
