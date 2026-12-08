export const BOOKING_LAUNCH_DATE = '2026-12-08';
export const BOOKING_TIME_ZONE = 'America/Sao_Paulo';

export type BookingWindow = {
  start: string;
  end: string;
};

export type CalendarDay = {
  date: string;
  day: number;
};

export type CalendarMonth = {
  key: string;
  label: string;
  shortLabel: string;
  days: Array<CalendarDay | null>;
};

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function parseISODate(value: string): Date {
  const match = ISO_DATE_PATTERN.exec(value);
  if (!match) throw new Error('Data inválida.');

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new Error('Data inválida.');
  }

  return date;
}

export function isValidISODate(value: string): boolean {
  try {
    parseISODate(value);
    return true;
  } catch {
    return false;
  }
}

export function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function getSaoPauloDate(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: BOOKING_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const year = parts.find((part) => part.type === 'year')?.value;
  const month = parts.find((part) => part.type === 'month')?.value;
  const day = parts.find((part) => part.type === 'day')?.value;

  if (!year || !month || !day) throw new Error('Não foi possível determinar a data atual.');
  return `${year}-${month}-${day}`;
}

export function addDays(value: string, amount: number): string {
  const date = parseISODate(value);
  date.setUTCDate(date.getUTCDate() + amount);
  return toISODate(date);
}

export function getBookingWindow(now = new Date()): BookingWindow {
  const today = getSaoPauloDate(now);
  const start = today > BOOKING_LAUNCH_DATE ? today : BOOKING_LAUNCH_DATE;
  const finalDate = parseISODate(start);
  finalDate.setUTCFullYear(finalDate.getUTCFullYear() + 1);
  finalDate.setUTCDate(finalDate.getUTCDate() - 1);
  return { start, end: toISODate(finalDate) };
}

export function isDateBookable(value: string, window: BookingWindow): boolean {
  return isValidISODate(value) && value >= window.start && value <= window.end;
}

export function listCalendarMonths(window: BookingWindow): CalendarMonth[] {
  const start = parseISODate(window.start);
  const end = parseISODate(window.end);
  const cursor = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), 1));
  const lastMonth = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), 1));
  const months: CalendarMonth[] = [];

  while (cursor <= lastMonth) {
    const year = cursor.getUTCFullYear();
    const monthIndex = cursor.getUTCMonth();
    const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
    const leadingDays = (cursor.getUTCDay() + 6) % 7;
    const days: Array<CalendarDay | null> = Array.from({ length: leadingDays }, () => null);

    for (let day = 1; day <= daysInMonth; day += 1) {
      days.push({ date: toISODate(new Date(Date.UTC(year, monthIndex, day))), day });
    }
    while (days.length % 7 !== 0) days.push(null);

    months.push({
      key: `${year}-${String(monthIndex + 1).padStart(2, '0')}`,
      label: capitalize(new Intl.DateTimeFormat('pt-BR', {
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(cursor)),
      shortLabel: new Intl.DateTimeFormat('pt-BR', {
        month: 'short',
        year: '2-digit',
        timeZone: 'UTC',
      }).format(cursor).replace('. de ', ' ').replace('.', ''),
      days,
    });
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }

  return months;
}

export function formatLongDate(value: string): string {
  const formatted = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parseISODate(value));
  return capitalize(formatted);
}
