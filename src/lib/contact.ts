export const WHATSAPP_NUMBER = '5511947255094';
export const WHATSAPP_MESSAGE = 'Olá! Conheci o Espaço Jaburu pelo site e gostaria de saber mais informações sobre disponibilidade e reservas.';
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
export const MAPS_URL = 'https://www.google.com/maps/place/Espa%C3%A7o+Jaburu+-+espa%C3%A7o+para+festa+zona+sul/@-23.8412986,-46.7289435,17z/';
export const INSTAGRAM_URL = 'https://www.instagram.com/espaco_jaburu/';

export function buildBookingNotifyUrl(details: {
  dates: string[];
  customerName: string;
  phone: string;
  occasion: string;
  planLabel?: string | undefined;
  priceLabel?: string | undefined;
  guestCount?: number | undefined;
  notes?: string | undefined;
}): string {
  const lines = [
    'Olá! Acabei de solicitar uma reserva no site do Espaço Jaburu.',
    `Nome: ${details.customerName}`,
    `WhatsApp: ${details.phone}`,
    `Ocasião: ${details.occasion}`,
    `${details.dates.length > 1 ? 'Datas' : 'Data'}: ${details.dates.map((d) => d.split('-').reverse().join('/')).join(', ')}`,
  ];
  if (details.planLabel) lines.push(`Locação: ${details.planLabel}`);
  if (details.priceLabel) lines.push(`Valor estimado: ${details.priceLabel}`);
  if (details.guestCount) lines.push(`Pessoas: ${details.guestCount}`);
  if (details.notes) lines.push(`Observações: ${details.notes}`);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}
