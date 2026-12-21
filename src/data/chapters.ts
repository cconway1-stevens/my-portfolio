import type { ChapterId } from './portfolio';

/**
 * The story, in order. `stage` drives how much colour a section is allowed:
 * 0 is pure black and white, 6 is the full-colour landing at Contact.
 * Every accent below is dark enough for normal-size text on white and on
 * its own tint (WCAG 2.1 AA, 4.5:1). `scripts/check-contrast.mjs` verifies it.
 */
export interface Chapter {
  id: string;
  number: string;
  label: string;
  title: string;
  years?: string;
  intro?: string;
  stage: number;
  accent: string;
  tint: string;
  jobs?: ChapterId;
}

export const chapters: Chapter[] = [
  {
    id: 'start',
    number: '00',
    label: 'Start',
    title: 'Cameron Conway',
    stage: 0,
    accent: '#111111',
    tint: '#ffffff',
  },
  {
    id: 'short-version',
    number: '01',
    label: 'The short version',
    title: 'The short version',
    stage: 0,
    accent: '#111111',
    tint: '#ffffff',
  },
  {
    id: 'first-lessons',
    number: '02',
    label: 'First lessons',
    title: 'First lessons',
    years: '2019 to 2020',
    intro:
      'Tutoring math, running hands-on STEM labs for high school students and looking after a residence hall at Stevens.',
    stage: 0,
    accent: '#111111',
    tint: '#fafafa',
    jobs: 'first-lessons',
  },
  {
    id: 'hands-on',
    number: '03',
    label: 'Hands on',
    title: 'Hands on',
    years: '2021',
    intro:
      'Diagnosing and repairing lab hardware at US Instruments, and supporting customers at Ocean Heights Auto and Tire.',
    stage: 1,
    accent: '#1d4ed8',
    tint: '#f5f8ff',
    jobs: 'hands-on',
  },
  {
    id: 'shipping',
    number: '04',
    label: 'Shipping software',
    title: 'Shipping software',
    years: '2022',
    intro:
      'Client software at F&S Digital, leading teaching assistants at the Art Harper Saturday Academy, and Department of Defense funded research.',
    stage: 2,
    accent: '#0f766e',
    tint: '#effaf8',
    jobs: 'shipping',
  },
  {
    id: 'research',
    number: '05',
    label: 'Research and teaching',
    title: 'Research and teaching',
    years: '2023 to 2024',
    intro:
      "Building an interface for NASA's NOS Testbed, teaching electrical engineering labs and running operations for a STEM academy.",
    stage: 3,
    accent: '#6d28d9',
    tint: '#f6f2ff',
    jobs: 'research',
  },
  {
    id: 'now',
    number: '06',
    label: 'Now',
    title: 'Now: leading a team at P17',
    years: '2026 to now',
    intro:
      'Software engineer and team lead at P17 Solutions, working on POP, a data feed for the FAA\'s SWIM network.',
    stage: 4,
    accent: '#0e7490',
    tint: '#effbfd',
  },
  {
    id: 'builds',
    number: '07',
    label: 'Things I built',
    title: "Things I've built",
    intro: 'A few projects from along the way.',
    stage: 4,
    accent: '#c2410c',
    tint: '#fff6ef',
  },
  {
    id: 'toolbox',
    number: '08',
    label: 'Toolbox',
    title: 'Toolbox',
    intro: 'The tools and skills I reach for.',
    stage: 5,
    accent: '#be185d',
    tint: '#fff1f7',
  },
  {
    id: 'contact',
    number: '09',
    label: 'Contact',
    title: "Let's build what's next",
    stage: 6,
    accent: '#ffffff',
    tint: '#4c1d95',
  },
];
