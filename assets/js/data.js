// Portfolio defaults and fallback content. Set resumeGitHub to a public
// branch-based PDF link to sync from an independent GitHub repository.
window.SITE = {
  /* identity ------------------------------------------------------------- */
  name:      'Pratyush Singh Rathore',
  initials:  'PSR',
  tagline:   'Building secure, intelligent software.',
  location:  'Prayagraj, Uttar Pradesh · India',
  available: true,
  availableText: 'Open to SDE / AI-ML / Security internships',

  /* roles cycled by the hero typewriter ---------------------------------- */
  roles: [
    'Full-Stack Engineer',
    'AI / ML Developer',
    'Cyber Security Analyst',
    'Systems Builder'
  ],

  /* links (verified against the résumé's embedded hyperlinks) ------------- */
  github:    'prayushsinghrathore',
  githubUrl: 'https://github.com/prayushsinghrathore',
  linkedin:  'https://www.linkedin.com/in/pratyush-singh-rathore-543237374',
  liveUrl:   'https://pratyush-portfolio-murex.vercel.app/',
  email:     'pratyush4895@gmail.com',
  emailAlt:  'pratyush.20248017@mnnit.ac.in',
  phone:     '+91 73796 41488',
  resume:    'resume.pdf',
  // Optional public GitHub PDF (branch URL, not a commit permalink).
  resumeGitHub: 'https://github.com/prayushsinghrathore/pratyush-portfolio/blob/main/resume.pdf',

  /* Web3Forms key carried over from the previous build -------------------- */
  formKey:   '397ead85-10d8-467b-a3df-5669a6973640',

  /* feature flags -------------------------------------------------------- */
  features: {
    resumeSync:   true,   // parse the PDF at runtime
    githubStats:  true,   // sync public project listings
    smoothScroll: true,   // inertia scrolling (auto-off on touch)
    webgl:        true    // hero shader scene
  },

  /* pdf.js — pinned version, loaded lazily and only if resumeSync is on --- */
  pdfjs: {
    lib:    'https://cdn.jsdelivr.net/npm/pdfjs-dist@5.4.296/build/pdf.min.mjs',
    worker: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@5.4.296/build/pdf.worker.min.mjs'
  }
};

/* ==========================================================================
   FALLBACK — snapshot of resume.pdf (December 2026)
   ========================================================================== */
