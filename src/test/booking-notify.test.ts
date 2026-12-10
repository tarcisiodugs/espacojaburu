import { describe, expect, it } from 'vitest';
import { buildBookingNotifyUrl } from '@/lib/contact';
import { bookingRequestSchema } from '@/lib/booking-schema';

describe('Notificação e múltiplos dias', () => {
  it('envia a notificação para +55 11 94725-5094 com todas as datas', () => {
    const url = buildBookingNotifyUrl({ dates: ['2027-01-10', '2027-01-11'], customerName: 'Ana', phone: '11999999999', occasion: 'Aniversário' });
    expect(url.startsWith('https://wa.me/5511947255094?text=')).toBe(true);
    expect(decodeURIComponent(url.split('text=')[1]!)).toContain('10/01/2027, 11/01/2027');
  });
  it('aceita vários dias em um pedido', () => {
    const r = bookingRequestSchema.safeParse({ rentalPlan: '24h', eventDates: ['2027-01-11', '2027-01-10'], customerName: 'Ana', phone: '11999999999', occasion: 'Aniversário' });
    expect(r.success && r.data.eventDates).toEqual(['2027-01-10', '2027-01-11']);
  });
});
