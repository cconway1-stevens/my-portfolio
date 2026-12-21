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
  "description1": "I'm a software engineer with a passion for solving tough problems and sparking innovation. I thrive on teamwork, collaborating with clients and dev squads to deliver top-notch results. My experience spans academia and professional projects, giving me a versatile skill set and fresh perspective.",
  "description2": "Thanks for stopping by my little corner of the internet. Dive in, explore my work, and let’s make something awesome together. Ready to connect? How about we start with a cup of coffee (or two)? Hit that button and let’s brew up some great ideas!"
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
      "Provided comprehensive peer support to over 100 students, addressing a range of psychological and emotional issues and improving their overall mental well-being.",
      "Conducted 15 educational workshops on stress management, mental health awareness, and coping strategies, increasing student participation in counseling services by 20%.",
      "Collaborated with professional counselors to develop and implement peer support programs, enhancing the effectiveness of student mental health initiatives.",
      "Created and distributed educational materials on mental health topics, reaching over 500 students.",
      "Assisted in organizing mental health awareness events, attracting attendance from more than 300 students."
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
      "Spearheaded administrative initiatives, including advanced scheduling systems and resource management software, resulting in a 50% student enrollment increase with existing resources.",
      "Facilitated liaison efforts between the academy and external partners, utilizing CRM software to cultivate relationships that enhanced program visibility and support.",
      "Orchestrated data entry and reporting tasks using database management tools, ensuring accuracy and timely submission of detailed reports.",
      "Coordinated the organization and execution of academy events, employing event management software to streamline processes and increase student participation by 24%.",
      "Shepherded the maintenance of the STEM PUSH program, an NSF grant initiative aimed at improving STEM education and engagement among underrepresented groups.",
      "Engaged in annual flights to Pittsburgh for conferences focused on Diversity, Equity, and Inclusion (DEI) in STEM, presenting research findings and collaborating with industry leaders."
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
      "Assisted in conducting hands-on STEM experiments for high school students, improving their practical understanding of scientific concepts by 87%.",
      "Prepared and maintained laboratory equipment, ensuring a safe and efficient learning environment.",
      "Developed and implemented lab activities and projects, increasing student engagement and participation in STEM subjects.",
      "Provided one-on-one support to students during lab sessions, helping them to troubleshoot and solve complex problems.",
      "Coordinated with teaching staff to integrate lab activities with the overall curriculum, enhancing the coherence and effectiveness of the educational program.",
      "Managed inventory and ordered lab supplies, maintaining an optimal stock level and ensuring the availability of necessary materials.",
      "Compiled and analyzed lab data, providing insights that contributed to the refinement of teaching methods and lab procedures."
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
      "Increased user efficiency by 16% through the integration of new UI/UX protocols based on customer feedback.",
      "Diagnosed and repaired sensitive microchips for Parks Flow Lab, enhancing device performance and reliability.",
      "Conducted annual maintenance checks on terminals, ensuring optimal operation and compliance with industry standards.",
      "Assisted in the development of new diagnostic tools, reducing the average time required for accurate diagnosis by approximately 2-3 weeks.",
      "Provided technical support to clients, resolving issues and improving customer satisfaction by 20%."
    ],
    "chapter": "hands-on"
  },
  {
    "title": "Technical Support and Media Relation Specialist",
    "company": "Ocean Heights Auto and Tire",
    "location": "Egg Harbor, New Jersey, United States",
    "startDate": "2021-09-01",
    "endDate": "2024-10-01",
    "responsibilities": [
      "Provide excellent customer support: Ensuring that customers receive timely and effective technical assistance and support, addressing their queries and concerns related to automotive products and services.",
      "Enhance customer satisfaction: Striving to exceed customer expectations by delivering high-quality technical support and media communications, resulting in increased customer satisfaction and loyalty.",
      "Increase brand visibility: Utilizing various media platforms and strategies to enhance the company's presence and reach, attracting new clients and strengthening the brand's reputation in the automotive industry.",
      "Manage media channels effectively: Maintaining and managing media platforms, including social media, websites, and blogs, to consistently engage with the audience, share relevant content, and foster positive relationships with customers and stakeholders.",
      "Foster positive media relations: Building strong relationships with media outlets, influencers, and journalists, ensuring positive media coverage and managing media inquiries efficiently to uphold a favorable brand image and reputation."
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
      "Conducted over 50 in-depth customer interviews with clients from industry leaders like Netflix, Amazon, and Dell, resulting in a 30% increase in the accuracy of software requirements documentation.",
      "Strategically planned and executed 10+ software development projects for prominent companies such as State Farm, Electronic Arts, and StubHub, delivering solutions that improved user satisfaction scores by 25%.",
      "Identified and implemented cutting-edge software solutions that reduced technological challenges by 40%, enhancing overall system performance for clients like Hard Rock, Outback Steakhouse, and VSCO.",
      "Led a cross-functional team of 5 developers, ensuring project requirements were met ahead of deadlines and under budget, which resulted in a 20% increase in team productivity and successful collaborations with companies like Dell and State Farm.",
      "Acted as the primary communication liaison between clients and the development team, ensuring clear and consistent updates. This improved client satisfaction ratings by 35% and strengthened relationships with vendors such as the Greater Atlantic City Chamber and the Garden State Film Festival."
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
      "Provided guidance and support to teaching assistants and tutors in working with disadvantaged communities.",
      "Collaborated with academy staff to develop effective teaching strategies and curricula tailored to student needs.",
      "Delivered ongoing training and development for teaching assistants and tutors, enhancing their skills and knowledge.",
      "Assisted in the recruitment and selection of new teaching assistants and tutors.",
      "Monitored and evaluated the performance of teaching assistants and tutors to ensure alignment with academic standards and goals.",
      "Developed and implemented administrative initiatives, including scheduling, resource management, and stakeholder communication, in collaboration with academy staff.",
      "Served as a liaison between the academy and external partners such as schools, community organizations, and volunteers.",
      "Organized and participated in events and activities that promote the academy's mission."
    ],
    "chapter": "shipping"
  },
  {
    "title": "Graduate Research Assistant for DoD",
    "company": "Stevens Institute of Technology",
    "location": "Hoboken, New Jersey, United States",
    "startDate": "2022-12-01",
    "endDate": "2023-08-01",
    "responsibilities": [
      "Led experiments on sustainable wastewater treatment technologies, improving nutrient removal efficiency by 15% and contributing to a Department of Defense-funded project.",
      "Operated and calibrated advanced lab instruments, including IC and HPLC, ensuring accurate data collection and analysis.",
      "Published findings in a peer-reviewed journal, showcasing the impact of the research on sustainable engineering practices.",
      "Collaborated with a team of 5 researchers, enhancing project outcomes through effective teamwork.",
      "Presented research at national conferences, increasing the visibility of the project."
    ],
    "chapter": "shipping"
  },
  {
    "title": "Systems Researcher for NASA",
    "company": "NASA",
    "location": "Hoboken, New Jersey, United States",
    "startDate": "2023-05-01",
    "endDate": "2023-09-01",
    "responsibilities": [
      "Developed a user-friendly graphical interface for NASA’s Earth Science Technology Office's NOS Testbed, completed in a record one-month timeframe.",
      "Conducted comprehensive user testing, incorporating feedback to enhance usability, resulting in a 40% increase in user satisfaction.",
      "Presented project outcomes to key stakeholders at NASA Headquarters, highlighting the interface's role in advancing Earth science missions.",
      "Coordinated with a multidisciplinary team, ensuring seamless integration of various project components.",
      "Authored technical documentation and user manuals, facilitating the effective use of the NOS Testbed interface."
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
      "Coordinate and manage program activities, including scheduling, resource management, and event planning, working with a staff of around 18 members.",
      "Assist in developing and distributing educational materials and program curricula, contributing to a 50% increase in student engagement and retention.",
      "Serve as a primary point of contact for over 100 students and parents, addressing inquiries and providing comprehensive information about the program.",
      "Support the recruitment, onboarding, and selection process of new participants, reviewing over 200 applications annually and coordinating interviews.",
      "Facilitate and promote the NSF-funded STEM PUSH initiative, ensuring program alignment with its goals and objectives, and contributing to a 15% increase in program funding.",
      "Manage and allocate an $8,000 discretionary budget, optimizing resource use and enhancing program effectiveness.",
      "Travel to and represent the program at annual conferences, showcasing the impact and success of the Art Harper Saturday Academy to national and international audiences.",
      "Monitor and evaluate program effectiveness through data analysis and feedback, compiling reports that demonstrate a 60% improvement in student performance and outcomes.",
      "Facilitate communication between program participants, staff, and external partners, ensuring timely and accurate information exchange.",
      "Organize and participate in over 20 events and activities annually that promote the academy and its mission, leading to a 40% increase in community involvement and support."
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
      "Manage and supervise undergraduate laboratory course, ensuring alignment with course objectives.",
      "Plan, execute, and monitor lab projects, providing hands-on support and ensuring project milestones are met.",
      "Utilize advanced lab equipment, including oscilloscopes, signal generators, and multimeters, to conduct and oversee experiments.",
      "Develop and refine lab curricula in collaboration with faculty, integrating new methods and technologies.",
      "Provide one-on-one and group assistance to students, offering feedback on lab work and reports.",
      "Ensure compliance with safety regulations and maintain a safe laboratory environment.",
      "Oversee the maintenance and calibration of lab equipment to ensure all tools and instruments are in proper working order."
    ],
    "chapter": "research"
  }
];