window.FALLBACK = {
  meta: { source: 'fallback' },

  profile: {
    name:      'Pratyush Singh Rathore',
    rollNo:    '20248017',
    degree:    'B.Tech — Engineering and Computational Mechanics',
    institute: 'Motilal Nehru National Institute of Technology Allahabad',
    year:      '3rd year'
  },

  education: [
    {
      institute: 'Motilal Nehru National Institute of Technology Allahabad',
      detail:    'B.Tech — Engineering and Computational Mechanics',
      meta:      'CPI 6.68',
      year:      '3rd year'
    },
    {
      institute: 'Seth M.R. Jaipuria School',
      detail:    'CBSE — Class XII, Uttar Pradesh',
      meta:      '77.4%',
      year:      '2023'
    },
    {
      institute: 'Seth M.R. Jaipuria School',
      detail:    'CBSE — Class X, Uttar Pradesh',
      meta:      '93.6%',
      year:      '2021'
    }
  ],

  experience: [
    {
      role:   'QA Intern',
      org:    'UKB Electronics Limited',
      period: 'June 2026 – July 2026',
      bullets: [
        'Assisted in quality assurance processes by inspecting electronic products and ensuring compliance with quality standards.',
        'Performed functional and visual testing to identify manufacturing defects and verify product reliability.',
        'Documented inspection results, maintained quality records, and supported defect analysis.',
        'Collaborated with production and quality teams to improve product quality and adherence to standard operating procedures.'
      ]
    },
    {
      role:   'Cyber Security Intern',
      org:    'Future Interns (Remote)',
      period: 'June 2026 – July 2026',
      bullets: [
        'Conducted API Security Risk Analysis based on OWASP API Security Top 10 principles.',
        'Performed Web Application Vulnerability Assessment using tools such as OWASP ZAP and Nmap.',
        'Analyzed phishing email samples, identified security indicators, and prepared awareness reports.',
        'Documented security findings and recommended mitigation strategies following industry best practices.'
      ]
    }
  ],

  projects: [
    {
      name:    'EchoTrace AI',
      year:    '2026',
      summary: 'Investigation management platform with AI-assisted evidence analysis and a knowledge graph.',
      tech:    ['Next.js', 'TypeScript', 'FastAPI', 'Python', 'PostgreSQL', 'SQLAlchemy', 'Neo4j', 'Docker', 'GitHub Actions'],
      bullets: [
        'Built organization and workspace management with REST APIs, role-based access control, and JWT authentication using access and refresh tokens.',
        'Integrated OpenAI, Anthropic, Gemini, Azure OpenAI and Ollama behind a common interface to summarize evidence and suggest entities, relationships and timelines, with human approval of suggestions.',
        'Modelled entities and relationships in Neo4j, built evidence management with SHA-256 hashing and audit logging, and containerized the application with Docker, with CI using GitHub Actions.'
      ],
      description: [
        "I built EchoTrace so an investigator can trace a relationship back to the evidence behind it. Analysts work in separate workspaces, attach files to an investigation and explore connections between people, events and other entities in Neo4j.",
        "The AI layer summarizes evidence and suggests links and timeline entries. An analyst reviews the suggestions before accepting them. I also added file hashes and an audit log so the team can check evidence integrity and trace changes."
      ],
      links: {
        github: 'https://github.com/prayushsinghrathore/EchoTrace-AI',
        demo:   'https://echo-trace-ai.vercel.app'
      },
      accent: 'violet',
      glyph:  'graph'
    },
    {
      name:    'GitForge',
      year:    '2026',
      summary: 'A Git-inspired version control system built from scratch, with interactive repository visualisation and analytics.',
      tech:    ['Python', 'FastAPI', 'React', 'TypeScript', 'SQLite', 'Tailwind CSS', 'React Flow', 'Recharts'],
      bullets: [
        'Implemented a custom version control engine with content-addressable storage, commit management, branching, repository versioning and object hashing — without using Git internally.',
        'Designed a DAG commit graph with custom diff generation and three-way merge algorithms for branch visualisation, history traversal and merge-conflict detection.',
        'Built a modular FastAPI backend and interactive React dashboard providing repository analytics, commit-graph visualisation, branch management and a repository time-machine.'
      ],
      description: [
        "I wrote the version control engine in Python without calling Git. It stores file contents by hash and links each commit to its parents. That structure lets two branches share history without storing another copy of every unchanged file.",
        "When branches diverge, the merge engine compares both versions against a common ancestor and flags conflicting edits. The React dashboard lets you follow a branch through the commit graph, inspect a diff and revisit the files at an earlier commit."
      ],
      links: {
        github: 'https://github.com/prayushsinghrathore/GitForge',
        demo:   'https://gitforge-1.onrender.com'
      },
      accent: 'cyan',
      glyph:  'branch'
    }
  ],

  skills: [
    { category: 'Programming Languages',  items: ['C++', 'Python', 'TypeScript', 'JavaScript', 'SQL', 'HTML', 'CSS'] },
    { category: 'Frameworks & Libraries', items: ['FastAPI', 'React', 'Next.js', 'Tailwind CSS', 'LangGraph', 'Scikit-learn', 'Pandas', 'NumPy', 'Plotly', 'TensorFlow (Basic)'] },
    { category: 'Databases',              items: ['PostgreSQL', 'SQLite', 'Neo4j', 'Supabase', 'pgvector'] },
    { category: 'Developer Tools',        items: ['Git', 'GitHub', 'Docker', 'Kubernetes', 'GitHub Actions', 'Postman', 'VS Code', 'Linux', 'Jupyter Notebook', 'Google Colab', 'MATLAB'] },
    { category: 'Cyber Security',         items: ['OWASP API Security Top 10', 'OWASP ZAP', 'Nmap', 'API Security Testing', 'Vulnerability Assessment', 'Phishing Analysis', 'Security Headers'] },
    { category: 'Core Concepts',          items: ['Data Structures & Algorithms', 'Object-Oriented Programming', 'Operating Systems', 'Computer Networks', 'DBMS', 'REST APIs', 'Authentication (JWT/OAuth2)', 'RBAC', 'CI/CD', 'Software Architecture'] }
  ],

  achievements: [
    {
      title: '3rd Prize — Aeromodelling Competition',
      desc:  'Designed, developed and tested a Falcon aircraft model, securing 3rd position in an inter-college competition.',
      year:  '2025'
    },
    {
      title: 'Quality Assurance Intern',
      year: '2026'
    },
    {
      title: 'HackerRank SDE Intern Certified',
      year: '2026'
    },
    {
      title: '220+ DSA questions from Love Babbar’s and Striver’s sheets'
    }
  ]
};

