import { describe, expect, it } from 'vitest';
import { estimatePrice, weekendDatesFromFriday } from '@/lib/booking-pricing';

describe('Valores de locação', () => {
  it('12 horas em sexta, sábado ou domingo custa R$ 1.500', () => {
    expect(estimatePrice('12h', ['2026-12-11'])).toEqual({ total: 1500, toArrange: 0 });
    expect(estimatePrice('12h', ['2026-12-13'])).toEqual({ total: 1500, toArrange: 0 });
  });
  it('24 horas em sábado custa R$ 2.000', () => {
    expect(estimatePrice('24h', ['2026-12-12'])).toEqual({ total: 2000, toArrange: 0 });
  });
  it('dia de semana fica a combinar', () => {
    expect(estimatePrice('24h', ['2026-12-09'])).toEqual({ total: 0, toArrange: 1 });
  });
  it('final de semana completo custa R$ 3.000 e vai de sexta a domingo', () => {
    expect(weekendDatesFromFriday('2026-12-11')).toEqual(['2026-12-11', '2026-12-12', '2026-12-13']);
    expect(estimatePrice('weekend', weekendDatesFromFriday('2026-12-11'))).toEqual({ total: 3000, toArrange: 0 });
  });
});
