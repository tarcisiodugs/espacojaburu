import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import type { Database } from '@/integrations/supabase/types';
import { getBookingWindow, isDateBookable, isValidISODate } from '@/lib/booking';
import { bookingRequestSchema } from '@/lib/booking-schema';

const availabilityInputSchema = z.object({
  from: z.string().refine(isValidISODate),
  to: z.string().refine(isValidISODate),
});

export const getBookingAvailability = createServerFn({ method: 'GET' })
  .inputValidator(availabilityInputSchema)
  .handler(async ({ data }) => {
    const supabaseUrl = process.env['SUPABASE_URL'] || import.meta.env['VITE_SUPABASE_URL'];
    const key = process.env['SUPABASE_PUBLISHABLE_KEY'] || import.meta.env['VITE_SUPABASE_PUBLISHABLE_KEY'];
    if (!supabaseUrl || !key) return { dates: [], unavailable: true };

    try {
      const supabasePublic = createClient<Database>(supabaseUrl, key, {
        auth: { persistSession: false, autoRefreshToken: false },
        global: {
          fetch: (input, init) => {
            const headers = new Headers(init?.headers);
            if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) {
              headers.delete('Authorization');
            }
            headers.set('apikey', key);
            return fetch(input, { ...init, headers });
          },
        },
      });

      const { data: dates, error } = await supabasePublic.rpc('booking_availability', {
        _start_date: data.from,
        _end_date: data.to,
      });

      if (error) return { dates: [], unavailable: true };
      return { dates: dates ?? [], unavailable: false };
    } catch {
      return { dates: [], unavailable: true };
    }
  });

export const submitBookingRequest = createServerFn({ method: 'POST' })
  .inputValidator(bookingRequestSchema)
  .handler(async ({ data }) => {
    const window = getBookingWindow();
    if (data.eventDates.some((date) => !isDateBookable(date, window))) {
      return { ok: false as const, reason: 'invalid-date' as const };
    }

    const supabaseUrl = process.env['SUPABASE_URL'] || import.meta.env['VITE_SUPABASE_URL'];
    const key = process.env['SUPABASE_PUBLISHABLE_KEY'] || import.meta.env['VITE_SUPABASE_PUBLISHABLE_KEY'];
    if (!supabaseUrl || !key) return { ok: false as const, reason: 'request-failed' as const };

    const supabasePublic = createClient<Database>(supabaseUrl, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => {
          const headers = new Headers(init?.headers);
          if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) {
            headers.delete('Authorization');
          }
          headers.set('apikey', key);
          return fetch(input, { ...init, headers });
        },
      },
    });

    const { error } = await supabasePublic.from('booking_requests').insert(data.eventDates.map((eventDate) => ({
      event_date: eventDate,
      customer_name: data.customerName,
      phone: data.phone,
      occasion: data.occasion,
      rental_plan: data.rentalPlan,
      guest_count: data.guestCount ?? null,
      notes: data.notes || null,
      status: 'pending' as const,
    })));

    if (error?.code === '23505') {
      return { ok: false as const, reason: 'date-unavailable' as const };
    }
    if (error) return { ok: false as const, reason: 'request-failed' as const };

    return { ok: true as const, eventDates: data.eventDates };
  });
