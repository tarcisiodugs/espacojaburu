import { useMemo, useState, type FormEvent } from 'react';
import { useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  LockKeyhole,
  RefreshCw,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { WhatsAppIcon } from '@/components/whatsapp-icon';
import { buildBookingNotifyUrl } from '@/lib/contact';
import {
  formatLongDate,
  isDateBookable,
  listCalendarMonths,
  type BookingWindow,
} from '@/lib/booking';
import { bookingAvailabilityQueryOptions } from '@/lib/booking-query';
import { OCCASIONS, bookingRequestSchema } from '@/lib/booking-schema';
import { submitBookingRequest } from '@/lib/booking.functions';
import {
  RENTAL_PLANS,
  RENTAL_PLAN_INFO,
  estimatePrice,
  formatBRL,
  weekdayOf,
  weekendDatesFromFriday,
  type RentalPlan,
} from '@/lib/booking-pricing';

const WEEKDAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

export function BookingCalendar({ bookingWindow }: { bookingWindow: BookingWindow }) {
  const queryClient = useQueryClient();
  const { data: availability } = useSuspenseQuery(bookingAvailabilityQueryOptions(bookingWindow));
  const months = useMemo(() => listCalendarMonths(bookingWindow), [bookingWindow]);
  const [monthKey, setMonthKey] = useState(months[0]?.key ?? '');
  const [selectedDates, setSelectedDates] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState<{ dates: string[]; notifyUrl: string } | null>(null);
  const [pending, setPending] = useState(false);
  const [formError, setFormError] = useState('');
  const [plan, setPlan] = useState<RentalPlan>('24h');

  const occupiedDates = new Set(availability.dates.map((item) => item.event_date));
  const monthIndex = Math.max(0, months.findIndex((month) => month.key === monthKey));
  const activeMonth = months[monthIndex];
  if (!activeMonth) return null;

  const selectDate = (date: string) => {
    if (plan === 'weekend') {
      const group = weekendDatesFromFriday(date);
      setSelectedDates((current) =>
        current.includes(date)
          ? current.filter((d) => !group.includes(d))
          : [...current, ...group].sort(),
      );
    } else {
      setSelectedDates((current) =>
        current.includes(date) ? current.filter((d) => d !== date) : [...current, date].sort(),
      );
    }
    setSubmitted(null);
    setFormError('');
  };

  const changePlan = (next: RentalPlan) => {
    setPlan(next);
    setSelectedDates([]);
    setFormError('');
  };

  const estimate = estimatePrice(plan, selectedDates);
  const priceLabel = selectedDates.length === 0
    ? ''
    : estimate.toArrange > 0
      ? `${estimate.total ? `${formatBRL(estimate.total)} + ` : ''}${estimate.toArrange} dia(s) de semana a combinar`
      : formatBRL(estimate.total);

  const refreshAvailability = () => queryClient.invalidateQueries({ queryKey: ['booking-availability'] });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (selectedDates.length === 0 || pending) return;

    const form = event.currentTarget;
    const values = new FormData(form);
    const rawGuestCount = String(values.get('guestCount') ?? '').trim();
    const parsed = bookingRequestSchema.safeParse({
      eventDates: selectedDates,
      rentalPlan: plan,
      customerName: values.get('customerName'),
      phone: values.get('phone'),
      occasion: values.get('occasion'),
      guestCount: rawGuestCount ? Number(rawGuestCount) : undefined,
      notes: values.get('notes'),
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? 'Confira os campos preenchidos.');
      return;
    }

    setPending(true);
    setFormError('');
    try {
      const result = await submitBookingRequest({ data: parsed.data });
      if (!result.ok) {
        if (result.reason === 'date-unavailable') {
          setFormError('Uma das datas acabou de receber outro pedido. Escolha novamente os dias disponíveis.');
          setSelectedDates([]);
          await refreshAvailability();
        } else if (result.reason === 'invalid-date') {
          setFormError('Alguma data está fora do período disponível para reservas.');
        } else {
          setFormError('Não foi possível enviar agora. Tente novamente ou fale com a equipe pelo WhatsApp.');
        }
        return;
      }

      queryClient.setQueryData<typeof availability>(
        ['booking-availability', bookingWindow.start, bookingWindow.end],
        (current) => current ? {
          ...current,
          dates: [
            ...current.dates.filter((item) => !result.eventDates.includes(item.event_date)),
            ...result.eventDates.map((event_date) => ({ event_date, status: 'pending' })),
          ],
          unavailable: false,
        } : current,
      );
      setSelectedDates([]);
      setSubmitted({ dates: result.eventDates, notifyUrl: buildBookingNotifyUrl({ ...parsed.data, dates: result.eventDates, planLabel: `${RENTAL_PLAN_INFO[plan].label} (${RENTAL_PLAN_INFO[plan].hours})`, priceLabel }) });
      form.reset();
      await refreshAvailability();
    } catch {
      setFormError('Não foi possível enviar agora. Confira sua conexão e tente novamente.');
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="booking-shell">
      <div className="booking-calendar-panel">
        <div className="booking-window-label">
          <CalendarDays size={17} />
          <span>Reservas de {bookingWindow.start.split('-').reverse().join('/')} a {bookingWindow.end.split('-').reverse().join('/')}</span>
        </div>
        <div className="month-tabs" aria-label="Escolher mês">
          {months.map((month) => (
            <button
              type="button"
              key={month.key}
              className={month.key === activeMonth.key ? 'month-tab is-active' : 'month-tab'}
              aria-pressed={month.key === activeMonth.key}
              onClick={() => setMonthKey(month.key)}
            >
              {month.shortLabel}
            </button>
          ))}
        </div>
        <div className="calendar-heading">
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Mês anterior"
            disabled={monthIndex === 0}
            onClick={() => setMonthKey(months[monthIndex - 1]?.key ?? activeMonth.key)}
          >
            <ChevronLeft />
          </Button>
          <h3>{activeMonth.label}</h3>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Próximo mês"
            disabled={monthIndex === months.length - 1}
            onClick={() => setMonthKey(months[monthIndex + 1]?.key ?? activeMonth.key)}
          >
            <ChevronRight />
          </Button>
        </div>
        <div className="calendar-weekdays" aria-hidden="true">
          {WEEKDAYS.map((weekday) => <span key={weekday}>{weekday}</span>)}
        </div>
        <div className="calendar-days" role="group" aria-label={`Datas de ${activeMonth.label}`}>
          {activeMonth.days.map((day, index) => {
            if (!day) return <span className="calendar-day-empty" key={`empty-${index}`} />;
            const bookable = isDateBookable(day.date, bookingWindow);
            const occupied = occupiedDates.has(day.date);
            const weekendBlocked = plan === 'weekend' && (
              weekdayOf(day.date) !== 5 ||
              weekendDatesFromFriday(day.date).some((d) => !isDateBookable(d, bookingWindow) || occupiedDates.has(d))
            );
            const disabled = !bookable || occupied || availability.unavailable || (weekendBlocked && !selectedDates.includes(day.date));
            const selected = selectedDates.includes(day.date);
            const status = !bookable ? 'fora do período' : occupied ? 'indisponível' : 'disponível';
            return (
              <button
                type="button"
                key={day.date}
                data-date={day.date}
                className={`calendar-day${selected ? ' is-selected' : ''}${occupied ? ' is-occupied' : ''}`}
                disabled={disabled}
                aria-pressed={selected}
                aria-label={`${formatLongDate(day.date)}, ${status}`}
                title={`${day.day} · ${status}`}
                onClick={() => selectDate(day.date)}
              >
                <span>{day.day}</span>
                {bookable && !availability.unavailable && <i aria-hidden="true" />}
              </button>
            );
          })}
        </div>
        <div className="calendar-legend">
          <span><i className="legend-dot available" />Disponível</span>
          <span><i className="legend-dot selected" />Selecionado</span>
          <span><i className="legend-dot occupied" />Indisponível</span>
        </div>
        {availability.unavailable && (
          <div className="availability-error" role="alert">
            <span>Não foi possível carregar a disponibilidade.</span>
            <Button type="button" variant="outline" size="sm" onClick={refreshAvailability}>
              <RefreshCw />Tentar novamente
            </Button>
          </div>
        )}
        <p className="booking-calendar-note">Datas com pedido em análise ou reserva confirmada ficam indisponíveis.</p>
      </div>

      <div className="booking-form-panel">
        {submitted ? (
          <div className="booking-success" role="status">
            <span className="success-icon"><CalendarCheck /></span>
            <div className="eyebrow section-label">Pedido enviado</div>
            <h3>{submitted.dates.length > 1 ? 'Suas datas estão em análise!' : 'Sua data está em análise!'}</h3>
            <p>Recebemos seu pedido para <strong>{submitted.dates.map(formatLongDate).join('; ')}</strong>.</p>
            <p>Para concluir, envie a notificação do pedido para a equipe pelo WhatsApp. A equipe confirmará a reserva pelo número informado.</p>
            <Button asChild className="action-button">
              <a href={submitted.notifyUrl} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon />Enviar notificação pelo WhatsApp<ArrowRight />
              </a>
            </Button>
            <button type="button" className="text-link booking-new-request" onClick={() => { setSubmitted(null); setSelectedDates([]); }}>
              Consultar outras datas
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="booking-form">
            <div className="booking-form-heading">
              <span className="booking-form-icon"><CalendarCheck /></span>
              <div>
                <h3>Solicitar reserva</h3>
                <p>Escolha o tipo de locação e toque nos dias no calendário.</p>
              </div>
            </div>
            <fieldset className="rental-plans">
              <legend>Tipo de locação</legend>
              {RENTAL_PLANS.map((option) => {
                const info = RENTAL_PLAN_INFO[option];
                return (
                  <label key={option} className={plan === option ? 'rental-plan is-active' : 'rental-plan'}>
                    <input type="radio" name="rentalPlan" value={option} checked={plan === option} onChange={() => changePlan(option)} />
                    <span className="rental-plan-name">{info.label}</span>
                    <span className="rental-plan-hours">{info.hours}</span>
                    <strong>{formatBRL(info.price)}</strong>
                  </label>
                );
              })}
              <p className="rental-plans-note">
                {plan === 'weekend'
                  ? 'Toque numa sexta-feira: sexta, sábado e domingo são reservados juntos.'
                  : 'Valores para sexta, sábado e domingo. Dias de semana: valor a combinar.'}
              </p>
            </fieldset>
            <div className={selectedDates.length ? 'selected-date is-filled' : 'selected-date'}>
              <span>{selectedDates.length > 1 ? `${selectedDates.length} dias escolhidos` : 'Data escolhida'}</span>
              <strong>{selectedDates.length ? selectedDates.map(formatLongDate).join('; ') : 'Selecione um ou mais dias no calendário'}</strong>
              {priceLabel && <em className="selected-price">Valor estimado: {priceLabel}</em>}
            </div>
            <div className="booking-fields">
              <label>
                <span>Seu nome *</span>
                <input name="customerName" type="text" autoComplete="name" maxLength={100} placeholder="Como podemos chamar você?" required />
              </label>
              <label>
                <span>WhatsApp com DDD *</span>
                <input name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={16} placeholder="(11) 99999-9999" required />
              </label>
              <label>
                <span>Ocasião *</span>
                <select name="occasion" defaultValue="" required>
                  <option value="" disabled>Selecione uma ocasião</option>
                  {OCCASIONS.map((occasion) => <option key={occasion} value={occasion}>{occasion}</option>)}
                </select>
              </label>
              <label>
                <span>Quantidade aproximada de pessoas</span>
                <span className="input-with-icon">
                  <Users size={17} />
                  <input name="guestCount" type="number" inputMode="numeric" min={1} max={1000} placeholder="Ex.: 50" />
                </span>
              </label>
              <label className="booking-notes">
                <span>Algo que devemos saber?</span>
                <textarea name="notes" rows={3} maxLength={1000} placeholder="Conte um pouco sobre o que você está planejando (opcional)." />
              </label>
            </div>
            {formError && <p className="booking-form-error" role="alert">{formError}</p>}
            <Button type="submit" className="action-button booking-submit" disabled={selectedDates.length === 0 || pending || availability.unavailable}>
              {pending ? <LoaderCircle className="spin" /> : <CalendarCheck />}
              {pending ? 'Enviando pedido...' : selectedDates.length > 1 ? `Solicitar ${selectedDates.length} dias` : selectedDates.length ? 'Solicitar esta data' : 'Escolha uma data no calendário'}
              {!pending && <ArrowRight />}
            </Button>
            <p className="booking-privacy"><LockKeyhole size={13} />Seus dados serão usados apenas para tratar desta reserva.</p>
            <p className="booking-disclaimer"><Check size={14} />O envio não é uma confirmação automática. A equipe confirmará os detalhes pelo WhatsApp.</p>
          </form>
        )}
      </div>
    </div>
  );
}
