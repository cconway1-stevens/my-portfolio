// Content carried over verbatim from the original site's src/data.js (first-life branch).
// Chapter assignments group roles by start date for the scroll story.

export type ChapterId = 'first-lessons' | 'hands-on' | 'shipping' | 'research';

export interface Job {
  title: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string | null;
  responsibilities: string[];
  chapter: ChapterId;
}

export interface Project {
  title: string;
  subtitle: string;
  description: string;
  link: string;
  image: string;
  alt: string;
}

export interface SkillGroup {
  name: string;
  tags: string[];
}

export const intro = {
  "greeting": "Hi, I'm Cameron",
  "description1": "I'm a Task Lead at P17 Solutions, where I lead a team of about 15 on POP, a supplemental data feed to the FAA's System Wide Information Management (SWIM) network. Before P17 I delivered client software at F&S Digital, built an interface for a NASA Earth Science Technology Office testbed, did DoD-funded research at Stevens Institute of Technology, and taught engineering and STEM labs.",
  "description2": "Email is the fastest way to reach me. You can also book a time on my calendar, or find me on LinkedIn and GitHub."
} as const;

export const links = {
  "email": "cjcnj2000@gmail.com",
  "linkedin": "https://www.linkedin.com/in/cameron-conway-07270819b/",
  "github": "https://github.com/cconway1-stevens",
  "calendly": "https://calendly.com/cconway1/r-a-1-1-request",
  "resumePdf": "/resume.pdf"
} as const;

