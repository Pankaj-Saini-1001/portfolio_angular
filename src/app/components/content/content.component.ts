import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-content',
  standalone: true,
  templateUrl: './content.component.html',
  styleUrls: ['./content.component.css', './showcase.css']
})
export class ContentComponent {
  readonly response = signal('');
  readonly projects = [
    {
      id: 'medhant', name: 'Medhant', kind: 'Healthcare · Company product',
      description: 'Dental practice software used by 50+ clinics in India. I built billing, inventory and multi-clinic features across the web interface and API.',
      stack: ['Angular', 'NestJS', 'MongoDB'],
      question: 'How can a clinic accept a partial payment for one step of a treatment plan?',
      answer: 'I linked payments to individual treatment steps and built the Angular screens and NestJS logic for partial payments and voiding bills. I also worked on appointment slot availability and the patient app’s login flow and APIs.',
      flow: ['Treatment plan', 'Treatment step', 'Payment', 'Balance']
    },
    {
      id: 'ivr', name: 'Medhant IVR', kind: 'Appointment reminders · Prototype',
      description: 'I designed and built a browser simulator for appointment reminder calls. Try the keypad to confirm an appointment or request a callback.',
      stack: ['Angular 20', 'NestJS 11', 'Redis', 'BullMQ', 'Socket.IO'],
      question: 'How can staff follow call progress without waiting on one long API request?',
      answer: 'NestJS queues a job for each eligible appointment. A worker runs one simulated call at a time. The system records keypad responses in a separate MongoDB database and pushes updates over Socket.IO. The source appointment records stay read-only.',
      flow: ['Appointment', 'Redis queue', 'Simulator', 'Dashboard']
    },
    {
      id: 'emi', name: 'EMI Setu', kind: 'FinTech · Personal project',
      description: 'I co-developed a loan management application with a separate database for each lender. It supports repayment schedules, collection reminders and early loan closure.',
      stack: ['Angular', 'NestJS', 'MongoDB', 'React Native'],
      question: 'How should a repayment schedule reflect different interest methods?',
      answer: 'I worked on both flat and reducing-balance calculations. Flat interest uses the original principal, while reducing-balance interest uses the amount still owed. Payment ledgers and audit logs let lenders review the history of a loan.',
      flow: ['Loan terms', 'Interest method', 'EMI schedule', 'Ledger']
    },
    {
      id: 'dev', name: 'DevTrack', kind: 'Productivity · Local application',
      description: 'I built a local task tracker for a team of 4+. A dashboard and status filters help teammates see what’s in progress and what’s ready for review.',
      stack: ['Angular', 'TypeScript', 'Express'],
      question: 'How can a task list stay in sync with the selected filter?',
      answer: 'The Angular component derives visible tasks from the current task list and filter using computed signals. The dashboard and tasks load on separate routes.',
      flow: ['Task list', 'Status filter', 'Filtered view']
    },
    {
      id: 'aew', name: 'AEW', kind: 'Retail · Family business',
      description: 'An application for my family’s electrical and appliance business that brings stock, sales, repair orders and margin calculations together.',
      stack: ['Angular', 'Node.js', 'MongoDB'],
      question: 'What does an appliance shop need beyond a sales register?',
      answer: 'The shop also handles equipment repairs. The application tracks repair orders alongside inventory and sales records, so the business can review stock levels and profit margins in one place.',
      flow: ['Stock', 'Sales records', 'Margin reports']
    }
  ];
  readonly art: Record<string,string> = {
    medhant: 'M24 9C10 1 4 13 10 24C14 31 12 41 18 42C22 42 19 28 24 28C29 28 26 42 30 42C36 41 34 31 38 24C44 13 38 1 24 9ZM24 14V23M19.5 18.5H28.5',
    ivr: 'M8 26V21A16 16 0 0 1 40 21V31Q40 40 29 40H24M8 21H15V33H8ZM40 21H33V33H40Z',
    emi: 'M5 38H43M9 32V25M17 32V20M25 32V23M33 32V16M6 20L16 12L24 16L40 5M31 5H40V14',
    dev: 'M6 8H42V40H6ZM6 16H42M18 16V40M30 16V40M10 22H14M22 29H26M34 23L36 25L40 20',
    aew: 'M27 4L9 27H22L19 44L39 19H26Z'
  };
  readonly icons = [
    'M3 5H29V24H3ZM3 11H29M10 28H22M16 24V28',
    'M11 8L3 16L11 24M21 8L29 16L21 24M18 5L14 27',
    'M5 8A11 4 0 1 0 27 8A11 4 0 1 0 5 8V24C5 30 27 30 27 24V8M5 16C5 22 27 22 27 16',
    'M8 8V24M8 19C8 14 24 19 24 8M5 5A3 3 0 1 0 11 5A3 3 0 1 0 5 5M21 5A3 3 0 1 0 27 5A3 3 0 1 0 21 5M5 27A3 3 0 1 0 11 27A3 3 0 1 0 5 27'
  ];
  readonly skills = [
    ['Frontend', 'Angular, TypeScript, JavaScript, RxJS, Signals, Reactive Forms, Angular Material, Tailwind CSS'],
    ['Backend', 'Node.js, NestJS, Express, REST APIs, JWT authentication'],
    ['Data and messaging', 'MongoDB, Mongoose, Redis, BullMQ, Socket.IO'],
    ['Tools & frameworks', 'Git, GitHub Projects, Postman, React Native bug fixes, Spring Boot prototypes']
  ];
}