/* ==========================================================================
   EXTRAS — curated content the one-page résumé has no room for.
   Always shown; merged after résumé-derived items and deduped by name.
   ========================================================================== */
window.EXTRAS = {
  /* smaller builds + coursework projects, carried over from the old site --- */
  projects: [
    {
      name: 'FlowForge',
      summary: "FlowForge lets teams build AI workflows on a visual canvas and inspect what happens when a run fails.",
      tech: ["TypeScript","React","MySQL","Drizzle ORM"],
      description: [
        "I separated the editor from the execution engine. The editor checks that each step has the inputs it needs, then saves a version of the workflow. The backend queues the run in MySQL so processing can continue after the original web request ends.",
        "Workers record execution events and retry failed runs within a set limit. Operators can replay those events to see where a job stopped. Credentials stay outside the saved workflow, so sharing a definition does not expose provider keys."
      ],
      links: { github: 'https://github.com/prayushsinghrathore/flowforge' }
    },
    {
      name:    'AI Log Anomaly Detection',
      year:    '2025',
      summary: "I built a dashboard that helps reviewers find unusual requests in Apache and Nginx access logs.",
      tech: ["Python","Scikit-learn","Pandas","Streamlit","Plotly"],
      description: [
        "The parser skips malformed records and turns each request into features such as response size, error frequency and activity by IP address. An Isolation Forest scores unusual behavior without needing a labeled set of attacks.",
        "Reviewers can adjust sensitivity, compare the flagged requests with the traffic timeline and export records to CSV. A synthetic log generator lets them see how the dashboard responds to different traffic patterns."
      ],
      links:  { github: 'https://github.com/prayushsinghrathore/AI-Log-Anomaly-Detection-System' },
      accent: 'blue',
      glyph:  'pulse'
    },
    {
      name:    'AI Resume Screener',
      year:    '2025',
      summary: "This Streamlit app compares one PDF resume with a job description and gives the applicant a text similarity score.",
      tech: ["Python","PyPDF2","Scikit-learn","Streamlit"],
      description: [
        "I used PyPDF2 to extract the text from each page. The app builds a shared TF-IDF vocabulary for the resume and the job description, then calculates the cosine similarity between the two vectors.",
        "The result appears as a percentage with a low, moderate or strong match label. It measures overlap in wording, so an applicant can revisit how they describe relevant experience. It cannot judge the quality of that experience."
      ],
      links:  { github: 'https://github.com/prayushsinghrathore/resume-screener' },
      accent: 'indigo',
      glyph:  'doc'
    },
    {
      name:    'API Security Risk Analysis',
      year:    '2026',
      summary: "During my Future Interns placement, I reviewed how the ReqRes API handles authentication, public data and errors.",
      tech: ["Postman","REST APIs","OWASP API Security Top 10"],
      description: [
        "I used Postman to compare endpoint responses, document what information was publicly visible and review how the API handled invalid input. I also recorded observations about rate limiting and the clarity of error messages.",
        "My report pairs the observations with screenshots and recommendations. I rated the overall risk as medium, with findings in the low and medium categories and none rated high or critical."
      ],
      links:  { github: 'https://github.com/prayushsinghrathore/Future-Interns-Task-3-API-Security-Risk-Analysis' },
      accent: 'rose',
      glyph:  'shield'
    },
    {
      name:    'Web App Vulnerability Assessment',
      year:    '2026',
      summary: "I reviewed a public test site during my cybersecurity internship to understand how browser security settings affect visitors.",
      tech: ["OWASP ZAP","Nmap","SecurityHeaders"],
      description: [
        "I documented the services the site exposed and used passive checks to review its HTTP responses. I compared the results from OWASP ZAP and SecurityHeaders to explain which browser protections were missing.",
        "The report groups findings by severity and pairs each with a recommended fix. For example, it explains how a framing policy helps prevent another site from embedding a page and misleading visitors into clicking it."
      ],
      links:  { github: 'https://github.com/prayushsinghrathore/FutureInterns-CyberSecurity-Task1' },
      accent: 'amber',
      glyph:  'scan'
    },
    {
      name:    'Phishing Email Analysis',
      year:    '2026',
      summary: "I investigated a suspicious email and turned the findings into an awareness report for readers without a security background.",
      tech: ["Google Message Header Analyzer","MXToolbox","Email forensics"],
      description: [
        "I reviewed the message headers alongside the sender’s wording and the destination of the embedded link. A generic greeting, a threat of consequences and pressure to act immediately all pointed toward an attempt to collect login details.",
        "I classified the sample as high-risk phishing. The report connects the warning signs to actions a recipient can take, including checking the request through a trusted channel and reporting the message."
      ],
      links:  { github: 'https://github.com/prayushsinghrathore/Future-Interns-Cyber-Security-Task-2' },
      accent: 'teal',
      glyph:  'mail'
    },
    {
      name:    'Falcon — Aeromodelling',
      year:    '2025',
      summary: "Our MNNIT Aeromodelling Club team designed, built and flight-tested Falcon, a radio-controlled aircraft for an intercollegiate competition.",
      tech: ["Aerodynamics","CAD","Prototyping","Flight testing"],
      description: [
        "My work focused on the relationship between wing loading, balance and flight stability. We compared airfoil options and adjusted the center of gravity across prototypes to see how the aircraft responded in flight.",
        "Flight testing gave us a way to check the design decisions we had made in CAD and choose what to change on the next prototype. Falcon earned third place in the competition."
      ],
      links:  {},
      accent: 'emerald',
      glyph:  'plane'
    }
  ],

  /* certifications & credentials ----------------------------------------- */
  certifications: [
    { name: 'HackerRank SDE Intern Certified',            issuer: 'HackerRank',     year: '2026', note: 'Problem solving & programming proficiency' },
    { name: 'Cyber Security Internship',       issuer: 'Future Interns', year: '2026', note: 'API security, VAPT, phishing analysis' },
    { name: 'Quality Assurance Internship',    issuer: 'UKB Electronics',year: '2026', note: 'Functional & visual testing, defect analysis' }
  ],

  /* leadership / positions of responsibility ----------------------------- */
  leadership: [
    { role: 'Volunteer Coordinator', org: 'Applied Mechanics Premier League, MNNIT', note: 'Led volunteer teams across logistics, comms and event execution.' },
    { role: 'Team Member',           org: 'Aeromodelling Club, MNNIT',               note: 'Design iteration, testing and performance tuning on the Falcon project.' }
  ],

  /* what I'm about — the résumé has no space for narrative --------------- */
  about: [
    "I'm a third-year B.Tech student at MNNIT Allahabad who builds software end to end — and then tries to break it.",
    "Most of my time goes into two things: shipping full-stack systems like <strong>EchoTrace AI</strong> and <strong>GitForge</strong>, and pulling apart APIs and web apps to find where they leak. Building and breaking teach each other; the security work makes my code more defensive, and writing the code makes me a sharper tester.",
    "Right now I'm deep in AI-assisted developer tooling — knowledge graphs, semantic code search, and systems that help engineers understand large codebases faster."
  ],

  traits: [
    { icon: 'build',  name: 'Ships end to end',    desc: 'Backend, frontend, database, deploy pipeline — I take features all the way out.' },
    { icon: 'shield', name: 'Security-first',      desc: 'Threat-models before writing code; OWASP Top 10 is muscle memory.' },
    { icon: 'brain',  name: 'Systems from scratch',desc: 'Rebuilt Git internals to understand them. Depth over shortcuts.' },
    { icon: 'spark',  name: 'Fast to new stacks',  desc: 'Picked up Neo4j, LangGraph and React Flow mid-project and shipped with them.' }
  ]
};