export const jobs: Job[] = [
  {
    "title": "STEM Mathematics Tutor",
    "company": "Art Harper Saturday Academy",
    "location": "Hoboken, New Jersey, United States",
    "startDate": "2019-03-01",
    "endDate": "2020-05-01",
    "responsibilities": [
      "Tutored high school students in math during the academy's Saturday math course and math lab.",
      "Helped sophomores who had finished Algebra I build stronger high school math skills, one on one and in small groups.",
      "Supported students in the project design course as they applied math to hands-on engineering projects.",
      "Mentored students new to STEM and encouraged them to consider engineering and science in college."
    ],
    "chapter": "first-lessons"
  },
  {
    "title": "Resident Assistant",
    "company": "Stevens Institute of Technology",
    "location": "Hoboken, New Jersey, United States",
    "startDate": "2020-08-01",
    "endDate": "2024-05-01",
    "responsibilities": [
      "Lived in and looked after a residence hall floor as part of Stevens Residence Life, reporting to a Resident Director.",
      "Took turns as on-call staff for the residence halls, the first contact for emergencies and crisis response.",
      "Planned and ran events and programs that brought residents together and built community.",
      "Resolved roommate and resident conflicts, and referred students to counseling and other campus support.",
      "Handled facility reports, maintenance requests and room transfers for residents."
    ],
    "chapter": "first-lessons"
  },
  {
    "title": "Lab Assistant",
    "company": "Art Harper Saturday Academy",
    "location": "Hoboken, New Jersey, United States",
    "startDate": "2020-09-01",
    "endDate": "2022-05-01",
    "responsibilities": [
      "Ran hands-on STEM experiments for high school students and gave one-on-one help during lab sessions.",
      "Designed lab activities and projects with teaching staff and fit them to the curriculum.",
      "Prepared and maintained lab equipment, tracked inventory and ordered supplies.",
      "Compiled and analyzed lab data that informed changes to teaching methods and lab procedures."
    ],
    "chapter": "first-lessons"
  },
  {
    "title": "Biomedical & Technical Engineering Intern",
    "company": "US Instruments INC",
    "location": "New Jersey, United States",
    "startDate": "2021-05-01",
    "endDate": "2021-09-01",
    "responsibilities": [
      "Diagnosed and repaired microchips for Parks Flow Lab devices.",
      "Helped build new diagnostic tools that shortened the time to an accurate diagnosis.",
      "Updated UI and UX protocols based on customer feedback.",
      "Ran annual maintenance checks on terminals and gave technical support to clients."
    ],
    "chapter": "hands-on"
  },
  {
    "title": "Technical Support and Media Relations Specialist",
    "company": "Ocean Heights Auto and Tire",
    "location": "Egg Harbor, New Jersey, United States",
    "startDate": "2021-09-01",
    "endDate": "2024-10-01",
    "responsibilities": [
      "Answered customer technical questions about automotive products and services.",
      "Managed the shop's social media, website and blog.",
      "Handled media inquiries and worked with local media outlets and influencers."
    ],
    "chapter": "hands-on"
  },
  {
    "title": "Junior Software Engineer",
    "company": "F&S Digital",
    "location": "New Jersey, United States",
    "startDate": "2022-05-01",
    "endDate": "2024-10-01",
    "responsibilities": [
      "Planned and delivered 10+ software development projects for clients including State Farm, Electronic Arts and StubHub.",
      "Led a 5-person project team on client work, meeting requirements ahead of deadline and under budget.",
      "Ran 50+ customer interviews to gather and document software requirements.",
      "Served as the main point of contact between clients and the development team, and worked with partners including the Greater Atlantic City Chamber and the Garden State Film Festival."
    ],
    "chapter": "shipping"
  },
  {
    "title": "Head Teaching Assistant",
    "company": "Art Harper Saturday Academy",
    "location": "Hoboken, New Jersey, United States",
    "startDate": "2022-09-01",
    "endDate": "2023-08-01",
    "responsibilities": [
      "Trained, supported and evaluated the academy's teaching assistants and tutors.",
      "Helped recruit and select new teaching assistants and tutors.",
      "Built teaching strategies and curricula with academy staff, matched to student needs.",
      "Acted as liaison to partner schools, community organizations and volunteers."
    ],
    "chapter": "shipping"
  },
  {
    "title": "Graduate Research Assistant (DoD-funded project)",
    "company": "Stevens Institute of Technology",
    "location": "Hoboken, New Jersey, United States",
    "startDate": "2022-12-01",
    "endDate": "2023-08-01",
    "responsibilities": [
      "Ran experiments on sustainable wastewater treatment technologies as one of a 5-person team on a Department of Defense funded project.",
      "Operated and calibrated IC and HPLC instruments to collect and analyze experimental data.",
      "Published the findings in a peer-reviewed journal.",
      "Presented the research at national conferences."
    ],
    "chapter": "shipping"
  },
  {
    "title": "Systems Researcher, NASA NOS Testbed project",
    "company": "Collective Design Lab at Stevens Institute of Technology",
    "location": "Hoboken, New Jersey, United States",
    "startDate": "2023-05-01",
    "endDate": "2023-09-01",
    "responsibilities": [
      "Designed and refined a graphical interface prototype for the NOS Testbed.",
      "Ran user testing and revised the interface from the feedback.",
      "Presented the finished interface to stakeholders at NASA Headquarters.",
      "Wrote the technical documentation and user manual for the interface."
    ],
    "chapter": "research"
  },
  {
    "title": "Administrative Graduate Assistant",
    "company": "Art Harper Saturday Academy",
    "location": "Hoboken, New Jersey, United States",
    "startDate": "2023-08-01",
    "endDate": "2024-05-01",
    "responsibilities": [
      "Managed an $8,000 discretionary budget and coordinated scheduling, resources and events with a staff of about 18.",
      "Reviewed 200+ applications a year and coordinated interviews for incoming students.",
      "Served as the main contact for 100+ students and parents.",
      "Supported the NSF-funded STEM PUSH initiative and represented the academy at its annual conferences.",
      "Organized 20+ events a year that promoted the academy and its mission."
    ],
    "chapter": "research"
  },
  {
    "title": "Electrical Engineering Lab Instructor",
    "company": "Stevens Institute of Technology",
    "location": "Hoboken, New Jersey, United States",
    "startDate": "2023-09-01",
    "endDate": "2024-05-01",
    "responsibilities": [
      "Ran an undergraduate electrical engineering lab course, supervising lab projects from start to each milestone.",
      "Revised the lab curriculum with faculty, bringing in new methods and equipment.",
      "Gave students one-on-one and group feedback on lab work and written reports.",
      "Kept oscilloscopes, signal generators and multimeters calibrated and the lab running safely."
    ],
    "chapter": "research"
  }
];

export const projects: Project[] = [
  {
    "title": "DocuTransform",
    "subtitle": "Streamlit",
    "description": "A Streamlit tool that converts text files to Markdown, Word, PDF and RTF, with LaTeX-style equations and image placeholders.",
    "link": "https://github.com/cconway1-stevens/chat-helper",
    "image": "docutransform",
    "alt": "Title card reading DocuTransform over an illustrated desk with a notebook, coffee and keyboard."
  },
  {
    "title": "Engineering portfolio",
    "subtitle": "Astro and Three.js",
    "description": "The current Astro redesign uses GSAP and Three.js to follow a Raspberry Pi mount from sketch to first boot. The earlier React version is pictured.",
    "link": "https://github.com/cconway1-stevens/my-portfolio/pull/10",
    "image": "this-site",
    "alt": "Title card for this site: a screenshot of the old portfolio homepage beside the words My-Portfolio and React."
  },
  {
    "title": "ChoreNScore",
    "subtitle": "React",
    "description": "This site was built using React and Firebase as a backend.",
    "link": "https://www.canva.com/design/DAFTc0p9H2E/xIRLxMxXTKcup87oQFA5gA/watch?utm_content=DAFTc0p9H2E&utm_campaign=designshare&utm_medium=link&utm_source=publishsharelink",
    "image": "chorenscore",
    "alt": "Title card reading Meet Chore N Score, a SSW 555 project, with an illustrated family and the ChoreNScore logo."
  },
  {
    "title": "PenguinAI",
    "subtitle": "TensorFlow & AI/ML",
    "description": "A TensorFlow model that classifies penguin species, with custom training loops, data preprocessing and model evaluation.",
    "link": "https://github.com/cconway1-stevens/AI",
    "image": "penguinai",
    "alt": "Line drawing of a penguin with AI written on its belly, surrounded by a network diagram."
  }
];

