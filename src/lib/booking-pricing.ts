export const RENTAL_PLANS = ['12h', '24h', 'weekend'] as const;
export type RentalPlan = (typeof RENTAL_PLANS)[number];

export const RENTAL_PLAN_INFO: Record<RentalPlan, { label: string; hours: string; price: number }> = {
  '12h': { label: '12 horas', hours: '09:00 às 21:00', price: 1500 },
  '24h': { label: '24 horas', hours: '09:00 às 09:00', price: 2000 },
  weekend: { label: 'Final de semana completo', hours: 'Sexta 21:00 a domingo 21:00', price: 3000 },
};

/** 0 = domingo ... 6 = sábado */
export function weekdayOf(date: string): number {
  return new Date(`${date}T12:00:00Z`).getUTCDay();
}

export function isWeekendDay(date: string): boolean {
  const d = weekdayOf(date);
  return d === 5 || d === 6 || d === 0;
}

export function weekendDatesFromFriday(friday: string): string[] {
  const base = new Date(`${friday}T12:00:00Z`);
  return [0, 1, 2].map((offset) => {
    const d = new Date(base);
    d.setUTCDate(d.getUTCDate() + offset);
    return d.toISOString().slice(0, 10);
  });
}

export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value).replace(/\u00a0/g, ' ');
}

/** Valores de tabela valem para sexta, sábado e domingo; dias de semana ficam a combinar. */
export function estimatePrice(plan: RentalPlan, dates: string[]): { total: number; toArrange: number } {
  if (plan === 'weekend') {
    const fridays = dates.filter((d) => weekdayOf(d) === 5).length;
    return { total: fridays * RENTAL_PLAN_INFO.weekend.price, toArrange: 0 };
  }
  const priced = dates.filter(isWeekendDay).length;
  return { total: priced * RENTAL_PLAN_INFO[plan].price, toArrange: dates.length - priced };
}
