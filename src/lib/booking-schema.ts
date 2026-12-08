import { z } from 'zod';
import { isValidISODate } from '@/lib/booking';

export const OCCASIONS = [
  'Aniversário',
  'Confraternização',
  'Encontro com amigos e família',
  'Dia de lazer',
  'Outra ocasião',
] as const;

export const bookingRequestSchema = z.object({
  eventDate: z.string().refine(isValidISODate, 'Escolha uma data válida.'),
  customerName: z.string().trim().min(2, 'Informe seu nome.').max(100, 'Use no máximo 100 caracteres.'),
  phone: z
    .string()
    .transform((value) => value.replace(/\D/g, ''))
    .pipe(z.string().min(10, 'Informe um WhatsApp com DDD.').max(13, 'Confira o número informado.')),
  occasion: z.enum(OCCASIONS, 'Escolha o tipo de ocasião.'),
  guestCount: z.number().int().min(1, 'Informe pelo menos uma pessoa.').max(1000, 'Confira a quantidade informada.').optional(),
  notes: z.string().trim().max(1000, 'Use no máximo 1.000 caracteres.').optional(),
});

export type BookingRequestInput = z.infer<typeof bookingRequestSchema>;
