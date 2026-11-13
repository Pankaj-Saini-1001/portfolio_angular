import { Component, ElementRef, PLATFORM_ID, inject, afterNextRender, viewChild, OnDestroy } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

@Component({
  selector: 'app-content',
  standalone: true,
  templateUrl: './content.component.html',
  styleUrl: './content.component.css'
})
export class ContentComponent implements OnDestroy {
  private platformId = inject(PLATFORM_ID);
  readonly curtainContainer = viewChild<ElementRef<HTMLElement>>('curtainContainer');

  private ctx: gsap.Context | null = null;

  constructor() {
    afterNextRender(() => {
      this.initAnimations();
    });
  }

  ngOnDestroy(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.ctx?.revert();
    }
  }

  scrollToTop() {
    if (isPlatformBrowser(this.platformId)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  private initAnimations() {
    if (!isPlatformBrowser(this.platformId)) return;

    this.ctx = gsap.context(() => {
      // 1. Stat Counter Numbers & Jumping Box Entrance
      ScrollTrigger.create({
        trigger: '#curtain',
        start: 'top 85%',
        once: true,
        onEnter: () => {
          // Animate numeric counters smoothly from 0 to target
          document.querySelectorAll('.counter').forEach((el) => {
            const target = +(el.getAttribute('data-target') || 0);
            const obj = { val: 0 };
            gsap.fromTo(
              obj,
              { val: 0 },
              {
                val: target,
                duration: 1.8,
                ease: 'power2.out',
                onUpdate: () => {
                  el.textContent = Math.round(obj.val).toString();
                }
              }
            );
          });

          // Stat Cards Staggered Spring Pop (Jumping Box Effect)
          gsap.fromTo(
            '.stat-card',
            { y: 50, opacity: 0, scale: 0.88 },
            {
              y: 0,
              opacity: 1,
              scale: 1,
              duration: 0.85,
              stagger: 0.1,
              ease: 'back.out(1.8)',
              clearProps: 'opacity'
            }
          );
        }
      });

      // 2. Experience Trajectory: Real-time SVG Line Drawing While Scrolling
      const expSection = document.getElementById('experience');
      if (expSection) {
        // Section Badge Slide In
        const expBadge = expSection.querySelector('.section-header .inline-flex');
        if (expBadge) {
          gsap.fromTo(
            expBadge,
            { y: -16, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.6,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: expSection,
                start: 'top 85%',
                once: true
              }
            }
          );
        }

        // SVG Line Drawing while user scrolls
        const svgLine = expSection.querySelector<SVGLineElement>('.timeline-svg-line');
        const tracer = expSection.querySelector<HTMLElement>('.timeline-tracer');
        const timelineWrapper = expSection.querySelector<HTMLElement>('.space-y-10');

        if (svgLine && timelineWrapper) {
          const totalLength = 1000;
          gsap.set(svgLine, { strokeDasharray: totalLength, strokeDashoffset: totalLength });

          ScrollTrigger.create({
            trigger: timelineWrapper,
            start: 'top 70%',
            end: 'bottom 85%',
            scrub: 0.5,
            onUpdate: (self) => {
              const p = self.progress;
              // Real-time line drawing
              gsap.set(svgLine, { strokeDashoffset: totalLength * (1 - p) });
              // Moving laser tracer along the line
              if (tracer) {
                const maxTravel = timelineWrapper.clientHeight - 32;
                gsap.set(tracer, { y: maxTravel * p });
              }
            }
          });
        }

        // Timeline Nodes Staggered Entrance & Dot Pulse
        const nodes = expSection.querySelectorAll('.timeline-node');
        if (nodes.length > 0) {
          gsap.fromTo(
            nodes,
            { x: -40, opacity: 0, y: 20 },
            {
              x: 0,
              opacity: 1,
              y: 0,
              duration: 0.85,
              stagger: 0.2,
              ease: 'power3.out',
              clearProps: 'opacity',
              scrollTrigger: {
                trigger: expSection,
                start: 'top 75%',
                once: true
              }
            }
          );

          // Dot ignition shockwave when node comes into viewport
          nodes.forEach((node) => {
            ScrollTrigger.create({
              trigger: node,
              start: 'top 65%',
              once: true,
              onEnter: () => {
                const dot = node.querySelector('.timeline-dot, .timeline-dot-inactive');
                if (dot) {
                  gsap.fromTo(
                    dot,
                    { scale: 0.6 },
                    { scale: 1.4, duration: 0.35, yoyo: true, repeat: 1, ease: 'power2.out' }
                  );
                }
              }
            });
          });
        }
      }

      // 3. Engineered Solutions (Projects) Section Animations
      const projSection = document.getElementById('projects');
      if (projSection) {
        // Section Badge & Subtitle
        const projBadge = projSection.querySelector('.section-header .inline-flex');
        const projSub = projSection.querySelector('.section-header p');
        if (projBadge) {
          gsap.fromTo(
            projBadge,
            { y: -16, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.6,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: projSection,
                start: 'top 85%',
                once: true
              }
            }
          );
        }
        if (projSub) {
          gsap.fromTo(
            projSub,
            { y: 16, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.7,
              delay: 0.15,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: projSection,
                start: 'top 85%',
                once: true
              }
            }
          );
        }

        // Solution Cards 3D Perspective Stagger
        const cards = projSection.querySelectorAll('.solution-card');
        if (cards.length > 0) {
          gsap.fromTo(
            cards,
            { y: 60, opacity: 0, scale: 0.93 },
            {
              y: 0,
              opacity: 1,
              scale: 1,
              duration: 0.85,
              stagger: 0.16,
              ease: 'power3.out',
              clearProps: 'opacity',
              scrollTrigger: {
                trigger: projSection,
                start: 'top 75%',
                once: true
              }
            }
          );
        }
      }

      // 4. Technical Mastery Matrix (Tech Stack) Section Animations
      const stackSection = document.getElementById('stack');
      if (stackSection) {
        // Section Badge & Subtitle
        const stackBadge = stackSection.querySelector('.section-header .inline-flex');
        const stackSub = stackSection.querySelector('.section-header p');
        if (stackBadge) {
          gsap.fromTo(
            stackBadge,
            { y: -16, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.6,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: stackSection,
                start: 'top 85%',
                once: true
              }
            }
          );
        }
        if (stackSub) {
          gsap.fromTo(
            stackSub,
            { y: 16, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.7,
              delay: 0.15,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: stackSection,
                start: 'top 85%',
                once: true
              }
            }
          );
        }

        // Stack Matrix Cards Stagger Entrance (Jumping Box Pop)
        const stackCards = stackSection.querySelectorAll('.stack-card');
        if (stackCards.length > 0) {
          gsap.fromTo(
            stackCards,
            { y: 48, opacity: 0, scale: 0.91 },
            {
              y: 0,
              opacity: 1,
              scale: 1,
              duration: 0.8,
              stagger: 0.12,
              ease: 'back.out(1.4)',
              clearProps: 'opacity',
              scrollTrigger: {
                trigger: stackSection,
                start: 'top 75%',
                once: true
              }
            }
          );

          // Inner Skill Pills Staggered Slide In
          const skillPills = stackSection.querySelectorAll('.skill-pill');
          if (skillPills.length > 0) {
            gsap.fromTo(
              skillPills,
              { x: -16, opacity: 0 },
              {
                x: 0,
                opacity: 1,
                duration: 0.6,
                stagger: 0.04,
                delay: 0.2,
                ease: 'power2.out',
                clearProps: 'opacity',
                scrollTrigger: {
                  trigger: stackSection,
                  start: 'top 70%',
                  once: true
                }
              }
            );
          }
        }
      }

      // 5. Portfolio Footer Elements Entrance Animations
      const footer = document.querySelector('.portfolio-footer');
      if (footer) {
        const footerBrand = footer.querySelector('.footer-brand-col');
        const footerSocials = footer.querySelectorAll('.footer-social-btn');
        const footerTechTags = footer.querySelectorAll('.footer-tech-tag');

        if (footerBrand) {
          gsap.fromTo(
            footerBrand,
            { y: 30, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.8,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: footer,
                start: 'top 90%',
                once: true
              }
            }
          );
        }

        if (footerSocials.length > 0) {
          gsap.fromTo(
            footerSocials,
            { y: 25, scale: 0.7, opacity: 0 },
            {
              y: 0,
              scale: 1,
              opacity: 1,
              duration: 0.75,
              stagger: 0.1,
              ease: 'back.out(2.2)',
              clearProps: 'opacity',
              scrollTrigger: {
                trigger: footer,
                start: 'top 90%',
                once: true
              }
            }
          );
        }

        if (footerTechTags.length > 0) {
          gsap.fromTo(
            footerTechTags,
            { y: 14, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.5,
              stagger: 0.06,
              delay: 0.2,
              ease: 'power2.out',
              clearProps: 'opacity',
              scrollTrigger: {
                trigger: footer,
                start: 'top 90%',
                once: true
              }
            }
          );
        }
      }

      // 6. Initialize Cyber Terminal Text Typing / Scramble Animation
      this.initTextScramble();

      // 7. Initialize 3D Mouse Tilt & Spotlight Follower on Project Cards
      this.initCardTiltEffects();

      // 8. Initialize Cinematic Zoom-in Animation for Section Headings
      this.initSectionHeadingZoomAnimations();

      // Refresh ScrollTrigger so all positions align with the curtain
      setTimeout(() => {
        ScrollTrigger.refresh();
      }, 400);
    });
  }

  /**
   * Terminal typing and decrypt text animation for section badges
   */
  private initTextScramble() {
    const scrambleEls = document.querySelectorAll<HTMLElement>('.scramble-text');
    scrambleEls.forEach((el) => {
      const originalText = el.getAttribute('data-text') || el.innerText;

      // Typewrite/scramble on scroll into view
      ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        once: true,
        onEnter: () => {
          this.scrambleText(el, originalText, 1.1);
        }
      });

      // Interactive hover typing scramble
      el.addEventListener('mouseenter', () => {
        this.scrambleText(el, originalText, 0.6);
      });
    });
  }

  private scrambleText(element: HTMLElement, originalText: string, durationSec: number) {
    const glyphs = '01#@%&<>~/*{}[]+=_';
    const totalFrames = Math.round(durationSec * 40);
    let frame = 0;

    const timer = setInterval(() => {
      frame++;
      const progress = frame / totalFrames;
      const revealedCount = Math.floor(progress * originalText.length);

      let output = originalText.substring(0, revealedCount);
      for (let i = revealedCount; i < originalText.length; i++) {
        if (originalText[i] === ' ' || originalText[i] === '/' || originalText[i] === '-') {
          output += originalText[i];
        } else {
          output += glyphs[Math.floor(Math.random() * glyphs.length)];
        }
      }

      element.innerText = output;

      if (frame >= totalFrames) {
        clearInterval(timer);
        element.innerText = originalText;
      }
    }, 1000 / 40);
  }

  /**
   * 3D Perspective Mouse Tilt and Cursor Spotlight Glow for Solution Cards
   */
  private initCardTiltEffects() {
    const cards = document.querySelectorAll<HTMLElement>('.solution-card');
    cards.forEach((card) => {
      card.addEventListener('mousemove', (e: MouseEvent) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -4.5;
        const rotateY = ((x - centerX) / centerX) * 4.5;

        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);

        gsap.to(card, {
          rotateX: rotateX,
          rotateY: rotateY,
          transformPerspective: 1000,
          duration: 0.2,
          ease: 'power1.out'
        });
      });

      card.addEventListener('mouseleave', () => {
        gsap.to(card, {
          rotateX: 0,
          rotateY: 0,
          duration: 0.5,
          ease: 'back.out(1.5)'
        });
      });
    });
  }

  /**
   * Cinematic Zoom-in Animation for Section Headings
   * Headings start spanning the full width of the screen and dynamically
   * zoom in down to their exact container width as the section enters view.
   */
  private initSectionHeadingZoomAnimations() {
    const headings = document.querySelectorAll<HTMLElement>('.section-zoom-heading');

    headings.forEach((heading) => {
      const section = heading.closest('section');
      if (!section) return;

      const originType = heading.getAttribute('data-origin') || 'left';
      const transformOrigin = originType === 'center' ? 'center center' : 'left center';

      // Dynamically calculate the scale required for the heading to span the full viewport width
      const headingWidth = heading.offsetWidth || 300;
      const targetWidth = window.innerWidth * 0.90;
      const isMobile = window.innerWidth < 768;
      const fullWidthScale = isMobile
        ? Math.min(1.45, Math.max(1.15, targetWidth / Math.max(1, headingWidth)))
        : Math.min(3.4, Math.max(1.85, targetWidth / Math.max(1, headingWidth)));

      gsap.fromTo(
        heading,
        {
          scale: fullWidthScale,
          letterSpacing: isMobile ? '0.06em' : '0.14em',
          opacity: 0,
          filter: 'blur(8px)',
          transformOrigin: transformOrigin
        },
        {
          scale: 1.0,
          letterSpacing: '-0.025em',
          opacity: 1,
          filter: 'blur(0px)',
          duration: isMobile ? 0.9 : 1.15,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 82%',
            toggleActions: 'play none none reverse',
            invalidateOnRefresh: true
          }
        }
      );
    });
  }
}