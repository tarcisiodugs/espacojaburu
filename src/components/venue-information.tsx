import { Check, CreditCard, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CLEANING_FEE, RENTAL_PLANS, RENTAL_PLAN_INFO, formatBRL } from '@/lib/booking-pricing';

const packageDetails = {
  'weekday-12h': 'Válido de segunda a quinta-feira.',
  '12h': 'Válido para sexta, sábado ou domingo (sujeito à disponibilidade).',
  '24h': '',
  'sat-sun': 'Entrada no sábado às 08h e saída no domingo às 20h.',
  weekend: 'Entrada na sexta-feira às 20h e saída no domingo às 20h.',
};

const includedItems = [
  'Piscina aquecida e grande área aberta para tomar sol',
  'Paredão de som e Karaokê liberados para animar a festa',
  'Mini quadra de futebol coberta para as crianças',
  'Grande área coberta para eventos',
  'Cozinha equipada com churrasqueira, freezer e geladeira',
  'Acomodação: Quarto com 25 camas',
  'Estacionamento interno para até 15 carros',
];

export function VenueInformation() {
  return <section id="informacoes" className="section information-section" aria-labelledby="information-title">
    <div className="container">
      <div className="center-heading reveal">
        <div className="eyebrow section-label">Informações</div>
        <h2 id="information-title">Espaço Jaburu — <span>Festas, Eventos e Confraternizações</span></h2>
        <p className="body-copy">O lugar perfeito para o seu evento com piscina aquecida e estrutura completa!</p>
        <p className="information-holidays">(Consulte condições especiais para feriados e datas comemorativas)</p>
      </div>
      <div className="information-grid">
        <div className="information-pricing reveal">
          <h3>Tabela de Valores</h3>
          <p className="information-cleaning">Taxa única de limpeza de <strong>{formatBRL(CLEANING_FEE)}</strong> cobrada à parte, independentemente do pacote escolhido.</p>
          <ul className="information-packages">
            {RENTAL_PLANS.map(plan => {
              const info = RENTAL_PLAN_INFO[plan];
              return <li key={plan}>
                {plan === 'weekend' && <span className="information-popular">Mais escolhido</span>}
                <h4>{info.label}</h4>
                <p className="information-capacity">{plan === 'weekday-12h' || plan === '12h' || plan === '24h' ? `${info.hours} — ` : ''}até {info.maxGuests} pessoas</p>
                <p className="information-value"><strong>{formatBRL(info.price)}</strong> + {formatBRL(CLEANING_FEE)} <span>(taxa de limpeza)</span></p>
                {packageDetails[plan] && <p className="information-detail">{packageDetails[plan]}</p>}
              </li>;
            })}
          </ul>
        </div>
        <div className="information-extras reveal">
          <div>
            <h3>Estrutura e Itens Inclusos</h3>
            <ul className="information-included">{includedItems.map(item => <li key={item}><Check size={18} aria-hidden="true"/><span>{item}</span></li>)}</ul>
          </div>
          <div className="information-payment">
            <CreditCard size={26} aria-hidden="true"/>
            <h3>Formas de Pagamento Facilitadas</h3>
            <ul>
              <li><strong>À vista / PIX:</strong> 50% de sinal na reserva e 50% até a entrada no evento.</li>
              <li><strong>Cartão de Crédito:</strong> Parcelamos o valor total em até 3x sem juros!</li>
            </ul>
          </div>
          <Button asChild className="action-button"><a href="#agendamento">Escolher pacote e data<ArrowRight/></a></Button>
        </div>
      </div>
    </div>
  </section>;
}