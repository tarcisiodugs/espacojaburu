import { z } from 'zod';
import { isValidISODate } from '@/lib/booking';
import { RENTAL_PLANS, RENTAL_PLAN_INFO, areRentalDatesValid } from '@/lib/booking-pricing';

export const OCCASIONS = [
  'Aniversário',
  'Confraternização',
  'Encontro com amigos e família',
  'Dia de lazer',
  'Outra ocasião',
] as const;

export const bookingRequestSchema = z.object({
  eventDates: z
    .array(z.string().refine(isValidISODate, 'Escolha uma data válida.'))
    .min(1, 'Escolha pelo menos uma data.')
    .max(31, 'Escolha no máximo 31 dias por pedido.')
    .transform((dates) => [...new Set(dates)].sort()),
  rentalPlan: z.enum(RENTAL_PLANS, 'Escolha o tipo de locação.'),
  customerName: z.string().trim().min(2, 'Informe seu nome.').max(100, 'Use no máximo 100 caracteres.'),
  phone: z
    .string()
    .transform((value) => value.replace(/\D/g, ''))
    .pipe(z.string().min(10, 'Informe um WhatsApp com DDD.').max(13, 'Confira o número informado.')),
  occasion: z.enum(OCCASIONS, 'Escolha o tipo de ocasião.'),
  guestCount: z.number().int().min(1, 'Informe pelo menos uma pessoa.').max(1000, 'Confira a quantidade informada.').optional(),
  notes: z.string().trim().max(1000, 'Use no máximo 1.000 caracteres.').optional(),
}).superRefine((value, ctx) => {
  if (!areRentalDatesValid(value.rentalPlan, value.eventDates)) {
    ctx.addIssue({ code: 'custom', path: ['eventDates'], message: 'Escolha as datas válidas e completas para o pacote selecionado.' });
  }
  if (value.guestCount !== undefined && value.guestCount > RENTAL_PLAN_INFO[value.rentalPlan].maxGuests) {
    ctx.addIssue({ code: 'custom', path: ['guestCount'], message: `Este pacote permite até ${RENTAL_PLAN_INFO[value.rentalPlan].maxGuests} pessoas.` });
  }
});

export type BookingRequestInput = z.infer<typeof bookingRequestSchema>;