export const projects: Project[] = [
  {
    "title": "this.Site",
    "subtitle": "React",
    "description": "This site was built using React and Tailwind CSS. It is hosted on Netlify.",
    "link": "https://github.com/cconway1-stevens/my-portfolio",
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
    "title": "DocuTransform",
    "subtitle": "Streamlit",
    "description": "A versatile file conversion tool utilizing Streamlit for seamless transformation of text files into Markdown, Word, PDF, and RTF formats. Featuring LaTeX-like equation formatting and dynamic image placeholder replacement.",
    "link": "https://github.com/cconway1-stevens/chat-helper",
    "image": "docutransform",
    "alt": "Title card reading DocuTransform over an illustrated desk with a notebook, coffee and keyboard."
  },
  {
    "title": "PenguinAI",
    "subtitle": "TensorFlow & AI/ML",
    "description": "A cutting-edge AI/ML project that leverages TensorFlow to classify penguin species with high accuracy. This project involves custom training loops, neural network optimization, and advanced data preprocessing techniques. Skills acquired include deep learning, model evaluation, and predictive analytics, showcasing proficiency in building and deploying sophisticated machine learning models.",
    "link": "https://github.com/cconway1-stevens/AI",
    "image": "penguinai",
    "alt": "Line drawing of a penguin with AI written on its belly, surrounded by a network diagram."
  }
];

