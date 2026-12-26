export interface Rover {
  id: string;
  code: string;
  model: string;
  seats: number;
  rangeKm: number;
  maxSpeedKmh: number;
  pressurized: boolean;
  dailyRate: number;
  description: string;
  features: string[];
  imageUrl: string | null;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export type OrderStatus = 'confirmed' | 'cancelled';

export interface Order {
  id: string;
  reservationCode: string;
  roverId: string;
  customerName: string;
  customerEmail: string;
  customerPassport: string;
  customerBirthDate: string;
  daysCount: 1 | 2 | 3;
  dailyRate: number;
  totalAmount: number;
  status: OrderStatus;
  createdAt?: Date | string;
}
