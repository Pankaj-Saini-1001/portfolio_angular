import {
  Component,
  ElementRef,
  EventEmitter,
  NgZone,
  OnDestroy,
  Output,
  PLATFORM_ID,
  inject,
  afterNextRender,
  signal,
  viewChild
} from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { gsap } from 'gsap';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.css'
})
export class HeroComponent implements OnDestroy {
  private platformId = inject(PLATFORM_ID);
  private ngZone = inject(NgZone);

  readonly heroSection = viewChild<ElementRef<HTMLElement>>('heroSection');
  readonly bgImage = viewChild<ElementRef<HTMLImageElement>>('bgImage');
  readonly ambientCanvas = viewChild<ElementRef<HTMLCanvasElement>>('ambientCanvas');

  @Output() liftCurtain = new EventEmitter<void>();

  readonly currentPhase = signal(1);

  private ctx: gsap.Context | null = null;
  private phaseTimer?: any;
  private animFrameId?: number;
  private resizeHandler?: () => void;
  readonly phaseDurationSec = 5.5; // 5.5s per phase

  constructor() {
    afterNextRender(() => {
      this.ctx = gsap.context(() => {
        this.initAmbientImageAndCanvas();
        this.startPhaseTimer();
        this.animatePhaseIn(1);
      });
    });
  }

  ngOnDestroy(): void {
    if (this.phaseTimer) {
      clearTimeout(this.phaseTimer);
    }
    if (isPlatformBrowser(this.platformId)) {
      if (this.animFrameId) {
        cancelAnimationFrame(this.animFrameId);
      }
      if (this.resizeHandler) {
        window.removeEventListener('resize', this.resizeHandler);
      }
      this.ctx?.revert();
    }
  }

  onLiftCurtain() {
    this.liftCurtain.emit();
  }

  setPhase(phase: number) {
    if (this.currentPhase() === phase) return;
    if (this.phaseTimer) {
      clearTimeout(this.phaseTimer);
    }

    const prevPhase = this.currentPhase();
    this.currentPhase.set(phase);
    this.crossfadePhases(prevPhase, phase);
    this.startPhaseTimer();
  }

  private startPhaseTimer() {
    if (!isPlatformBrowser(this.platformId)) return;

    if (this.phaseTimer) {
      clearTimeout(this.phaseTimer);
    }

    this.phaseTimer = setTimeout(() => {
      const prev = this.currentPhase();
      const next = prev >= 3 ? 1 : prev + 1;
      this.currentPhase.set(next);
      this.crossfadePhases(prev, next);
      this.startPhaseTimer();
    }, this.phaseDurationSec * 1000);
  }

  private crossfadePhases(prevPhase: number, nextPhase: number) {
    if (!isPlatformBrowser(this.platformId)) return;

    const prevEl = document.querySelector(`.phase-${prevPhase}-stage`);
    const nextEl = document.querySelector(`.phase-${nextPhase}-stage`);

    if (prevEl && nextEl) {
      const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });

      tl.to(prevEl, {
        opacity: 0,
        y: -18,
        duration: 0.35,
        onComplete: () => {
          gsap.set(prevEl, { pointerEvents: 'none' });
        }
      })
      .fromTo(
        nextEl,
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          onStart: () => {
            gsap.set(nextEl, { pointerEvents: 'auto' });
          }
        },
        '-=0.1'
      );

      // Trigger phase-specific attractive GSAP text animations
      this.animatePhaseIn(nextPhase);
    }
  }

  private animatePhaseIn(phase: number) {
    if (!isPlatformBrowser(this.platformId)) return;

    if (phase === 1) {
      // 3D Perspective Headline Rise
      gsap.fromTo(
        '.phase-1-headline',
        { opacity: 0, y: 40, rotateX: 18, transformPerspective: 800, transformOrigin: '50% 100%' },
        { opacity: 1, y: 0, rotateX: 0, duration: 0.85, ease: 'power3.out' }
      );
      // Subtitle smooth glide
      gsap.fromTo(
        '.phase-1-sub',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.7, delay: 0.15, ease: 'power2.out' }
      );
      // Action buttons spring pop
      gsap.fromTo(
        '.phase-1-actions',
        { opacity: 0, y: 16, scale: 0.94 },
        { opacity: 1, y: 0, scale: 1, duration: 0.65, delay: 0.25, ease: 'back.out(1.5)' }
      );
      // Mini Portrait Badge Card float from right
      gsap.fromTo(
        '.phase-1-portrait',
        { opacity: 0, x: 35, scale: 0.96 },
        { opacity: 1, x: 0, scale: 1, duration: 0.85, delay: 0.1, ease: 'power3.out' }
      );
    } else if (phase === 2) {
      // Masked Kinetic Lines Word Slide
      gsap.fromTo(
        '.kinetic-line',
        { y: '120%', opacity: 0 },
        { y: '0%', opacity: 1, duration: 0.85, stagger: 0.12, ease: 'power4.out' }
      );
      // Tech tags pop-in cascade
      gsap.fromTo(
        '.phase-2-pill',
        { opacity: 0, y: 16, scale: 0.88 },
        { opacity: 1, y: 0, scale: 1, duration: 0.55, stagger: 0.08, delay: 0.25, ease: 'back.out(1.4)' }
      );
    } else if (phase === 3) {
      // Phase 3 Pill drop
      gsap.fromTo(
        '.phase-3-pill',
        { opacity: 0, y: -16 },
        { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' }
      );
      // Cinematic Focus Headline Expansion
      gsap.fromTo(
        '.focus-headline',
        { letterSpacing: '0.06em', scale: 0.94, opacity: 0, y: 22 },
        { letterSpacing: '-0.01em', scale: 1.0, opacity: 1, y: 0, duration: 0.85, ease: 'power3.out' }
      );
      // Cascading summary
      gsap.fromTo(
        '.cascading-sub',
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.65, delay: 0.15, ease: 'power2.out' }
      );
      // Execute button spring
      gsap.fromTo(
        '.phase-3-actions',
        { opacity: 0, y: 15, scale: 0.92 },
        { opacity: 1, y: 0, scale: 1, duration: 0.65, delay: 0.25, ease: 'back.out(1.6)' }
      );
    }
  }

  private initAmbientImageAndCanvas() {
    if (!isPlatformBrowser(this.platformId)) return;

    // Ambient image gentle breathing zoom (scale: 1.04 to 1.10, 16s sine curve, yoyo: true)
    gsap.to('#hero-bg-image', {
      scale: 1.10,
      duration: 16,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1
    });

    // Run canvas particle animation completely OUTSIDE Angular Zone to avoid 60fps change detection jank
    this.ngZone.runOutsideAngular(() => {
      const canvas = this.ambientCanvas()?.nativeElement;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const resize = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      };
      resize();
      this.resizeHandler = resize;
      window.addEventListener('resize', resize, { passive: true });

      const particles: Array<{ x: number; y: number; vx: number; vy: number; radius: number; alpha: number }> = [];
      const particleCount = 35;

      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          radius: Math.random() * 1.8 + 0.8,
          alpha: Math.random() * 0.45 + 0.15
        });
      }

      const draw = () => {
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (const p of particles) {
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < 0) p.x = canvas.width;
          if (p.x > canvas.width) p.x = 0;
          if (p.y < 0) p.y = canvas.height;
          if (p.y > canvas.height) p.y = 0;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(16, 185, 129, ${p.alpha})`;
          ctx.fill();
        }

        this.animFrameId = requestAnimationFrame(draw);
      };

      this.animFrameId = requestAnimationFrame(draw);
    });
  }
}