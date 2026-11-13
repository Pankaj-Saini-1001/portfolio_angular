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
      // 1. Stat Counter Numbers & Cards Entrance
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

          // Stat Cards Staggered Rise & Spring Pop
          gsap.fromTo(
            '.stat-card',
            { y: 35, opacity: 0, scale: 0.94 },
            {
              y: 0,
              opacity: 1,
              scale: 1,
              duration: 0.75,
              stagger: 0.1,
              ease: 'back.out(1.2)',
              clearProps: 'transform,opacity'
            }
          );
        }
      });

      // 2. Experience Trajectory Section Animations
      const expSection = document.getElementById('experience');
      if (expSection) {
        // Section Header Slide Up
        const expHeader = expSection.querySelector('.section-header');
        if (expHeader) {
          gsap.fromTo(
            expHeader,
            { y: 35, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.8,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: expSection,
                start: 'top 80%',
                once: true
              }
            }
          );
        }

        // Timeline Vertical Line Growth (grows from top to bottom)
        const timelineLine = expSection.querySelector('.timeline-line');
        if (timelineLine) {
          gsap.fromTo(
            timelineLine,
            { scaleY: 0, transformOrigin: 'top center' },
            {
              scaleY: 1,
              duration: 1.2,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: expSection,
                start: 'top 75%',
                once: true
              }
            }
          );
        }

        // Timeline Nodes Staggered Entrance from Left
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
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: expSection,
                start: 'top 75%',
                once: true
              }
            }
          );
        }
      }

      // 3. Engineered Solutions (Projects) Section Animations
      const projSection = document.getElementById('projects');
      if (projSection) {
        // Section Header
        const projHeader = projSection.querySelector('.section-header');
        if (projHeader) {
          gsap.fromTo(
            projHeader,
            { y: 35, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.8,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: projSection,
                start: 'top 80%',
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
              clearProps: 'transform,opacity',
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
        // Section Header
        const stackHeader = stackSection.querySelector('.section-header');
        if (stackHeader) {
          gsap.fromTo(
            stackHeader,
            { y: 35, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.8,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: stackSection,
                start: 'top 80%',
                once: true
              }
            }
          );
        }

        // Stack Matrix Cards Stagger Entrance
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
              ease: 'back.out(1.2)',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: stackSection,
                start: 'top 75%',
                once: true
              }
            }
          );
        }
      }

      // Refresh ScrollTrigger so all positions align with the curtain
      setTimeout(() => {
        ScrollTrigger.refresh();
      }, 400);
    });
  }
}