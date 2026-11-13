import { Component, PLATFORM_ID, inject, afterNextRender, OnDestroy } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NavComponent } from '../nav/nav.component';
import { HeroComponent } from '../hero/hero.component';
import { ContentComponent } from '../content/content.component';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [NavComponent, HeroComponent, ContentComponent],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.css'
})
export class LayoutComponent implements OnDestroy {
  private platformId = inject(PLATFORM_ID);
  private ctx: gsap.Context | null = null;

  constructor() {
    afterNextRender(() => {
      this.initCurtainScrollTrigger();
    });
  }

  ngOnDestroy(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.ctx?.revert();
    }
  }

  onCurtainLift() {
    if (!isPlatformBrowser(this.platformId)) return;
    // Smoothly scroll down 1 viewport height so the curtain lifts completely over the hero
    window.scrollTo({
      top: window.innerHeight,
      behavior: 'smooth'
    });
  }

  private initCurtainScrollTrigger() {
    if (!isPlatformBrowser(this.platformId)) return;

    this.ctx = gsap.context(() => {
      const heroPinned    = document.getElementById('hero-pinned-wrapper');
      const heroContent   = document.getElementById('hero-content-stage');
      const heroControls  = document.getElementById('hero-bottom-controls');
      const mediaWrapper  = document.getElementById('hero-video-wrapper');
      const curtainStage  = document.getElementById('curtain-stage');

      if (!curtainStage) return;

      /*
       * Master scrubbed timeline:
       * - Triggered as #curtain-stage slides up into view (scrollY: 0 -> 100vh)
       * - Hero is fixed/static in place, so content slides OVER it like a curtain
       * - Text and controls gracefully fade out, media wrapper gently scales down
       */
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: curtainStage,
          start: 'top bottom',    // Starts when curtain top enters viewport from bottom (scrollY = 0)
          end: 'top top',         // Ends when curtain top reaches top of viewport (scrollY = 100vh)
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            // Once curtain has completely covered the hero, hide it to save GPU & avoid trapping pointer events
            if (heroPinned) {
              if (self.progress >= 0.99) {
                heroPinned.style.visibility = 'hidden';
                heroPinned.style.pointerEvents = 'none';
              } else {
                heroPinned.style.visibility = 'visible';
                heroPinned.style.pointerEvents = 'auto';
              }
            }
          }
        }
      });

      // A: Hero text floats up gently and fades out in early-to-mid scroll
      if (heroContent) {
        tl.to(
          heroContent,
          { y: -70, opacity: 0, ease: 'power1.out', duration: 0.5 },
          0
        );
      }

      // B: Progress bar row & scroll indicator fade out
      if (heroControls) {
        tl.to(
          heroControls,
          { y: -20, opacity: 0, ease: 'power1.out', duration: 0.35 },
          0
        );
      }

      // C: Background image card slightly shrinks + rounds corners (luxurious depth)
      if (mediaWrapper) {
        tl.to(
          mediaWrapper,
          { scale: 0.94, borderRadius: '24px', ease: 'power1.inOut', duration: 1 },
          0
        );
      }

      // Refresh ScrollTrigger to ensure all positions are calibrated
      requestAnimationFrame(() => ScrollTrigger.refresh());
    });
  }
}