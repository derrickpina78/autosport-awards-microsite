// Shared Swiper set-up for every carousel on the page (MediaRail and the
// CardGrid carousel layout): swipe on touch, arrow buttons from md up, keyboard.
import Swiper from 'swiper';
import { Navigation, A11y, Keyboard } from 'swiper/modules';
import 'swiper/css';

export function initRails(selector: string) {
  document.querySelectorAll<HTMLElement>(selector).forEach((rail) => {
    const el = rail.querySelector<HTMLElement>('.swiper');
    if (!el) return;
    new Swiper(el, {
      modules: [Navigation, A11y, Keyboard],
      slidesPerView: 'auto',
      spaceBetween: 16,
      keyboard: { enabled: true, onlyInViewport: true },
      navigation: { prevEl: rail.querySelector<HTMLElement>('.rail-prev'), nextEl: rail.querySelector<HTMLElement>('.rail-next') },
      breakpoints: { 1024: { spaceBetween: 20 } },
    });
  });
}
