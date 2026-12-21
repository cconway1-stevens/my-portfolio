import type { ChapterId } from './portfolio';

/**
 * The page is one drawing that goes through four revisions as you scroll, the way a
 * project does: Rev A is a pencil draft, Rev B is inked and dimensioned, Rev C is a
 * prototype washed in watercolor, and Rev D is the finished oil painting.
 * The colours for each revision live in global.css and are checked against
 * WCAG 2.1 AA by scripts/check-contrast.mjs.
 */
export type Rev = 'A' | 'B' | 'C' | 'D';

export const revs: Record<Rev, { name: string; medium: string }> = {
  A: { name: 'Drafting', medium: 'Pencil on graph paper' },
  B: { name: 'Stabilizing', medium: 'Ink over pencil' },
  C: { name: 'Prototyping', medium: 'Watercolor over wireframe' },
  D: { name: 'Final draft', medium: 'Oil on canvas' },
};

export interface Chapter {
  id: string;
  number: string;
  label: string;
  title: string;
  years?: string;
  intro?: string;
  rev: Rev;
  /** A short pencilled note in the margin. Decoration only, hidden from screen readers. */
  note?: string;
  jobs?: ChapterId;
}

export const chapters: Chapter[] = [
  { id: 'start', number: '01', label: 'Start', title: 'Cameron Conway', rev: 'A' },
  {
    id: 'short-version',
    number: '02',
    label: 'The short version',
    title: 'The short version',
    rev: 'A',
    note: 'the whole thing on one sheet',
  },
  {
    id: 'first-lessons',
    number: '03',
    label: 'First lessons',
    title: 'First lessons',
    years: '2019 to 2020',
    intro:
      'Tutoring math, running hands-on STEM labs for high school students and looking after a residence hall at Stevens.',
    rev: 'A',
    note: 'start rough, learn the basics',
    jobs: 'first-lessons',
  },
  {
    id: 'hands-on',
    number: '04',
    label: 'Hands on',
    title: 'Hands on',
    years: '2021',
    intro:
      'Diagnosing and repairing lab hardware at US Instruments, and supporting customers at Ocean Heights Auto and Tire.',
    rev: 'B',
    note: 'ink it once it holds up',
    jobs: 'hands-on',
  },
  {
    id: 'shipping',
    number: '05',
    label: 'Shipping software',
    title: 'Shipping software',
    years: '2022',
    intro:
      'Client software at F&S Digital, leading teaching assistants at the Art Harper Saturday Academy, and Department of Defense funded research.',
    rev: 'B',
    note: 'now people depend on it',
    jobs: 'shipping',
  },
  {
    id: 'research',
    number: '06',
    label: 'Research and teaching',
    title: 'Research and teaching',
    years: '2023 to 2024',
    intro:
      "Building an interface for NASA's NOS Testbed, teaching electrical engineering labs and running operations for a STEM academy.",
    rev: 'C',
    note: 'test it, then add colour',
    jobs: 'research',
  },
  {
    id: 'now',
    number: '07',
    label: 'Now',
    title: 'Now: leading a team at P17',
    years: '2024 to now',
    intro:
      "Software engineer and team lead at P17 Solutions, working on POP, a data feed for the FAA's SWIM network.",
    rev: 'D',
    note: 'current revision',
  },
  {
    id: 'builds',
    number: '08',
    label: 'Things I built',
    title: "Things I've built",
    intro: 'A few projects from along the way.',
    rev: 'D',
  },
  {
    id: 'toolbox',
    number: '09',
    label: 'Toolbox',
    title: 'Toolbox',
    intro: 'The tools and skills I reach for, listed like a parts list.',
    rev: 'D',
  },
  { id: 'contact', number: '10', label: 'Contact', title: "Let's build what's next", rev: 'D' },
];
