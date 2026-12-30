import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { afterNextRender, Component, DestroyRef, ElementRef, inject, signal } from '@angular/core';
import { gsap } from 'gsap';

@Component({
  selector: 'app-hero',
  standalone: true,
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.css'
})
export class HeroComponent {
  private readonly host = inject(ElementRef).nativeElement as HTMLElement;
  private readonly destroy = inject(DestroyRef);
  readonly labels = ['Profile', 'Stack', 'Projects'];
  readonly phase = signal(0);
  readonly paused = signal(false);
  private running = false;
  private clock?: gsap.core.Tween;
  private float?: gsap.core.Tween;
  private swap?: gsap.core.Timeline;
  private sync?: () => void;

  constructor() {
    afterNextRender(() => {
      gsap.registerPlugin(ScrambleTextPlugin);
      const root = this.host;
      const movie = root.querySelector('video')!;
      const portrait = root.querySelector<HTMLElement>('.portrait')!;
      const copy = root.querySelector<HTMLElement>('.story')!;
      const reduced = matchMedia('(prefers-reduced-motion: reduce)');
      const pointer = matchMedia('(hover: hover) and (pointer: fine)');
      let visible = true;
      this.paused.set(reduced.matches);
      movie.muted = true;
      const ctx = gsap.context(() => {
        if (!reduced.matches) {
          gsap.from('h1', {scale: .72, opacity: 0, transformOrigin: 'left center', duration: 1.05, ease: 'back.out(1.6)', clearProps: 'opacity,transform'});
          this.shuffle(0);
          gsap.from('.intro .availability, .story, .intro .actions, .intro .social, .controls', {
            opacity: 0, y: 24, stagger: .095, duration: .84, ease: 'power3.out', clearProps: 'opacity,transform'
          });
          gsap.from('figure', {autoAlpha: 0, x: 36, rotateY: -20, scale: .88,
            duration: 1.2, ease: 'power3.out', clearProps: 'transform,opacity,visibility'});
        }
        this.float = gsap.to(portrait, {y: -10, duration: 3.2, repeat: -1, yoyo: true,
          ease: 'sine.inOut', paused: true});
        this.clock = gsap.fromTo('.progress', {scaleX: 0}, {
          scaleX: 1, duration: 7, ease: 'none', paused: true,
          onComplete: () => this.select((this.phase() + 1) % this.labels.length)
        });
      }, root);
      const reset = () => gsap.to(portrait, {rotationX: 0, rotationY: 0, duration: .55,
        ease: 'power3.out', overwrite: 'auto'});
      const tilt = (e: PointerEvent) => {
        if (!this.running || !pointer.matches) return;
        const box = portrait.getBoundingClientRect();
        gsap.to(portrait, {
          rotationY: 18 * ((e.clientX - box.left) / box.width - .5),
          rotationX: 14 * (.5 - (e.clientY - box.top) / box.height),
          duration: .42, transformPerspective: 850, overwrite: 'auto'
        });
      };
      this.sync = () => {
        this.running = visible && !document.hidden && !this.paused();
        if (this.running) {
          if (!movie.hasAttribute('src')) movie.src = 'assets/aurora.webm';
          movie.play().catch(() => { /* The gradient stays visible if autoplay is blocked. */ });
          this.clock?.resume();
          this.float?.resume();
        } else {
          movie.pause();
          this.clock?.pause();
          this.float?.pause();
          this.swap?.progress(1);
          gsap.getTweensOf(root.querySelectorAll(".role")).forEach(t => t.progress(1));
          reset();
        }
      };
      const preference = () => { this.paused.set(reduced.matches); this.sync?.(); };
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting; this.sync?.();
      });
      observer.observe(copy);
      root.addEventListener('pointermove', tilt);
      root.addEventListener('pointerleave', reset);
      reduced.addEventListener('change', preference);
      document.addEventListener('visibilitychange', this.sync);
      this.sync();
      this.destroy.onDestroy(() => {
        observer.disconnect();
        movie.pause();
        root.removeEventListener('pointermove', tilt);
        root.removeEventListener('pointerleave', reset);
        reduced.removeEventListener('change', preference);
        document.removeEventListener('visibilitychange', this.sync!);
        this.swap?.kill();
        gsap.killTweensOf(root.querySelectorAll(".role, .portrait"));
        ctx.revert();
      });
    });
  }

  private shuffle(index: number) {
    const role = this.host.querySelectorAll<HTMLElement>('.role')[index];
    const text = role.getAttribute('aria-label') || role.textContent!;
    role.setAttribute('aria-label', text);
    gsap.fromTo(role, {opacity: .75}, {opacity: 1, duration: .86, overwrite: true,
      scrambleText: {text, chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', speed: .7, tweenLength: false}});
  }

  toggleMotion() {
    this.paused.update(p => !p);
    this.sync?.();
  }

  select(next: number) {
    this.clock?.restart().paused(!this.running);
    this.swap?.progress(1).kill();
    if (next === this.phase()) return;
    if (!this.running) { this.phase.set(next); return; }
    const story = this.host.querySelector('.story')!;
    this.swap = gsap.timeline()
      .to(story, {opacity: 0, y: -10, duration: .18})
      .call(() => { this.phase.set(next); if (this.running) this.shuffle(next); })
      .fromTo(story, {opacity: 0, y: 18}, {opacity: 1, y: 0, duration: .56, ease: 'power3.out', immediateRender: false});
  }
}