export const skills: SkillGroup[] = [
  {
    "name": "Primary",
    "tags": ["Python", "JavaScript", "React", "HTML and CSS", "Git", "Docker", "CI/CD", "Requirements gathering", "Budgeting", "Agile and Scrum"]
  },
  {
    "name": "Supporting",
    "tags": ["Java", "C++", "C#", "MATLAB", "TensorFlow", "Pandas", "NumPy", "scikit-learn", "Firebase", "Flask", "Streamlit", "Figma"]
  },
  {
    "name": "Familiar",
    "tags": ["Kubernetes", "Jenkins", "PyTorch", "OpenCV", "Node.js", "Django", "Vue", "Angular", "Swift", "LabVIEW", "Arduino", "SolidWorks", "AutoCAD"]
  }
];

/**
 * Current role, in Cameron's own words (December 2026). He joined P17 in
 * October 2024, was promoted to team lead in 2025 (month not given) and became
 * Task Lead in October 2026, keeping his earlier duties.
 */
export const currentRole = {
  title: 'Task Lead',
  company: 'P17 Solutions',
  summary: 'Task Lead at P17 Solutions since October 2026, leading a team of about 15. Joined as a software engineer in October 2024.',
  startedAt: 'October 2024',
  teamLeadSince: '2025',
  taskLeadSince: 'October 2026',
  teamSize: 15,
  // Cameron's own description of the work. Public context comes from the sources below.
  highlights: [
    'Task Lead for POP, the Proxy Offload Program, a supplemental data feed to the FAA\'s System Wide Information Management (SWIM) network. Joined P17 as a software engineer in October 2024, became team lead in 2025 and Task Lead in October 2026.',
    'Manage the task order and a team of about 15, from budget and staffing through technical delivery, while keeping my engineering duties.',
    'The team virtualized the POP system and rolled out and sustains new hardware at over 150 sites nationwide, including Alaska.',
    'Run tier one and tier two engineering support, including the support hotline and regular sustainment calls.',
    'Own documentation, technical analysis and budget control for the program.',
    'Our data serves FAA stakeholders including ABACUS and CountOps, the systems that count and validate air traffic.',
  ],
  // Public pages that explain the systems around POP.
  resources: [
    {
      label: 'SWIM program overview',
      source: 'FAA',
      note: 'The "digital data-sharing backbone of NextGen".',
      href: 'https://www.faa.gov/air_traffic/technology/swim/overview',
    },
    {
      label: 'SWIM questions and answers',
      source: 'FAA',
      note: 'How SWIM lets producers publish once and users subscribe.',
      href: 'https://www.faa.gov/air_traffic/technology/swim/questions_answers',
    },
    {
      label: 'CountOps reports',
      source: 'FAA Operations and Performance Data',
      note: 'Hourly traffic counts for more than 2,000 towers and airports.',
      href: 'https://aspmhelp.faa.gov/index/CountOps_Reports.html',
    },
    {
      label: 'ABACUS update',
      source: 'NATCA',
      note: 'FAA software that collects, classifies and validates traffic count data.',
      href: 'https://natca.org/2022/02/02/abacus-update-2/',
    },
  ],
} as const;

/**
 * Short case notes for the two systems recruiters ask about most. Facts come
 * only from Cameron's own descriptions; architecture and site details are left
 * out on purpose.
 */
export const caseNotes = {
  pop: {
    title: 'Case note: keeping POP running',
    rows: [
      ['What it is', "A supplemental data feed to the FAA's SWIM network. ABACUS and CountOps use its data to count and validate air traffic."],
      ['Scale', 'Over 150 sites nationwide, including Alaska.'],
      ['What we did', 'Virtualized the system, rolled out and sustain new hardware, and run tier one and tier two support with a hotline and sustainment calls.'],
      ['My part', 'Task Lead: the task order, staffing and budget through technical delivery, plus my own engineering work.'],
      ['Left out', 'Architecture and site details, for security.'],
    ],
  },
  nasa: {
    title: 'Case note: the NOS Testbed interface',
    rows: [
      ['What it is', "A graphical interface for the NOS Testbed at NASA's Earth Science Technology Office."],
      ['Timeline', 'Built in one month in summer 2023.'],
      ['How', 'User testing, revisions from the feedback, then technical documentation and a user manual.'],
      ['Result', 'Presented to stakeholders at NASA Headquarters.'],
    ],
  },
} as const;
