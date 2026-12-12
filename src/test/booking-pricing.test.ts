import { describe, expect, it } from 'vitest';
import { estimatePrice, rentalDatesFromStart, areRentalDatesValid, isPlanStartDate } from '@/lib/booking-pricing';
import { bookingRequestSchema } from '@/lib/booking-schema';

const request = { customerName: 'Ana', phone: '11999999999', occasion: 'Aniversário', guestCount: 30 };
describe('Nova tabela de locação', () => {
  it('Day Use Semana custa 700 mais 300 e vale de segunda a quinta', () => {
    expect(estimatePrice('weekday-12h', ['2026-12-14'])).toEqual({ rental: 700, cleaning: 300, total: 1000 });
    for (const date of ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17']) expect(isPlanStartDate('weekday-12h', date)).toBe(true);
    for (const date of ['2026-12-18', '2026-12-19', '2026-12-20']) expect(isPlanStartDate('weekday-12h', date)).toBe(false);
  });
  it('Day Use Fim de Semana custa 1600 mais 300 e vale de sexta a domingo', () => {
    for (const date of ['2026-12-18', '2026-12-19', '2026-12-20']) {
      expect(estimatePrice('12h', [date])).toEqual({ rental: 1600, cleaning: 300, total: 1900 });
      expect(isPlanStartDate('12h', date)).toBe(true);
    }
    expect(isPlanStartDate('12h', '2026-12-14')).toBe(false);
  });
  it('Diária Avulsa custa 1900 mais 300 em qualquer dia', () => {
    for (const date of ['2026-12-14', '2026-12-19']) expect(estimatePrice('24h', [date])).toEqual({ rental: 1900, cleaning: 300, total: 2200 });
  });
  it('Sábado e Domingo seleciona dois dias por 2800 mais 300', () => {
    const dates = rentalDatesFromStart('sat-sun', '2026-12-19');
    expect(dates).toEqual(['2026-12-19', '2026-12-20']);
    expect(areRentalDatesValid('sat-sun', dates)).toBe(true);
    expect(estimatePrice('sat-sun', dates)).toEqual({ rental: 2800, cleaning: 300, total: 3100 });
  });
  it('Fim de Semana Completo seleciona três dias por 3300 mais 300', () => {
    const dates = rentalDatesFromStart('weekend', '2026-12-18');
    expect(dates).toEqual(['2026-12-18', '2026-12-19', '2026-12-20']);
    expect(estimatePrice('weekend', dates)).toEqual({ rental: 3300, cleaning: 300, total: 3600 });
  });
  it('cobra limpeza apenas uma vez em múltiplos dias e pacotes', () => {
    expect(estimatePrice('24h', ['2026-12-14', '2026-12-15'])).toEqual({ rental: 3800, cleaning: 300, total: 4100 });
    expect(estimatePrice('weekend', [...rentalDatesFromStart('weekend', '2026-12-18'), ...rentalDatesFromStart('weekend', '2026-12-25')])).toEqual({ rental: 6600, cleaning: 300, total: 6900 });
    expect(estimatePrice('24h', [])).toEqual({ rental: 0, cleaning: 0, total: 0 });
  });
  it('não aceita datas incompatíveis ou pacotes incompletos no pedido', () => {
    for (const [rentalPlan, eventDates] of [ ['weekday-12h', ['2026-12-18']], ['12h', ['2026-12-14']], ['weekend', ['2026-12-18', '2026-12-19', '2026-12-21']], ['sat-sun', ['2026-12-19']] ]) {
      expect(bookingRequestSchema.safeParse({ ...request, rentalPlan, eventDates }).success).toBe(false);
    }
  });
  it('limita Day Use Semana a 30 e os demais pacotes a 60 pessoas', () => {
    expect(bookingRequestSchema.safeParse({ ...request, rentalPlan: 'weekday-12h', eventDates: ['2026-12-14'], guestCount: 30 }).success).toBe(true);
    expect(bookingRequestSchema.safeParse({ ...request, rentalPlan: 'weekday-12h', eventDates: ['2026-12-14'], guestCount: 31 }).success).toBe(false);
    for (const rentalPlan of ['12h', '24h', 'sat-sun', 'weekend'] as const) {
      const eventDates = rentalDatesFromStart(rentalPlan, rentalPlan === 'weekend' ? '2026-12-18' : '2026-12-19');
      expect(bookingRequestSchema.safeParse({ ...request, rentalPlan, eventDates, guestCount: 60 }).success).toBe(true);
      expect(bookingRequestSchema.safeParse({ ...request, rentalPlan, eventDates, guestCount: 61 }).success).toBe(false);
    }
  });
});
