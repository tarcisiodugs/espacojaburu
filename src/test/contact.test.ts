import { describe, expect, it } from 'vitest';
import { WHATSAPP_URL, MAPS_URL, INSTAGRAM_URL } from '@/lib/contact';
describe('Contatos do Espaço Jaburu', () => {
  it('abre o número informado pelo estabelecimento', () => {
    const url = new URL(WHATSAPP_URL);
    expect(url.hostname).toBe('wa.me');
    expect(url.pathname).toBe('/5511947255094');
  });
  it('envia a mensagem exata solicitada para reservas', () => {
    expect(new URL(WHATSAPP_URL).searchParams.get('text')).toBe('Olá! Conheci o Espaço Jaburu pelo site e gostaria de saber mais informações sobre disponibilidade e reservas.');
  });
  it('preserva o perfil de localização informado', () => {
    expect(MAPS_URL).toBe('https://www.google.com/maps/place/Espa%C3%A7o+Jaburu+-+espa%C3%A7o+para+festa+zona+sul/@-23.8412986,-46.7289435,17z/');
  });
  it('aponta o ícone do Instagram para o perfil do espaço', () => {
    expect(INSTAGRAM_URL).toBe('https://www.instagram.com/espaco_jaburu/');
  });
});
