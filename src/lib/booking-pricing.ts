export const RENTAL_PLANS = ['weekday-12h', '12h', '24h', 'sat-sun', 'weekend'] as const;
export type RentalPlan = (typeof RENTAL_PLANS)[number];
export const CLEANING_FEE = 300;

export const RENTAL_PLAN_INFO: Record<RentalPlan, { label: string; hours: string; price: number; maxGuests: number; note: string }> = {
  'weekday-12h': { label: 'Day Use Semana', hours: '12 horas', price: 700, maxGuests: 30, note: 'Segunda a quinta-feira' },
  '12h': { label: 'Day Use Fim de Semana', hours: '12 horas', price: 1600, maxGuests: 60, note: 'Sexta, sábado ou domingo · sujeito à disponibilidade' },
  '24h': { label: 'Diária Avulsa', hours: '24 horas', price: 1900, maxGuests: 60, note: 'Escolha um ou mais dias disponíveis' },
  'sat-sun': { label: 'Pacote Sábado e Domingo', hours: 'Sábado 08h a domingo 20h', price: 2800, maxGuests: 60, note: 'Toque no sábado para selecionar os dois dias' },
  weekend: { label: 'Pacote Fim de Semana Completo', hours: 'Sexta 20h a domingo 20h', price: 3300, maxGuests: 60, note: 'Mais escolhido · toque na sexta para selecionar os três dias' },
};

/** 0 = domingo ... 6 = sábado */
export function weekdayOf(date: string): number {
  return new Date(`${date}T12:00:00Z`).getUTCDay();
}

export function isWeekendDay(date: string): boolean {
  return [5, 6, 0].includes(weekdayOf(date));
}

function consecutiveDates(start: string, count: number): string[] {
  const base = new Date(`${start}T12:00:00Z`);
  return Array.from({ length: count }, (_, offset) => {
    const d = new Date(base);
    d.setUTCDate(d.getUTCDate() + offset);
    return d.toISOString().slice(0, 10);
  });
}

export function weekendDatesFromFriday(friday: string): string[] {
  return consecutiveDates(friday, 3);
}

export function isPlanStartDate(plan: RentalPlan, date: string): boolean {
  if (plan === 'weekday-12h') return !isWeekendDay(date);
  if (plan === '12h') return isWeekendDay(date);
  if (plan === 'sat-sun') return weekdayOf(date) === 6;
  if (plan === 'weekend') return weekdayOf(date) === 5;
  return true;
}

export function rentalDatesFromStart(plan: RentalPlan, date: string): string[] {
  return consecutiveDates(date, plan === 'weekend' ? 3 : plan === 'sat-sun' ? 2 : 1);
}

export function areRentalDatesValid(plan: RentalPlan, dates: string[]): boolean {
  const starts = dates.filter((date) => isPlanStartDate(plan, date));
  const expected = new Set(starts.flatMap((date) => rentalDatesFromStart(plan, date)));
  return starts.length > 0 && expected.size === dates.length && dates.every((date) => expected.has(date));
}

export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value).replace(/\u00a0/g, ' ');
}

/** A limpeza é cobrada uma única vez por pedido, inclusive em múltiplos dias/pacotes. */
export function estimatePrice(plan: RentalPlan, dates: string[]): { rental: number; cleaning: number; total: number } {
  const units = new Set(dates.filter((date) => isPlanStartDate(plan, date))).size;
  const rental = units * RENTAL_PLAN_INFO[plan].price;
  const cleaning = dates.length ? CLEANING_FEE : 0;
  return { rental, cleaning, total: rental + cleaning };
}
