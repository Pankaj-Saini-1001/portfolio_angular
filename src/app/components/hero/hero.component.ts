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
  private roleCycleTimer?: any;
  private animFrameId?: number;
  private resizeHandler?: () => void;
  private cardMouseMoveHandler?: (e: MouseEvent) => void;
  private cardMouseLeaveHandler?: () => void;
  private hoverListeners: Array<{ el: HTMLElement; enter: () => void }> = [];
  
  readonly phaseDurationSec = 6.0; // 6s per phase
  
  private readonly roles = [
    'Full Stack Developer.',
    'Angular & React Architect.',
    'NestJS & Node Specialist.',
    'Distributed Systems Dev.'
  ];
  private currentRoleIndex = 0;

  constructor() {
    afterNextRender(() => {
      this.ctx = gsap.context(() => {
        this.initAmbientImageAndCanvas();
        this.initHeroPortraitCard3D();
        this.initShufflingTextAnimations();
        this.startPhaseTimer();
        this.animatePhaseIn(1);
      });
    });
  }

  ngOnDestroy(): void {
    if (this.phaseTimer) {
      clearTimeout(this.phaseTimer);
    }
    if (this.roleCycleTimer) {
      clearInterval(this.roleCycleTimer);
    }
    if (isPlatformBrowser(this.platformId)) {
      if (this.animFrameId) {
        cancelAnimationFrame(this.animFrameId);
      }
      if (this.resizeHandler) {
        window.removeEventListener('resize', this.resizeHandler);
      }
      const card = document.querySelector('.hero-portrait-card') as HTMLElement;
      if (card) {
        if (this.cardMouseMoveHandler) card.removeEventListener('mousemove', this.cardMouseMoveHandler);
        if (this.cardMouseLeaveHandler) card.removeEventListener('mouseleave', this.cardMouseLeaveHandler);
      }
      for (const listener of this.hoverListeners) {
        listener.el.removeEventListener('mouseenter', listener.enter);
      }
      this.hoverListeners = [];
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
      // Smooth Fade Headline Rise
      gsap.fromTo(
        '.phase-1-headline',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.85, ease: 'power2.out' }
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
      // Mini Portrait Badge Card float from right with 3D turn
      gsap.fromTo(
        '.hero-portrait-card',
        { opacity: 0, x: 50, scale: 0.88, rotateY: 20, transformPerspective: 1000 },
        { opacity: 1, x: 0, scale: 1, rotateY: 0, duration: 1.0, delay: 0.1, ease: 'power3.out' }
      );
      // Trigger instant scramble on headline role text
      const roleEl = document.querySelector('.hero-shuffling-text') as HTMLElement;
      if (roleEl) {
        this.scrambleText(roleEl, this.roles[this.currentRoleIndex], 900);
      }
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

  // =========================================================================
  // SHUFFLING / SCRAMBLER TEXT ENGINE
  // =========================================================================
  private scrambleText(
    element: HTMLElement,
    targetText: string,
    durationMs: number = 800,
    onComplete?: () => void
  ) {
    if (!isPlatformBrowser(this.platformId) || !element) return;

    const chars = '!<>-_\\/[]{}—=+*^?#0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
    const length = targetText.length;
    let frame = 0;
    const totalFrames = Math.max(12, Math.round(durationMs / 30));

    // Cancel existing scramble interval on this element
    if ((element as any).__scrambleTimer) {
      clearInterval((element as any).__scrambleTimer);
    }

    (element as any).__scrambleTimer = setInterval(() => {
      frame++;
      const progress = frame / totalFrames;
      const resolvedCount = Math.floor(progress * length);

      let output = '';
      for (let i = 0; i < length; i++) {
        if (i < resolvedCount) {
          output += targetText[i];
        } else if (targetText[i] === ' ') {
          output += ' ';
        } else {
          output += chars[Math.floor(Math.random() * chars.length)];
        }
      }
      element.textContent = output;

      if (frame >= totalFrames) {
        clearInterval((element as any).__scrambleTimer);
        element.textContent = targetText;
        (element as any).__scrambleTimer = null;
        onComplete?.();
      }
    }, 30);
  }

  private initShufflingTextAnimations() {
    if (!isPlatformBrowser(this.platformId)) return;

    const roleEl = document.querySelector('.hero-shuffling-text') as HTMLElement;
    const statusEl = document.querySelector('.hero-status-text') as HTMLElement;
    const namePillEl = document.querySelector('.hero-name-pill') as HTMLElement;

    // 1. Initial scramble on load for role text
    if (roleEl) {
      this.scrambleText(roleEl, this.roles[0], 900);

      // Periodic role shuffling every 3.8 seconds
      this.roleCycleTimer = setInterval(() => {
        if (this.currentPhase() !== 1) return;
        this.currentRoleIndex = (this.currentRoleIndex + 1) % this.roles.length;
        this.scrambleText(roleEl, this.roles[this.currentRoleIndex], 850);
      }, 3800);

      // Hover trigger: scrambles to next role instantly
      const onRoleEnter = () => {
        this.currentRoleIndex = (this.currentRoleIndex + 1) % this.roles.length;
        this.scrambleText(roleEl, this.roles[this.currentRoleIndex], 700);
      };
      roleEl.addEventListener('mouseenter', onRoleEnter);
      this.hoverListeners.push({ el: roleEl, enter: onRoleEnter });
    }

    // 2. Status text scrambler
    if (statusEl) {
      const statusText = statusEl.dataset['text'] || statusEl.textContent?.trim() || 'Ready for Software Engineering Roles';
      const onStatusEnter = () => {
        this.scrambleText(statusEl, statusText, 650);
      };
      statusEl.addEventListener('mouseenter', onStatusEnter);
      this.hoverListeners.push({ el: statusEl, enter: onStatusEnter });
    }

    // 3. City/Name Pill scrambler
    if (namePillEl) {
      const pillText = namePillEl.dataset['text'] || namePillEl.textContent?.trim() || 'PANKAJ.SAINI';
      const onPillEnter = () => {
        this.scrambleText(namePillEl, pillText, 550);
      };
      namePillEl.addEventListener('mouseenter', onPillEnter);
      this.hoverListeners.push({ el: namePillEl, enter: onPillEnter });
    }
  }

  // =========================================================================
  // 3D RIGHT PORTRAIT CARD: FLOATING LEVITATION & PARALLAX MOUSE TILT
  // =========================================================================
  private initHeroPortraitCard3D() {
    if (!isPlatformBrowser(this.platformId)) return;

    const card = document.querySelector('.hero-portrait-card') as HTMLElement;
    if (!card) return;

    // 1. Continuous smooth floating levitation tween
    gsap.to(card, {
      y: -14,
      rotateZ: 0.8,
      duration: 3.2,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1
    });

    // 2. Continuous rotating ambient aura ring
    const glowRing = card.querySelector('.portrait-glow-ring') as HTMLElement;
    if (glowRing) {
      gsap.to(glowRing, {
        rotation: 360,
        duration: 20,
        ease: 'none',
        repeat: -1
      });
    }

    // 3. High-performance 3D mouse parallax tilt
    const portraitImg = card.querySelector('.portrait-img') as HTMLElement;

    this.cardMouseMoveHandler = (e: MouseEvent) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const y = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);

      const rotateX = -y * 14;
      const rotateY = x * 14;

      gsap.to(card, {
        rotateX,
        rotateY,
        scale: 1.03,
        duration: 0.35,
        ease: 'power2.out',
        transformPerspective: 1000
      });

      if (portraitImg) {
        gsap.to(portraitImg, {
          scale: 1.10,
          x: -x * 10,
          y: -y * 10,
          duration: 0.45,
          ease: 'power2.out'
        });
      }
    };

    this.cardMouseLeaveHandler = () => {
      gsap.to(card, {
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        duration: 0.7,
        ease: 'power3.out'
      });

      if (portraitImg) {
        gsap.to(portraitImg, {
          scale: 1,
          x: 0,
          y: 0,
          duration: 0.7,
          ease: 'power3.out'
        });
      }
    };

    card.addEventListener('mousemove', this.cardMouseMoveHandler, { passive: true });
    card.addEventListener('mouseleave', this.cardMouseLeaveHandler);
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
