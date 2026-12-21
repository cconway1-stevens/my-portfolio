import type { ChapterId } from './portfolio';

/**
 * The page tells the story of one part being engineered as you scroll: a mount for a
 * Raspberry Pi. Rev A is a pencil sketch, Rev B the blueprint, Rev C the CAD model,
 * Rev D its stress test, Rev E the 3D print, Rev F the first boot and Rev G the
 * finished part, powered on. Revs C to G are drawn live in 3D (scripts/scene.ts).
 * The colours for each revision live in global.css and are checked against
 * WCAG 2.1 AA by scripts/check-contrast.mjs.
 */
export type Rev = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';

export const revs: Record<Rev, { name: string; medium: string }> = {
  A: { name: 'Sketch', medium: 'Pencil on graph paper' },
  B: { name: 'Blueprint', medium: 'Ink on blueprint' },
  C: { name: 'CAD model', medium: 'Wireframe to solid' },
  D: { name: 'Stress test', medium: 'Load test, low to high' },
  E: { name: '3D print', medium: 'Layer by layer' },
  F: { name: 'First boot', medium: 'Terminal' },
  G: { name: 'Online', medium: 'Powered on' },
};

/** Revisions drawn by the 3D scene, in order. */
export const sceneRevs: Rev[] = ['C', 'D', 'E', 'F', 'G'];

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
    note: 'measure twice, ink it once',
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
    note: 'model it before you build it',
    jobs: 'research',
  },
  {
    id: 'now',
    number: '07',
    label: 'Now',
    title: 'Now: leading a team at P17',
    years: '2024 to now',
    intro:
      "Task Lead at P17 Solutions, working on POP, a data feed for the FAA's SWIM network.",
    rev: 'D',
    note: 'now put it under load',
  },
  {
    id: 'builds',
    number: '08',
    label: 'Things I built',
    title: "Things I've built",
    intro: 'A few projects from along the way, each one built up layer by layer.',
    rev: 'E',
    note: 'build it for real',
  },
  {
    id: 'toolbox',
    number: '09',
    label: 'Toolbox',
    title: 'Toolbox',
    intro: 'The tools and skills I reach for, read off the board at first boot.',
    rev: 'F',
  },
  { id: 'contact', number: '10', label: 'Contact', title: "Let's build what's next", rev: 'G' },
];
