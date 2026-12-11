import { useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';

type HeroPhoto = { url: string; alt: string; label: string };

export function HeroSlideshow({ photos }: { photos: readonly HeroPhoto[] }) {
  const [viewportRef, carousel] = useEmblaCarousel({ loop: true });
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [interacting, setInteracting] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!carousel) return;
    const update = () => setActive(carousel.selectedScrollSnap());
    update();
    carousel.on('select', update);
    return () => { carousel.off('select', update); };
  }, [carousel]);

  useEffect(() => {
    if (!carousel || !playing || reducedMotion || interacting) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) carousel.scrollNext();
    }, 6000);
    return () => window.clearInterval(timer);
  }, [carousel, playing, reducedMotion, interacting, active]);

  const goTo = (index: number) => {
    setPlaying(false);
    carousel?.scrollTo(index, reducedMotion);
  };

  return <>
    <div className="hero-slideshow" ref={viewportRef} aria-label="Fotos do Espaço Jaburu" aria-roledescription="carrossel">
      <div className="hero-slides">
        {photos.map((photo, index) => <div className="hero-slide" key={photo.url} role="group" aria-roledescription="slide" aria-label={`${index + 1} de ${photos.length}: ${photo.label}`} aria-hidden={active !== index}>
          <img src={photo.url} className="hero-photo" alt={photo.alt} fetchPriority={index === 0 ? 'high' : 'auto'} loading={index === 0 ? 'eager' : 'lazy'} draggable={false}/>
        </div>)}
      </div>
    </div>
    <div className="container hero-slideshow-controls" onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)} onFocusCapture={() => setInteracting(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false); }}>
      <Button variant="photo" size="icon" aria-label="Foto anterior do topo" title="Foto anterior" onClick={() => { setPlaying(false); carousel?.scrollPrev(reducedMotion); }}><ChevronLeft/></Button>
      <div className="hero-slide-dots">{photos.map((photo, index) => <Button variant="photo" size="icon" key={photo.url} className="hero-slide-dot" aria-label={`Mostrar ${photo.label} no topo`} aria-pressed={active === index} title={photo.label} onClick={() => goTo(index)}><span/></Button>)}</div>
      <Button variant="photo" size="icon" aria-label="Próxima foto do topo" title="Próxima foto" onClick={() => { setPlaying(false); carousel?.scrollNext(reducedMotion); }}><ChevronRight/></Button>
      {!reducedMotion && <Button variant="photo" size="icon" aria-label={playing ? 'Pausar fotos do topo' : 'Reproduzir fotos do topo'} title={playing ? 'Pausar' : 'Reproduzir'} onClick={() => setPlaying(current => !current)}>{playing ? <Pause/> : <Play/>}</Button>}
      <span className="hero-slide-count" aria-live={playing ? 'off' : 'polite'}>{active + 1} / {photos.length}</span>
    </div>
  </>;
}