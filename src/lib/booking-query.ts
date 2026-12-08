import { queryOptions } from '@tanstack/react-query';
import type { BookingWindow } from '@/lib/booking';
import { getBookingAvailability } from '@/lib/booking.functions';

export function bookingAvailabilityQueryOptions(window: BookingWindow) {
  return queryOptions({
    queryKey: ['booking-availability', window.start, window.end],
    queryFn: () => getBookingAvailability({ data: { from: window.start, to: window.end } }),
    staleTime: 30_000,
  });
}
