import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowRight, ArrowUpRight, CalendarDays, ChevronLeft, ChevronRight, Check, Heart, MapPin, Menu, MoveUpRight, PartyPopper, Sun, Users, Waves, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BookingCalendar } from '@/components/booking-calendar';
import { HeroSlideshow } from '@/components/hero-slideshow';
import { VenueInformation } from '@/components/venue-information';
import { WhatsAppIcon } from '@/components/whatsapp-icon';
import { InstagramIcon } from '@/components/instagram-icon';
import { WHATSAPP_URL, MAPS_URL, INSTAGRAM_URL } from '@/lib/contact';
import { getBookingWindow } from '@/lib/booking';
import { bookingAvailabilityQueryOptions } from '@/lib/booking-query';
import pool from '@/assets/jaburu-piscina.webp';
import gourmet from '@/assets/jaburu-area-gourmet.webp';
import grill from '@/assets/jaburu-churrasqueira.webp';
import mosaic from '@/assets/jaburu-mosaico.webp';
import bedroom from '@/assets/jaburu-quarto.webp';
import sound from '@/assets/jaburu-som.webp';
import court from '@/assets/jaburu-quadra-coberta.webp';

const PHOTO_CREDIT = 'Fotos publicadas pelo Espaço Jaburu no Google Maps';

