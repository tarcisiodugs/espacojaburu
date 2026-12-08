import { describe, expect, it } from 'vitest';
import {
  BOOKING_LAUNCH_DATE,
  getBookingWindow,
  isDateBookable,
  listCalendarMonths,
} from '@/lib/booking';

const launch = new Date('2026-12-08T15:00:00Z');

describe('Calendário de reservas do Espaço Jaburu', () => {
  it('abre a reserva exatamente em 08/12/2026', () => {
    expect(getBookingWindow(launch)).toEqual({ start: '2026-12-08', end: '2027-12-07' });
    expect(isDateBookable(BOOKING_LAUNCH_DATE, getBookingWindow(launch))).toBe(true);
  });

  it('não permite reservar 07/12/2026', () => {
    expect(isDateBookable('2026-12-07', getBookingWindow(launch))).toBe(false);
  });

  it('aceita 07/12/2027 e bloqueia 08/12/2027 na janela inicial', () => {
    const window = getBookingWindow(launch);
    expect(isDateBookable('2027-12-07', window)).toBe(true);
    expect(isDateBookable('2027-12-08', window)).toBe(false);
  });

  it('mantém doze meses móveis após a abertura', () => {
    expect(getBookingWindow(new Date('2027-01-10T15:00:00Z'))).toEqual({
      start: '2027-01-10',
      end: '2028-01-09',
    });
  });

  it('usa o dia de São Paulo para bloquear datas passadas', () => {
    expect(getBookingWindow(new Date('2027-01-10T02:30:00Z')).start).toBe('2027-01-09');
  });

  it('mostra todos os meses tocados pela janela anual', () => {
    const months = listCalendarMonths(getBookingWindow(launch));
    expect(months[0]?.key).toBe('2026-12');
    expect(months.at(-1)?.key).toBe('2027-12');
    expect(months).toHaveLength(13);
  });
});
