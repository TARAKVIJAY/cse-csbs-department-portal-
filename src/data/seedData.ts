import { PortalData, QuickActionLink, StartupPopupConfig } from "@/types/portal";

export const DEFAULT_STARTUP_POPUP: StartupPopupConfig = {
  enabled: false,
  contentMode: "both",
  badgeText: "Important Department Notice",
  title: "Welcome to CSE & CSBS Department Portal",
  message:
    "Check updated Even Semester timetables, unit-wise study notes, old question papers, and the Academic Holiday Calendar.",
  imageUrl: "",
  actionLabel: "Explore Timetable & Notes",
  actionUrl: "/timetable",
};

export const DEFAULT_SECTIONS_BY_YEAR: Record<string, string[]> = {
  "1": ["CSE-A", "CSE-B", "CSE-C", "CSE-D", "CSE-E", "CSBS"],
  "2": ["CSE-A", "CSE-B", "CSE-C", "CSE-D", "CSBS"],
  "3": ["CSE-A", "CSE-B", "CSE-C", "CSE-D", "CSBS"],
  "4": ["CSE-A", "CSE-B", "CSE-C", "CSE-D", "CSBS"],
};

export const DEFAULT_QUICK_LINKS: QuickActionLink[] = [
  {
    id: "qlink-1",
    title: "Submit Notes & Question Papers",
    description:
      "Upload or share unit-wise notes, lab manuals, and previous question papers via Google Form.",
    url: "https://docs.google.com/forms/",
  },
  {
    id: "qlink-2",
    title: "Submit Announcement / Notice",
    description:
      "Send a new department circular, coding contest update, or notice board request via Google Form.",
    url: "https://docs.google.com/forms/",
  },
];

