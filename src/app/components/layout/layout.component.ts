import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { afterNextRender, Component, DestroyRef, ElementRef, inject } from '@angular/core';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { NavComponent } from '../nav/nav.component';
import { HeroComponent } from '../hero/hero.component';
import { ContentComponent } from '../content/content.component';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [NavComponent, HeroComponent, ContentComponent],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.css'
})
export class LayoutComponent {
  constructor() {
    const root = inject(ElementRef).nativeElement as HTMLElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin);
      const media = gsap.matchMedia(root);
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const all = (selector: string) => root.querySelectorAll<HTMLElement>(selector);
        gsap.from('.bar > *', {opacity: 0, y: -12, duration: .6, stagger: .07, clearProps: 'opacity,transform'});
        gsap.to('header', {'--read': 1, ease: 'none', scrollTrigger: {start: 0, end: 'max', scrub: true}});
        // The outer edge travels with the page. The scene behind the edge moves more slowly.
        const hero = root.querySelector<HTMLElement>('app-hero')!;
        const lift = gsap.timeline({defaults: {ease: 'none'}, scrollTrigger: {
          trigger: hero, start: () => Math.max(0, hero.offsetHeight + hero.offsetTop - innerHeight),
          end: 'bottom top', scrub: true, invalidateOnRefresh: true
        }});
        lift.to('.hero', {y: () => Math.min(innerHeight, hero.offsetHeight) * .64, duration: 1}, 0)
          .to('.intro', {scale: .91, duration: 1}, 0)
          .to('.controls', {opacity: 0, duration: .1}, 0)
          .to(hero, {borderBottomLeftRadius: '50% 9%', borderBottomRightRadius: '50% 9%', duration: .42}, 0);
        all('.section > .eyebrow, .pair > div:first-child .eyebrow').forEach(label => {
          const text = label.innerText;
          gsap.to(label, {duration: .76, scrambleText: {text, chars: 'upperCase', speed: .6},
            scrollTrigger: {trigger: label, start: 'clamp(top 92%)', toggleActions: 'restart none none restart'}});
        });
        all('.section h2, article h3, .tooltitle h3').forEach(title => {
          gsap.fromTo(title, {scale: .79, opacity: .2, transformOrigin: 'left center'}, {scale: 1, opacity: 1, transformOrigin: 'left center',
            duration: .78, ease: 'back.out(1.8)', scrollTrigger: {
              trigger: title, start: 'clamp(top 95%)', end: 'bottom top', toggleActions: 'play reverse play reverse'
            }});
        });
        all('.visual').forEach(panel => {
          const scene = gsap.timeline({scrollTrigger: {trigger: panel, start: 'top 92%', toggleActions: 'restart none none restart'}});
          scene.from(panel.querySelector('.symbol'), {rotation: -48, scale: .1, duration: .82, ease: 'back.out(2)'});
          const meter = panel.querySelector('.meter i');
          if (meter) scene.from(meter, {scaleX: 0, duration: 1.1, ease: 'power2.out'}, .36);
        });
        all('[data-count]').forEach(el => {
          gsap.fromTo(el, {textContent: 0}, {textContent: Number(el.dataset['count']),
            snap: {textContent: 1}, duration: 1.4, ease: 'power2.out',
            scrollTrigger: {trigger: el, start: 'top 94%', once: true}});
        });
        all('.projects article, .timeline > div, .tools > div, #about p, footer .outro, footer .signoff').forEach(el => {
          gsap.from(el, {opacity: 0, y: 38, duration: .82, ease: 'power3.out',
            clearProps: 'opacity,transform', scrollTrigger: {trigger: el, start: 'clamp(top 94%)', once: true}});
        });
        all('.sheet, .tags, .tools ul, .destinations').forEach(group => {
          gsap.from(group.children, {opacity: 0, x: -14, stagger: .065, duration: .46,
            clearProps: 'opacity,transform', scrollTrigger: {trigger: group, start: 'clamp(top 93%)', toggleActions: 'restart none none restart'}});
        });
        gsap.fromTo('.timeline', {'--draw': 0}, {'--draw': 1, ease: 'none',
          scrollTrigger: {trigger: '.timeline', start: 'top 75%', end: 'bottom 60%', scrub: .45}});
        gsap.to('.wave i', {scaleY: .23, ease: 'sine.inOut', duration: .48,
          stagger: {each: .06, repeat: 3, yoyo: true},
          scrollTrigger: {trigger: '.wave', start: 'top 90%', toggleActions: 'restart pause restart pause'}});
        const resize = new ResizeObserver(() => ScrollTrigger.refresh());
        resize.observe(root);
        return () => resize.disconnect();
      });
      destroy.onDestroy(() => media.revert());
    });
  }
}