export const skills: SkillGroup[] = [
  {
    "name": "Front-end Development",
    "tags": [
      "HTML",
      "CSS",
      "JavaScript",
      "React",
      "Vue",
      "Angular",
      "Tailwind CSS"
    ]
  },
  {
    "name": "Back-end Development",
    "tags": [
      "Node.js",
      "Python",
      "Ruby on Rails",
      "PHP",
      "Django",
      "Flask",
      "Firebase"
    ]
  },
  {
    "name": "Software Development",
    "tags": [
      "SolidWorks",
      "Arduino",
      "AutoCAD",
      "Microsoft Office (Word, PowerPoint, Excel, Visio)",
      "LabVIEW",
      "C#",
      "C++",
      "Java",
      "MATLAB",
      "Python",
      "HTML",
      "React",
      "Swift",
      "Git (GitHub/GitLab/SVN)",
      "Docker",
      "Kubernetes",
      "Jenkins",
      "CI/CD"
    ]
  },
  {
    "name": "Project Management",
    "tags": [
      "Client Liaison",
      "Requirements Gathering",
      "Budgeting",
      "Incident Reporting",
      "Maintenance Requests",
      "Room Transfers",
      "Interview Facilitation",
      "Agile",
      "Scrum",
      "Kanban"
    ]
  },
  {
    "name": "UI/UX Design",
    "tags": [
      "Figma",
      "Consumer Interviews",
      "Design Presentations",
      "Sketch",
      "Adobe XD"
    ]
  },
  {
    "name": "Research",
    "tags": [
      "Experimentation",
      "Data Recording & Processing",
      "Lab Instrument Calibration & Operation",
      "Statistical Analysis",
      "Survey Design"
    ]
  },
  {
    "name": "Teaching and Mentoring",
    "tags": [
      "Material Development",
      "Feedback Provision",
      "Guest Lecture Assistance",
      "Workshop Facilitation",
      "Peer Tutoring"
    ]
  },
  {
    "name": "Interpersonal Skills",
    "tags": [
      "Relationship Building",
      "Counseling",
      "Diversity & Inclusion Program Development",
      "Conflict Resolution"
    ]
  },
  {
    "name": "Data Analysis and Machine Learning",
    "tags": [
      "Pandas",
      "NumPy",
      "SciPy",
      "Matplotlib",
      "TensorFlow",
      "Keras",
      "PyTorch",
      "scikit-learn",
      "OpenCV",
      "NLTK",
      "Hugging Face",
      "Transformers",
      "Computer Vision",
      "Natural Language Processing",
      "Deep Learning",
      "Neural Networks"
    ]
  },
  {
    "name": "Audio Editing",
    "tags": [
      "Audacity",
      "Adobe Audition"
    ]
  },
  {
    "name": "Accounting Software",
    "tags": [
      "QuickBooks Pro",
      "BookWorks",
      "Xero"
    ]
  },
  {
    "name": "Document Editing and Creation",
    "tags": [
      "Adobe Acrobat Suite",
      "Microsoft Word",
      "Google Docs"
    ]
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
    'Software engineer on POP, the Proxy Offload Program, a supplemental data feed to the FAA\'s System Wide Information Management (SWIM) network.',
    'Joined P17 as a software engineer in October 2024, was promoted to team lead in 2025 and became Task Lead in October 2026.',
    'As Task Lead I manage the task order and the team of about 15, from budget and staffing through technical delivery, while keeping my engineering duties.',
    'Our data serves key stakeholders including ABACUS and CountOps, the FAA systems that count and validate air traffic.',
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