export const SEED_DATA: PortalData = {
  settings: {
    id: "dept-cse-csbs-main",
    departmentName: "Department of Computer Science & Engineering (CSE & CSBS)",
    shortName: "CSE & CSBS",
    collegeName: "VNR VJIET — CSE & CSBS Hub",
    tagline:
      "Advancing Software Engineering, AI Systems, Data Privacy & Business-Driven Computing",
    cseIntro:
      "The Department of Computer Science & Engineering (CSE) at VNR VJIET builds strong theoretical foundations in algorithms, operating systems, databases, computer architecture, and distributed cloud systems—empowering students to architect scalable software and AI-powered solutions.",
    csbsIntro:
      "Designed in collaboration with TCS, the Computer Science & Business Systems (CSBS) program integrates core computer science with financial analytics, enterprise management, information security, and product innovation for next-generation technology leaders.",
    csbsHighlights: [
      "Data Structures, Algorithms & System Design",
      "AI, Machine Learning & Data Science",
      "TCS-Aligned CSBS Business & Enterprise Systems",
      "Full-Stack Cloud, Security & Competitive Coding",
    ],
    hodName: "Dr. Vadlana Baby",
    hodDesignation: "Associate Professor & Head of Department (CSE & CSBS)",
    hodQualification:
      "Ph.D. (CSE — Privacy Preserving Data Mining), M.Tech (CSE), B.Tech (CSE)",
    hodExperience: "25+ Years in Teaching, Research & Academic Administration",
    hodPhotoUrl: "/images/hod-avatar.svg",
    hodMessage:
      "Welcome to the combined CSE & CSBS Department Portal. Our goal is to foster algorithmic thinking, ethical software engineering, and industry-ready business computing skills—giving every student streamlined access to timetables, curated notes, previous question papers, and attendance planning.",
    hodAchievements: [
      "Published 35+ research papers in reputed international journals & conferences",
      "Holds multiple published patents in intelligent health monitoring & predictive systems",
      "Leads Board of Studies (BoS), DAC, DDC & NBA accreditation initiatives",
      "Faculty In-charge for Turing Hut Coding Club & CSI Student Branch Chapter",
    ],
    contactEmail: "csehead@vnrvjiet.in",
    blockLocation: "CSE & CSBS Block — VNR VJIET, Bachupally, Hyderabad",
    quickLinks: DEFAULT_QUICK_LINKS,
    sectionsByYear: DEFAULT_SECTIONS_BY_YEAR,
    startupPopup: DEFAULT_STARTUP_POPUP,
  },

  notices: [
    {
      id: "notice-1",
      title: "Even Semester Mid-I Examination Schedule Released",
      category: "Exam",
      description:
        "Mid-I internal examinations for II, III & IV Year CSE (A–D) and CSBS will commence next month. Check subject-wise old question papers and unit notes in the Timetable hub.",
      date: "2026-12-06",
      isPinned: true,
    },
    {
      id: "notice-2",
      title: "CSBS Enterprise Cloud & Business Analytics Hackathon",
      category: "CSBS",
      description:
        "Department hackathon hosted by Turing Hut & CSI Chapter on full-stack product engineering and business intelligence. Open to all CSE & CSBS sections.",
      date: "2026-12-04",
      isPinned: true,
    },
    {
      id: "notice-3",
      title: "75% Attendance Review & 1st/3rd Saturday Working Reminder",
      category: "General",
      description:
        "Students are reminded that 1st and 3rd Saturdays are regular working days (2nd & 4th Saturdays are holidays). Use the Attendance Calculator to track 75% & 65% thresholds.",
      date: "2026-12-01",
      isPinned: false,
    },
    {
      id: "notice-4",
      title: "Sankranti & Semester Academic Calendar Updated",
      category: "Holiday",
      description:
        "Official holiday dates through the Last Working Day (27 Mar 2027) are updated in the Academic Calendar and automatically synced with the Attendance Calculator.",
      date: "2026-11-28",
      isPinned: false,
    },
  ],

  calendar: {
    id: "cal-2026-even",
    academicYear: "2026–2027",
    semesterType: "Even",
    semesterStartDate: "2026-11-16",
    lastWorkingDay: "2027-03-27",
    workingSaturdays: [1, 3],
    holidays: [
      { id: "hol-1", date: "2026-12-25", title: "Christmas", type: "Public" },
      { id: "hol-2", date: "2027-01-01", title: "New Year's Day", type: "College" },
      { id: "hol-3", date: "2027-01-13", title: "Bhogi Festival", type: "Public" },
      { id: "hol-4", date: "2027-01-14", title: "Makara Sankranti", type: "Public" },
      { id: "hol-5", date: "2027-01-15", title: "Kanuma Festival", type: "Public" },
      { id: "hol-6", date: "2027-01-26", title: "Republic Day", type: "Public" },
      { id: "hol-7", date: "2027-02-15", title: "Maha Shivaratri", type: "Public" },
      { id: "hol-8", date: "2027-03-04", title: "Holi Festival", type: "Public" },
      { id: "hol-9", date: "2027-03-20", title: "Ugadi (Telugu New Year)", type: "Public" },
    ],
  },

  faculty: [
    {
      id: "fac-1",
      name: "Dr. Vadlana Baby",
      designation: "Associate Professor & HOD",
      photoUrl: "/images/hod-avatar.svg",
      qualification: "Ph.D. (CSE), M.Tech (CSE), B.Tech (CSE)",
      specialization:
        "Privacy-Preserving Data Mining, Health Informatics & Machine Learning",
      experienceYears: 25,
      email: "csehead@vnrvjiet.in",
      cabinNo: "C-201 (HOD Chamber)",
      bio: "Dr. Vadlana Baby heads the Department of CSE & CSBS at VNR VJIET with over 25 years of experience in teaching, privacy-preserving data mining research, and academic leadership.",
      education: [
        "Ph.D. in Computer Science & Engineering (Privacy Preserving Data Mining)",
        "M.Tech in Computer Science & Engineering",
        "B.Tech in Computer Science & Engineering",
      ],
      publications: [
        "Privacy-Preserving Association Rule Mining Frameworks — International Journal of Data Security",
        "Intelligent Health Monitoring & Predictive Analytics Systems — Published Patents & IEEE Conferences",
      ],
      dealing: [
        { subjectCode: "25PC2CS201", subjectName: "Operating Systems", year: 2, section: "CSE-A" },
        { subjectCode: "22PE1CB404", subjectName: "Information Security & Governance", year: 4, section: "CSBS" },
      ],
    },
    {
      id: "fac-2",
      name: "Dr. Srinivas Rao K.",
      designation: "Professor",
      photoUrl: "/images/fac-male-2.svg",
      qualification: "Ph.D. (Computer Science), M.Tech",
      specialization: "Design & Analysis of Algorithms, Distributed Systems & Cloud",
      experienceYears: 17,
      email: "srinivas.cse@vnrvjiet.in",
      cabinNo: "C-208",
      bio: "Dr. Srinivas Rao specializes in graph algorithms, parallel computing, and cloud-native architectures, mentoring competitive programming teams.",
      education: [
        "Ph.D. in Computer Science & Engineering — Osmania University",
        "M.Tech in Computer Science — NIT Warangal",
        "B.Tech in CSE",
      ],
      publications: [
        "Dynamic Load Balancing in Multi-Tenant Kubernetes Clusters — IEEE Cloud",
      ],
      dealing: [
        { subjectCode: "25PC2IT201", subjectName: "Design & Analysis of Algorithms", year: 2, section: "CSE-A" },
        { subjectCode: "25PC2IT201", subjectName: "Design & Analysis of Algorithms", year: 2, section: "CSE-B" },
        { subjectCode: "22PC1CB401", subjectName: "Cloud & Enterprise Computing", year: 4, section: "CSBS" },
      ],
    },
    {
      id: "fac-3",
      name: "Dr. Priya Deshmukh",
      designation: "Associate Professor",
      photoUrl: "/images/fac-female-1.svg",
      qualification: "Ph.D. (AI & Data Science), M.Tech",
      specialization: "Machine Learning, Deep Learning & Business Analytics",
      experienceYears: 13,
      email: "priya.csbs@vnrvjiet.in",
      cabinNo: "C-214",
      bio: "Dr. Priya Deshmukh coordinates AI/ML and CSBS analytics tracks, guiding industry-sponsored capstone projects in predictive modeling.",
      education: [
        "Ph.D. in Artificial Intelligence — IIIT Hyderabad",
        "M.Tech in Software Engineering",
        "B.E. in Computer Science",
      ],
      publications: [
        "Explainable Transformer Models for Financial Risk Scoring — Springer AI",
      ],
      dealing: [
        { subjectCode: "22PC2AM402", subjectName: "Deep Learning & Cognitive Systems", year: 4, section: "CSBS" },
        { subjectCode: "CS301", subjectName: "Machine Learning", year: 3, section: "CSE-A" },
      ],
    },
    {
      id: "fac-4",
      name: "Prof. Karthik Varma",
      designation: "Assistant Professor",
      photoUrl: "/images/fac-male-1.svg",
      qualification: "M.Tech (CSE), (Ph.D.)",
      specialization: "Full-Stack Web Engineering, DBMS & DevOps",
      experienceYears: 9,
      email: "karthik.cse@vnrvjiet.in",
      cabinNo: "C-219",
      bio: "Prof. Karthik Varma leads the Full-Stack & Database Systems Lab and mentors student teams for Smart India Hackathon.",
      education: [
        "Pursuing Ph.D. in Cloud-Native Microservices",
        "M.Tech in Computer Science & Engineering — JNTU Hyderabad",
        "B.Tech in CSE",
      ],
      publications: [
        "Zero-Downtime Schema Migrations in Distributed SQL Engines — IEEE Access",
      ],
      dealing: [
        { subjectCode: "25PC2CS202", subjectName: "Software Engineering & Web Tech", year: 2, section: "CSE-A" },
        { subjectCode: "25SD5CS201", subjectName: "Full-Stack Skill Development Lab", year: 2, section: "CSE-A" },
      ],
    },
    {
      id: "fac-5",
      name: "Prof. Meenakshi Iyer",
      designation: "Assistant Professor",
      photoUrl: "/images/fac-female-2.svg",
      qualification: "M.Tech (CSBS & Management Systems)",
      specialization: "IT Project Management, Enterprise Architecture & Financial Modeling",
      experienceYears: 8,
      email: "meenakshi.csbs@vnrvjiet.in",
      cabinNo: "C-222",
      bio: "Prof. Meenakshi Iyer bridges software engineering with business strategy, teaching CSBS core management and analytics courses.",
      education: [
        "M.Tech in Computer Science & Business Systems",
        "MBA (Technology Management)",
        "B.Tech in Information Technology",
      ],
      publications: [
        "Agile Governance Metrics for FinTech Product Teams — ACM SIGSOFT",
      ],
      dealing: [
        { subjectCode: "22HS1MG401", subjectName: "IT Project Management & Strategy", year: 4, section: "CSBS" },
        { subjectCode: "25HS1MG201", subjectName: "Engineering Economics & Accountancy", year: 2, section: "CSE-A" },
      ],
    },
  ],

  subjects: [
    // Year 1 (Common CSE A-E & CSBS starter subjects — editable in /admin)
    {
      id: "sub-cs101",
      code: "25ES1CS101",
      name: "Programming for Problem Solving (C)",
      shortName: "PPS",
      year: 1,
      semester: 1,
      subjectType: "Theory",
      credits: 4,
      program: "Common",
      description:
        "Problem solving, C syntax, arrays, pointers, structures, file handling, and foundational algorithmic thinking.",
    },
    {
      id: "sub-cs102",
      code: "25PC2CS102",
      name: "Python Programming & Data Structures",
      shortName: "Python & DS",
      year: 1,
      semester: 2,
      subjectType: "Theory",
      credits: 4,
      program: "Common",
      description:
        "Python scripting, OOP basics, stacks, queues, linked lists, trees, and searching/sorting algorithms.",
    },
    {
      id: "sub-cs151",
      code: "25ES2CS151",
      name: "Programming & Problem Solving Lab",
      shortName: "PPS Lab",
      year: 1,
      semester: 2,
      subjectType: "Lab",
      credits: 2,
      program: "Common",
      description:
        "Hands-on coding practice in C and Python covering recursion, pointers, files, and linear data structures.",
    },

    // Year 2 CSE & CSBS (Codes from subject names.txt — editable in /admin)
    {
      id: "sub-25pc1cs201",
      code: "25PC1CS201",
      name: "Data Structures & Algorithms",
      shortName: "DSA",
      year: 2,
      semester: 3,
      subjectType: "Theory",
      credits: 4,
      program: "CSE",
      description:
        "Trees, AVL/B-Trees, graphs, hashing, priority queues, and asymptotic complexity analysis.",
    },
    {
      id: "sub-25pc1it201",
      code: "25PC1IT201",
      name: "Discrete Mathematics & Logic",
      shortName: "DM",
      year: 2,
      semester: 3,
      subjectType: "Theory",
      credits: 3,
      program: "CSE",
      description:
        "Propositional/predicate logic, combinatorics, recurrence relations, algebraic structures, and graph theory.",
    },
    {
      id: "sub-25pc1cs202",
      code: "25PC1CS202",
      name: "Object Oriented Programming through Java",
      shortName: "OOP Java",
      year: 2,
      semester: 3,
      subjectType: "Theory",
      credits: 3,
      program: "CSE",
      description:
        "Classes, inheritance, polymorphism, exception handling, collections framework, multithreading, and JavaFX/JDBC.",
    },
    {
      id: "sub-25pc1it208",
      code: "25PC1IT208",
      name: "Database Management Systems",
      shortName: "DBMS",
      year: 2,
      semester: 3,
      subjectType: "Theory",
      credits: 3,
      program: "CSE",
      description:
        "ER modeling, relational algebra, SQL queries, normalization, transactions, concurrency control, and indexing.",
    },
    {
      id: "sub-25pc1cs204",
      code: "25PC1CS204",
      name: "Computer Organization & Architecture",
      shortName: "COA",
      year: 2,
      semester: 3,
      subjectType: "Theory",
      credits: 3,
      program: "CSE",
      description:
        "Instruction set architecture, ALU design, pipelining, cache memory hierarchy, and I/O organization.",
    },
    {
      id: "sub-25hs1mg201",
      code: "25HS1MG201",
      name: "Engineering Economics & Accountancy",
      shortName: "EEA",
      year: 2,
      semester: 3,
      subjectType: "Theory",
      credits: 3,
      program: "Common",
      description:
        "Microeconomics, demand forecasting, cost-benefit analysis, financial statements, and capital budgeting.",
    },
    {
      id: "sub-25pc2cs201",
      code: "25PC2CS201",
      name: "Operating Systems",
      shortName: "OS",
      year: 2,
      semester: 4,
      subjectType: "Theory",
      credits: 4,
      program: "Common",
      description:
        "Process scheduling, CPU synchronization, deadlocks, virtual memory paging, and Linux file systems.",
    },
    {
      id: "sub-25pc2it201",
      code: "25PC2IT201",
      name: "Design & Analysis of Algorithms",
      shortName: "DAA",
      year: 2,
      semester: 4,
      subjectType: "Theory",
      credits: 4,
      program: "Common",
      description:
        "Divide & conquer, greedy algorithms, dynamic programming, backtracking, branch & bound, and NP-completeness.",
    },
    {
      id: "sub-25pc2cs202",
      code: "25PC2CS202",
      name: "Software Engineering & Web Technologies",
      shortName: "SE & WT",
      year: 2,
      semester: 4,
      subjectType: "Theory",
      credits: 3,
      program: "CSE",
      description:
        "SDLC & Agile methodologies, UML modeling, testing strategies, React/REST fundamentals, and full-stack architecture.",
    },
    {
      id: "sub-25sd5cs201",
      code: "25SD5CS201",
      name: "Full-Stack Skill Development Lab",
      shortName: "Skill Lab",
      year: 2,
      semester: 4,
      subjectType: "Lab",
      credits: 2,
      program: "Common",
      description:
        "3-hour practical lab: Git workflows, TypeScript/React UI, REST APIs, and relational database integration.",
    },
    {
      id: "sub-25mn6hs102",
      code: "25MN6HS102",
      name: "Universal Human Values & Ethics",
      shortName: "UHV",
      year: 2,
      semester: 4,
      subjectType: "Theory",
      credits: 0,
      program: "Common",
      description:
        "Mandatory non-credit course on professional ethics, holistic harmony, and social responsibility.",
    },

    // Year 3 CSE & CSBS
    {
      id: "sub-cs301",
      code: "CS301",
      name: "Machine Learning",
      shortName: "ML",
      year: 3,
      semester: 6,
      subjectType: "Theory",
      credits: 4,
      program: "Common",
      description:
        "Supervised & unsupervised learning, regression, SVMs, decision trees, ensembles, and model evaluation.",
    },
    {
      id: "sub-cs302",
      code: "CS302",
      name: "Computer Networks",
      shortName: "CN",
      year: 3,
      semester: 6,
      subjectType: "Theory",
      credits: 4,
      program: "Common",
      description:
        "OSI & TCP/IP layers, routing protocols, congestion control, DNS, HTTP/TLS, and socket programming.",
    },
    {
      id: "sub-cs351",
      code: "CS351",
      name: "Machine Learning & Networks Lab",
      shortName: "ML & CN Lab",
      year: 3,
      semester: 6,
      subjectType: "Lab",
      credits: 2,
      program: "Common",
      description:
        "Scikit-learn pipelines, feature engineering, Wireshark packet analysis, and TCP/UDP socket labs.",
    },

    // Year 4 CSBS (Codes from subject names.txt — editable in /admin)
    {
      id: "sub-22pc1cb401",
      code: "22PC1CB401",
      name: "Cloud & Enterprise Computing",
      shortName: "Cloud",
      year: 4,
      semester: 7,
      subjectType: "Theory",
      credits: 3,
      program: "CSBS",
      description:
        "Virtualization, containers, Kubernetes orchestration, cloud service models, and enterprise scalability.",
    },
    {
      id: "sub-22hs1mg401",
      code: "22HS1MG401",
      name: "IT Project Management & Strategy",
      shortName: "ITPM",
      year: 4,
      semester: 7,
      subjectType: "Theory",
      credits: 3,
      program: "CSBS",
      description:
        "Software project estimation, Agile/Scrum governance, risk management, and technology ROI.",
    },
    {
      id: "sub-22pe1cb402",
      code: "22PE1CB402",
      name: "Business Intelligence & Data Warehousing",
      shortName: "BI & DW",
      year: 4,
      semester: 7,
      subjectType: "Theory",
      credits: 3,
      program: "CSBS",
      description:
        "Star/snowflake schemas, ETL pipelines, OLAP cubes, KPI dashboards, and decision-support analytics.",
    },
    {
      id: "sub-22pe1cb404",
      code: "22PE1CB404",
      name: "Information Security & Risk Governance",
      shortName: "InfoSec",
      year: 4,
      semester: 7,
      subjectType: "Theory",
      credits: 3,
      program: "CSBS",
      description:
        "Applied cryptography, OWASP security, IAM, ISO 27001 compliance, and enterprise cyber risk.",
    },
    {
      id: "sub-22oe1cb402",
      code: "22OE1CB402",
      name: "Digital Marketing & Product Analytics",
      shortName: "Product Analytics",
      year: 4,
      semester: 7,
      subjectType: "Theory",
      credits: 3,
      program: "CSBS",
      description:
        "Funnel metrics, A/B experimentation, SEO/SEM analytics, and data-driven SaaS product growth.",
    },
    {
      id: "sub-22pc2cb401",
      code: "22PC2CB401",
      name: "Service-Oriented Architecture & Microservices",
      shortName: "Microservices",
      year: 4,
      semester: 8,
      subjectType: "Theory",
      credits: 3,
      program: "CSBS",
      description:
        "REST/gRPC APIs, event-driven messaging, circuit breakers, API gateways, and observability.",
    },
    {
      id: "sub-22pc2am402",
      code: "22PC2AM402",
      name: "Deep Learning & Cognitive Systems",
      shortName: "Deep Learning",
      year: 4,
      semester: 8,
      subjectType: "Theory",
      credits: 3,
      program: "Common",
      description:
        "CNNs, RNNs/Transformers, attention mechanisms, generative AI basics, and PyTorch deployment.",
    },
    {
      id: "sub-22pw4cb401",
      code: "22PW4CB401",
      name: "Major Project & Industrial Internship",
      shortName: "Major Project",
      year: 4,
      semester: 8,
      subjectType: "Lab",
      credits: 6,
      program: "CSBS",
      description:
        "Capstone software/business systems project with industry mentorship, architecture review, and viva.",
    },
  ],

  resources: [
    {
      id: "res-1",
      subjectId: "sub-25pc2cs201",
      category: "note",
      title: "Unit 1 & 2: Process States, CPU Scheduling & Synchronization",
      unitOrYear: "Unit 1–2",
      platformOrType: "PDF Notes",
      url: "https://nptel.ac.in/courses/106105214",
      uploadedAt: "2026-11-20",
    },
    {
      id: "res-2",
      subjectId: "sub-25pc2cs201",
      category: "old_paper",
      title: "Operating Systems — End Semester Question Paper",
      unitOrYear: "May 2025",
      platformOrType: "End Sem",
      url: "https://nptel.ac.in/courses/106105214",
      uploadedAt: "2026-11-18",
    },
    {
      id: "res-3",
      subjectId: "sub-25pc2cs201",
      category: "digital_resource",
      title: "NPTEL Operating Systems — IIT Madras Lecture Series",
      unitOrYear: "Full Playlist",
      platformOrType: "YouTube / NPTEL",
      url: "https://www.youtube.com/results?search_query=NPTEL+Operating+Systems+IIT+Madras",
      uploadedAt: "2026-11-16",
    },
    {
      id: "res-4",
      subjectId: "sub-25pc2it201",
      category: "note",
      title: "Unit 1–3: Asymptotics, Greedy & Dynamic Programming Notes",
      unitOrYear: "Unit 1–3",
      platformOrType: "PDF Notes",
      url: "https://nptel.ac.in/courses/106106131",
      uploadedAt: "2026-11-22",
    },
    {
      id: "res-5",
      subjectId: "sub-25pc2it201",
      category: "digital_resource",
      title: "Abdul Bari — Algorithms Complete Playlist",
      unitOrYear: "Full Playlist",
      platformOrType: "YouTube",
      url: "https://www.youtube.com/results?search_query=Abdul+Bari+Algorithms",
      uploadedAt: "2026-11-16",
    },
    {
      id: "res-6",
      subjectId: "sub-25pc1cs201",
      category: "digital_resource",
      title: "MIT OCW 6.006 — Introduction to Algorithms",
      unitOrYear: "MIT OCW",
      platformOrType: "Web / Video",
      url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/",
      uploadedAt: "2026-11-16",
    },
    {
      id: "res-7",
      subjectId: "sub-22pc2am402",
      category: "digital_resource",
      title: "Stanford CS231n — Deep Learning for Vision & Transformers",
      unitOrYear: "Full Course",
      platformOrType: "YouTube",
      url: "https://www.youtube.com/results?search_query=Stanford+CS231n+Deep+Learning",
      uploadedAt: "2026-11-16",
    },
  ],

  timetables: [
    // Year 2 CSE-A (Even Sem 4)
    { id: "tt-2a-1", year: 2, semester: 4, section: "CSE-A", day: "Mon", periodLabel: "P1", startTime: "09:00", endTime: "10:00", periodHours: 1, slotType: "Theory", subjectId: "sub-25pc2cs201", facultyId: "fac-1", roomNo: "C-301" },
    { id: "tt-2a-2", year: 2, semester: 4, section: "CSE-A", day: "Mon", periodLabel: "P2", startTime: "10:00", endTime: "11:00", periodHours: 1, slotType: "Theory", subjectId: "sub-25pc2it201", facultyId: "fac-2", roomNo: "C-301" },
    { id: "tt-2a-3", year: 2, semester: 4, section: "CSE-A", day: "Mon", periodLabel: "P3", startTime: "11:15", endTime: "12:15", periodHours: 1, slotType: "Theory", subjectId: "sub-25pc2cs202", facultyId: "fac-4", roomNo: "C-301" },
    { id: "tt-2a-4", year: 2, semester: 4, section: "CSE-A", day: "Mon", periodLabel: "P4", startTime: "12:15", endTime: "13:15", periodHours: 1, slotType: "Theory", subjectId: "sub-25mn6hs102", facultyId: "fac-5", roomNo: "C-301" },
    { id: "tt-2a-5", year: 2, semester: 4, section: "CSE-A", day: "Mon", periodLabel: "P5–P7 (3hr Lab)", startTime: "14:00", endTime: "17:00", periodHours: 3, slotType: "Lab", subjectId: "sub-25sd5cs201", facultyId: "fac-4", roomNo: "C-204 (Full-Stack Lab)" },

    { id: "tt-2a-6", year: 2, semester: 4, section: "CSE-A", day: "Tue", periodLabel: "P1", startTime: "09:00", endTime: "10:00", periodHours: 1, slotType: "Theory", subjectId: "sub-25pc2it201", facultyId: "fac-2", roomNo: "C-301" },
    { id: "tt-2a-7", year: 2, semester: 4, section: "CSE-A", day: "Tue", periodLabel: "P2", startTime: "10:00", endTime: "11:00", periodHours: 1, slotType: "Theory", subjectId: "sub-25pc2cs201", facultyId: "fac-1", roomNo: "C-301" },
    { id: "tt-2a-8", year: 2, semester: 4, section: "CSE-A", day: "Tue", periodLabel: "P3", startTime: "11:15", endTime: "12:15", periodHours: 1, slotType: "Theory", subjectId: "sub-25pc2cs202", facultyId: "fac-4", roomNo: "C-301" },

    { id: "tt-2a-9", year: 2, semester: 4, section: "CSE-A", day: "Wed", periodLabel: "P1", startTime: "09:00", endTime: "10:00", periodHours: 1, slotType: "Theory", subjectId: "sub-25pc2cs202", facultyId: "fac-4", roomNo: "C-301" },
    { id: "tt-2a-10", year: 2, semester: 4, section: "CSE-A", day: "Wed", periodLabel: "P2", startTime: "10:00", endTime: "11:00", periodHours: 1, slotType: "Theory", subjectId: "sub-25pc2cs201", facultyId: "fac-1", roomNo: "C-301" },
    { id: "tt-2a-11", year: 2, semester: 4, section: "CSE-A", day: "Wed", periodLabel: "P3", startTime: "11:15", endTime: "12:15", periodHours: 1, slotType: "Theory", subjectId: "sub-25pc2it201", facultyId: "fac-2", roomNo: "C-301" },

    { id: "tt-2a-12", year: 2, semester: 4, section: "CSE-A", day: "Thu", periodLabel: "P1", startTime: "09:00", endTime: "10:00", periodHours: 1, slotType: "Theory", subjectId: "sub-25pc2cs201", facultyId: "fac-1", roomNo: "C-301" },
    { id: "tt-2a-13", year: 2, semester: 4, section: "CSE-A", day: "Thu", periodLabel: "P2", startTime: "10:00", endTime: "11:00", periodHours: 1, slotType: "Theory", subjectId: "sub-25pc2it201", facultyId: "fac-2", roomNo: "C-301" },

    { id: "tt-2a-14", year: 2, semester: 4, section: "CSE-A", day: "Fri", periodLabel: "P1", startTime: "09:00", endTime: "10:00", periodHours: 1, slotType: "Theory", subjectId: "sub-25pc2cs202", facultyId: "fac-4", roomNo: "C-301" },
    { id: "tt-2a-15", year: 2, semester: 4, section: "CSE-A", day: "Fri", periodLabel: "P2", startTime: "10:00", endTime: "11:00", periodHours: 1, slotType: "Theory", subjectId: "sub-25pc2cs201", facultyId: "fac-1", roomNo: "C-301" },

    { id: "tt-2a-16", year: 2, semester: 4, section: "CSE-A", day: "Sat", periodLabel: "P1", startTime: "09:00", endTime: "10:00", periodHours: 1, slotType: "Theory", subjectId: "sub-25pc2it201", facultyId: "fac-2", roomNo: "C-301" },

    // Year 2 CSE-B
    { id: "tt-2b-1", year: 2, semester: 4, section: "CSE-B", day: "Mon", periodLabel: "P1", startTime: "09:00", endTime: "10:00", periodHours: 1, slotType: "Theory", subjectId: "sub-25pc2it201", facultyId: "fac-2", roomNo: "C-302" },
    { id: "tt-2b-2", year: 2, semester: 4, section: "CSE-B", day: "Mon", periodLabel: "P2", startTime: "10:00", endTime: "11:00", periodHours: 1, slotType: "Theory", subjectId: "sub-25pc2cs201", facultyId: "fac-1", roomNo: "C-302" },
    { id: "tt-2b-3", year: 2, semester: 4, section: "CSE-B", day: "Tue", periodLabel: "P1–P3 (3hr Lab)", startTime: "09:00", endTime: "12:00", periodHours: 3, slotType: "Lab", subjectId: "sub-25sd5cs201", facultyId: "fac-4", roomNo: "C-204 (Full-Stack Lab)" },

    // Year 1 CSE-A
    { id: "tt-1a-1", year: 1, semester: 2, section: "CSE-A", day: "Mon", periodLabel: "P1", startTime: "09:00", endTime: "10:00", periodHours: 1, slotType: "Theory", subjectId: "sub-cs102", facultyId: "fac-4", roomNo: "C-101" },
    { id: "tt-1a-2", year: 1, semester: 2, section: "CSE-A", day: "Wed", periodLabel: "P4–P5 (2hr Lab)", startTime: "14:00", endTime: "16:00", periodHours: 2, slotType: "Lab", subjectId: "sub-cs151", facultyId: "fac-4", roomNo: "C-104 (Programming Lab)" },

    // Year 3 CSE-A
    { id: "tt-3a-1", year: 3, semester: 6, section: "CSE-A", day: "Mon", periodLabel: "P1", startTime: "09:00", endTime: "10:00", periodHours: 1, slotType: "Theory", subjectId: "sub-cs301", facultyId: "fac-3", roomNo: "C-401" },
    { id: "tt-3a-2", year: 3, semester: 6, section: "CSE-A", day: "Tue", periodLabel: "P1", startTime: "09:00", endTime: "10:00", periodHours: 1, slotType: "Theory", subjectId: "sub-cs302", facultyId: "fac-2", roomNo: "C-401" },
    { id: "tt-3a-3", year: 3, semester: 6, section: "CSE-A", day: "Thu", periodLabel: "P5–P7 (3hr Lab)", startTime: "14:00", endTime: "17:00", periodHours: 3, slotType: "Lab", subjectId: "sub-cs351", facultyId: "fac-3", roomNo: "C-305 (AI & ML Lab)" },

    // Year 4 CSBS
    { id: "tt-4cb-1", year: 4, semester: 8, section: "CSBS", day: "Mon", periodLabel: "P1", startTime: "09:00", endTime: "10:00", periodHours: 1, slotType: "Theory", subjectId: "sub-22pc2cb401", facultyId: "fac-2", roomNo: "C-405" },
    { id: "tt-4cb-2", year: 4, semester: 8, section: "CSBS", day: "Tue", periodLabel: "P1", startTime: "09:00", endTime: "10:00", periodHours: 1, slotType: "Theory", subjectId: "sub-22pc2am402", facultyId: "fac-3", roomNo: "C-405" },
    { id: "tt-4cb-3", year: 4, semester: 8, section: "CSBS", day: "Fri", periodLabel: "P5–P7 (3hr Lab)", startTime: "14:00", endTime: "17:00", periodHours: 3, slotType: "Lab", subjectId: "sub-22pw4cb401", facultyId: "fac-5", roomNo: "C-406 (CSBS Innovation Lab)" },
  ],

  labs: [
    {
      id: "lab-1",
      name: "Full-Stack & Cloud Engineering Laboratory",
      roomNo: "C-204",
      subjectCode: "25SD5CS201",
      subjectName: "Full-Stack Skill Development Lab",
      inchargeFacultyId: "fac-4",
      description:
        "Modern software development laboratory supporting Git workflows, TypeScript/React, Node.js, Docker containers, and PostgreSQL cloud backends.",
      softwareTools: ["VS Code", "Docker", "PostgreSQL", "Node.js", "Git"],
      equipment: [
        { id: "eq-1", name: "Developer Workstations", specs: "Intel i7 13th Gen, 32GB RAM, 1TB NVMe SSD", quantity: 60, purpose: "Full-Stack Web & Containerized Builds" },
        { id: "eq-2", name: "Dual 24-inch IPS Monitors", specs: "1080p Anti-Glare Displays", quantity: 60, purpose: "Code + Live Browser/DB Inspection" },
      ],
    },
    {
      id: "lab-2",
      name: "AI, Machine Learning & Deep Learning Lab",
      roomNo: "C-305",
      subjectCode: "CS351",
      subjectName: "Machine Learning & Networks Lab",
      inchargeFacultyId: "fac-3",
      description:
        "GPU-accelerated computing lab for training neural networks, NLP transformers, computer vision models, and high-throughput data mining.",
      softwareTools: ["PyTorch", "TensorFlow", "Scikit-Learn", "JupyterLab", "CUDA"],
      equipment: [
        { id: "eq-3", name: "NVIDIA RTX GPU Workstations", specs: "RTX 4080 16GB VRAM, 64GB RAM, Ubuntu", quantity: 30, purpose: "Deep Learning Model Training" },
        { id: "eq-4", name: "On-Premise AI Compute Server", specs: "Dual Xeon, 4x A100 GPUs, 256GB RAM", quantity: 2, purpose: "Capstone & Research Model Runs" },
      ],
    },
    {
      id: "lab-3",
      name: "CSBS Business Analytics & Enterprise Lab",
      roomNo: "C-406",
      subjectCode: "22PW4CB401",
      subjectName: "Major Project & Industrial Internship",
      inchargeFacultyId: "fac-5",
      description:
        "Specialized CSBS lab bridging data warehousing, BI visualization, enterprise cloud, and financial modeling simulations.",
      softwareTools: ["Power BI", "Tableau", "Python Pandas", "Apache Spark", "Kubernetes"],
      equipment: [
        { id: "eq-5", name: "Enterprise Analytics Terminals", specs: "Intel i7, 32GB RAM, Dual Display", quantity: 40, purpose: "BI Dashboards & Cloud Microservices" },
        { id: "eq-6", name: "Interactive Smart Collaboration Board", specs: "75-inch 4K Touch Display", quantity: 2, purpose: "CSBS Case Studies & Sprint Reviews" },
      ],
    },
    {
      id: "lab-4",
      name: "Core Programming & Data Structures Lab",
      roomNo: "C-104",
      subjectCode: "25ES2CS151",
      subjectName: "Programming & Problem Solving Lab",
      inchargeFacultyId: "fac-2",
      description:
        "First and second-year foundational coding lab for C, Python, Java, competitive programming, and Turing Hut coding assessments.",
      softwareTools: ["GCC / G++", "Python 3.12", "OpenJDK 21", "IntelliJ IDEA"],
      equipment: [
        { id: "eq-7", name: "Linux Desktop Terminals", specs: "Intel i5, 16GB RAM, Ubuntu 24.04 LTS", quantity: 66, purpose: "DSA & Competitive Coding Practice" },
      ],
    },
  ],
};
