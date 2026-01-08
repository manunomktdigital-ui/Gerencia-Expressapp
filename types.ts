
export enum RoomStatus {
  AVAILABLE = 'Disponível',
  OCCUPIED = 'Ocupado',
  CLEANING = 'Em limpeza'
}

export enum PaymentMethod {
  CASH = 'Dinheiro',
  CARD = 'Cartão'
}

export type StayType = '2H' | '3H' | 'PERNOITE';

export const StayPrices: Record<StayType, { label: string, price: number }> = {
  '2H': { label: '2 Horas', price: 80.00 },
  '3H': { label: '3 Horas', price: 110.00 },
  'PERNOITE': { label: 'Pernoite', price: 190.00 }
};

export interface Product {
  id: string;
  name: string;
  price: number;
}

export interface ConsumptionItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

export interface RoomSession {
  id: string;
  roomId: number;
  stayType: StayType;
  basePrice: number;
  checkIn: Date;
  checkOut?: Date;
  consumptions: ConsumptionItem[];
  paymentMethod?: PaymentMethod;
  totalValue?: number;
  notes?: string;
  discount?: number;
}

export interface Room {
  id: number;
  status: RoomStatus;
  currentSessionId?: string;
}

export interface DailyCashier {
  id: string;
  date: string;
  sessions: RoomSession[];
  totalCash: number;
  totalCard: number;
  closedAt?: Date;
}