export const Route = createFileRoute('/')({
  loader: async ({ context }) => {
    const bookingWindow = getBookingWindow();
    await context.queryClient.ensureQueryData(bookingAvailabilityQueryOptions(bookingWindow));
    return { bookingWindow };
  },
  head: () => ({ meta: [
    { title: 'Espaço Jaburu | Seu próximo momento inesquecível' },
    { name: 'description', content: 'Festas, confraternizações e dias de lazer no Espaço Jaburu, em Parelheiros, Zona Sul de São Paulo. Consulte disponibilidade pelo WhatsApp.' },
    { property: 'og:title', content: 'Espaço Jaburu | Festas e lazer na Zona Sul' },
    { property: 'og:description', content: 'Reúna pessoas especiais e transforme sua próxima ocasião em um dia incrível. Conheça o Espaço Jaburu e consulte sua data.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: Index,
});

const navigation = [ ['O espaço', 'espaco'], ['Galeria', 'galeria'], ['Seus momentos', 'momentos'], ['Informações', 'informacoes'], ['Agendar', 'agendamento'], ['Localização', 'localizacao'] ] as const;
const photos = [
  { url: pool, alt: 'Piscina do Espaço Jaburu', label: 'Piscina' },
  { url: gourmet, alt: 'Área gourmet com bancada e churrasqueira', label: 'Área gourmet' },
  { url: mosaic, alt: 'Vista da piscina, sinuca e área de convivência', label: 'Piscina e convivência' },
  { url: grill, alt: 'Bancada com banquetas e churrasqueira', label: 'Churrasqueira' },
  { url: court, alt: 'Área coberta ampla', label: 'Área coberta' },
  { url: sound, alt: 'Equipamento de som', label: 'Som' },
  { url: bedroom, alt: 'Quarto com camas', label: 'Quarto' },
];
const moments = [
  { title: 'Festas e aniversários', description: 'Mais um ano, muitas histórias e um dia para ficar na memória.', image: gourmet },
  { title: 'Confraternizações', description: 'Celebre as conquistas e compartilhe bons momentos com sua turma.', image: grill },
  { title: 'Amigos e família', description: 'Reúna quem você ama. O melhor do dia é estar junto.', image: mosaic },
  { title: 'Lazer e diversão', description: 'Deixe a rotina de lado e aproveite um dia com clima de férias.', image: pool },
];

function Brand() {
  return <a href="#inicio" className="brand" aria-label="Espaço Jaburu — início"><span className="brand-symbol"><Sun className="brand-sun" strokeWidth={1.6}/><Waves className="brand-waves" strokeWidth={1.8}/></span><div><div className="brand-name">espaço <span>jaburu</span></div><div className="brand-caption">Bons momentos começam aqui</div></div></a>;
}
function ContactButton({ children, variant = 'default' }: { children: React.ReactNode; variant?: 'default' | 'secondary' | 'heroOutline' }) {
  return <Button asChild variant={variant} className="action-button"><a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"><WhatsAppIcon/>{children}<ArrowUpRight/></a></Button>;
}
function Index() {
  const { bookingWindow } = Route.useLoaderData();
  const [menuOpen, setMenuOpen] = useState(false);
  const [photoIndex, setPhotoIndex] = useState<number | null>(null);
  const activePhoto = photoIndex === null ? undefined : photos[photoIndex];
  const changePhoto = (direction: number) => setPhotoIndex(current => current === null ? 0 : (current + direction + photos.length) % photos.length);
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } });
    }, { threshold: .1 });
    document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (photoIndex === null) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') setPhotoIndex(current => current === null ? 0 : (current + 1) % photos.length);
      if (event.key === 'ArrowLeft') setPhotoIndex(current => current === null ? 0 : (current - 1 + photos.length) % photos.length);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [photoIndex]);

  return <>
    <header className="site-header"><div className="container header-inner"><Brand/><nav aria-label="Navegação principal" className="desktop-nav">{navigation.map(([label, id]) => <a key={id} href={`#${id}`}>{label}</a>)}</nav><div className="header-cta"><Button asChild className="action-button"><a href="#agendamento">Agendar uma data<CalendarDays/></a></Button></div><Button variant="ghost" size="icon" className="mobile-toggle" aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</Button>{menuOpen && <nav id="mobile-navigation" className="mobile-nav" aria-label="Navegação móvel">{navigation.map(([label,id]) => <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)}>{label}</a>)}<ContactButton>Consultar disponibilidade</ContactButton></nav>}</div></header>
    <main>
      <section id="inicio" className="hero">
        <HeroSlideshow photos={[photos[0], photos[1], photos[3], photos[4]].filter((photo): photo is typeof photos[number] => photo !== undefined)}/>
        <div className="container hero-content"><div className="eyebrow"><Sun size={16}/> Um convite para viver bons momentos</div><h1>Seu próximo momento<br className="hidden md:block"/> inesquecível<br className="hidden md:block"/> começa aqui!</h1><p className="hero-description">Um espaço pensado para reunir pessoas especiais, aproveitar o sol e transformar qualquer ocasião em um dia incrível.</p><div className="hero-actions"><Button asChild variant="secondary" className="action-button"><a href="#espaco">Conheça nosso espaço<ArrowRight/></a></Button><Button asChild variant="heroOutline" className="action-button"><a href="#agendamento">Consultar disponibilidade<CalendarDays/></a></Button></div></div>
        <div className="container hero-meta"><span className="hero-location"><MapPin size={14}/> Zona Sul de São Paulo</span><a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="photo-note">Fotos: Espaço Jaburu · Google Maps</a></div>
      </section>
      <div className="sun-strip"><div className="container strip-inner"><span className="strip-item"><Waves/>Um mergulho fora da rotina</span><span className="strip-divider"/><span className="strip-item"><Users/>Pessoas especiais, juntas</span><span className="strip-divider"/><span className="strip-item"><Sun/>Um dia com clima de férias</span></div></div>
      <section className="section" id="espaco"><div className="container about-grid"><div className="about-images reveal"><img className="about-main" src={pool} alt="Piscina do Espaço Jaburu" loading="lazy"/><img className="about-small" src={gourmet} alt="Área gourmet do Espaço Jaburu" loading="lazy"/><span className="image-caption">{PHOTO_CREDIT}.</span></div><div className="reveal"><div className="eyebrow section-label">Conheça o Espaço Jaburu</div><h2>O cenário muda.<br/><span>Os bons momentos ficam.</span></h2><p className="body-copy">Tem dias que pedem uma pausa. Um mergulho, uma boa conversa e a companhia de quem faz a vida mais leve.</p><p className="body-copy">No Espaço Jaburu, na Zona Sul de São Paulo, sua próxima festa ou encontro ganha um lugar para acontecer. Venha celebrar, descansar e criar novas lembranças.</p><div className="about-list"><div><Check/>Piscina e momentos de lazer</div><div><Check/>Festas e confraternizações</div><div><Check/>Encontros com amigos e familiares</div></div><a className="text-link" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">Vamos conversar sobre seu próximo encontro?<ArrowRight size={17}/></a></div></div></section>
      <section id="galeria" className="section gallery-section"><div className="container"><div className="section-top reveal"><div><div className="eyebrow section-label">Um gostinho do seu próximo dia</div><h2>Imagine os <span>bons momentos.</span></h2></div><span className="body-copy">Sol, encontros e motivos para sorrir.</span></div><div className="gallery-grid reveal">{photos.map((photo,index) => <Button variant="ghost" key={photo.url} className="gallery-tile" aria-label={`Ampliar foto ${index+1}: ${photo.label}`} onClick={() => setPhotoIndex(index)}><img src={photo.url} alt={photo.alt} loading="lazy"/><span className="expand"><MoveUpRight size={15}/></span></Button>)}</div><p className="gallery-note">{PHOTO_CREDIT}. <a href={MAPS_URL} className="text-primary" target="_blank" rel="noopener noreferrer">Ver todas no Google Maps</a>.</p></div></section>
      <section id="momentos" className="section moments-section"><div className="container"><div className="center-heading reveal"><div className="eyebrow section-label">Para cada motivo de celebrar</div><h2>Seu momento.<br/><span>Do seu jeito.</span></h2><p className="body-copy">Não precisa de uma grande ocasião. Às vezes, estar junto já é motivo suficiente.</p></div><div className="moments-grid">{moments.map(moment => <article key={moment.title} className="moment reveal"><div className="moment-image"><img src={moment.image} alt={`${moment.title} no Espaço Jaburu`} loading="lazy"/></div><h3>{moment.title}</h3><p>{moment.description}</p></article>)}</div><p className="gallery-note">{PHOTO_CREDIT}.</p></div></section>
      <section className="section"><div className="container"><div className="center-heading reveal"><div className="eyebrow section-label">O que faz o dia valer a pena</div><h2>Simplesmente <span>estar bem.</span></h2></div><div className="benefits"><div className="benefit reveal"><Waves/><h3>Piscina e lazer</h3><p>Um convite para sair da rotina e aproveitar o dia com a sua turma.</p></div><div className="benefit reveal"><PartyPopper/><h3>Um lugar para celebrar</h3><p>Seu aniversário, festa ou confraternização merece momentos especiais.</p></div><div className="benefit reveal"><Heart/><h3>Na melhor companhia</h3><p>Um espaço para reunir amigos, familiares e quem você quer por perto.</p></div></div></div></section>
      <VenueInformation/>
      <section id="agendamento" className="section booking-section"><div className="container"><div className="center-heading reveal"><div className="eyebrow section-label">Seu próximo dia especial</div><h2>Escolha a data.<br/><span>Viva o momento.</span></h2><p className="body-copy">Consulte os próximos 12 meses e envie seu pedido de reserva para o dia inteiro.</p></div><div className="reveal"><BookingCalendar bookingWindow={bookingWindow}/></div></div></section>
      <section id="localizacao" className="section location-section"><div className="container location-grid"><div className="reveal"><div className="eyebrow section-label">Pertinho dos seus bons momentos</div><h2>Um respiro na<br/><span>Zona Sul.</span></h2><p className="body-copy">Estamos em Parelheiros, São Paulo.<br/>Seu próximo encontro tem endereço certo.</p><div className="address"><MapPin size={20}/><div><strong>Espaço Jaburu</strong><br/>Rua José Dias Junho, 8 — Parelheiros<br/>São Paulo — SP · CEP 04891-050</div></div><Button asChild variant="outline" className="action-button"><a href={MAPS_URL} target="_blank" rel="noopener noreferrer">Como chegar<ArrowUpRight/></a></Button></div><div className="map-placeholder reveal"><MapPin/><strong>Espaço Jaburu · Parelheiros</strong><p>Zona Sul de São Paulo</p><Button asChild className="action-button"><a href={MAPS_URL} target="_blank" rel="noopener noreferrer">Ver localização no Google Maps<ArrowUpRight/></a></Button></div></div></section>
      <section className="cta-section"><div className="reveal"><h2>Que tal transformar seu próximo encontro em um dia especial?</h2><p>Entre em contato com nossa equipe, conheça melhor o espaço e consulte a disponibilidade para sua data.</p><ContactButton variant="secondary">Falar com o Espaço Jaburu</ContactButton></div></section>
    </main>
    <footer className="footer"><div className="container"><div className="footer-top"><Brand/><nav className="footer-links" aria-label="Navegação do rodapé">{navigation.map(([label,id]) => <a key={id} href={`#${id}`}>{label}</a>)}<a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">WhatsApp<ArrowUpRight className="inline ml-1" size={12}/></a></nav><nav className="footer-social" aria-label="Redes sociais do Espaço Jaburu"><a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Ver o Instagram do Espaço Jaburu" title="@espaco_jaburu"><InstagramIcon/>@espaco_jaburu<ArrowUpRight size={12}/></a></nav></div><div className="footer-bottom"><span>© 2026 Espaço Jaburu · Espaço para festas na Zona Sul.</span><a href={MAPS_URL} target="_blank" rel="noopener noreferrer">Parelheiros, São Paulo<ArrowUpRight className="inline ml-1" size={11}/></a></div></div></footer>
    <Button asChild variant="instagram" size="icon" className="instagram-float"><a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Abrir o Instagram do Espaço Jaburu" title="Ver o Instagram do Espaço Jaburu"><InstagramIcon/></a></Button>
    <Button asChild variant="whatsapp" size="icon" className="whatsapp-float"><a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" aria-label="Falar com o Espaço Jaburu pelo WhatsApp" title="Fale com o Espaço Jaburu"><WhatsAppIcon/></a></Button>
    <Dialog.Root open={photoIndex !== null} onOpenChange={open => { if (!open) setPhotoIndex(null); }}><Dialog.Portal><Dialog.Overlay className="lightbox-overlay"/><Dialog.Content className="lightbox-content" aria-describedby="photo-description"><Dialog.Title className="sr-only">{activePhoto?.label ?? 'Fotografia'}</Dialog.Title><Dialog.Close asChild><Button variant="photo" size="icon" className="lightbox-close" aria-label="Fechar fotografia"><X/></Button></Dialog.Close>{activePhoto && <img src={activePhoto.url} alt={activePhoto.alt}/>}<div className="lightbox-controls"><Button variant="photo" size="icon" aria-label="Foto anterior" onClick={() => changePhoto(-1)}><ChevronLeft/></Button><span>{(photoIndex ?? 0)+1} / {photos.length} · {activePhoto?.label}</span><Button variant="photo" size="icon" aria-label="Próxima foto" onClick={() => changePhoto(1)}><ChevronRight/></Button></div><Dialog.Description id="photo-description" className="photo-note">{PHOTO_CREDIT}.</Dialog.Description></Dialog.Content></Dialog.Portal></Dialog.Root>
  </>;
}
