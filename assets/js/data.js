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
      summary: 'A visual editor for AI workflows. Teams can validate a workflow before it runs, inspect each step and retry failed jobs.',
      tech: ['TypeScript'],
      links: { github: 'https://github.com/prayushsinghrathore/flowforge' }
    },
    {
      name:    'AI Log Anomaly Detection',
      year:    '2025',
      summary: 'Machine-learning service that flags anomalous activity in server logs using Isolation Forest, with a live monitoring dashboard.',
      tech:    ['Python', 'Isolation Forest', 'Streamlit', 'Pandas'],
      bullets: [
        'Trained an unsupervised Isolation Forest model to score log lines for anomaly likelihood without labelled attack data.',
        'Built a Streamlit dashboard for log ingestion, anomaly triage and security monitoring.'
      ],
      links:  { github: 'https://github.com/prayushsinghrathore/AI-Log-Anomaly-Detection-System' },
      accent: 'blue',
      glyph:  'pulse'
    },
    {
      name:    'AI Résumé Screener',
      year:    '2025',
      summary: 'NLP tool that ranks candidate résumés against a job description using TF-IDF vectorisation and cosine similarity.',
      tech:    ['Python', 'Scikit-learn', 'NLP', 'Streamlit'],
      bullets: [
        'Vectorised résumé and job-description text with TF-IDF, ranking candidates by cosine similarity.',
        'Exposed the pipeline through a Streamlit interface for batch screening.'
      ],
      links:  { github: 'https://github.com/prayushsinghrathore/resume-screener' },
      accent: 'indigo',
      glyph:  'doc'
    },
    {
      name:    'API Security Risk Analysis',
      year:    '2026',
      summary: 'Security assessment of REST APIs against the OWASP API Security Top 10, with documented mitigations.',
      tech:    ['OWASP API Top 10', 'Postman', 'Burp-style testing'],
      bullets: [
        'Identified broken authentication, improper authorisation and excessive data exposure across endpoints.',
        'Produced an industry-format findings report with severity ratings and remediation guidance.'
      ],
      links:  { github: 'https://github.com/prayushsinghrathore/Future-Interns-Task-3-API-Security-Risk-Analysis' },
      accent: 'rose',
      glyph:  'shield'
    },
    {
      name:    'Web App Vulnerability Assessment',
      year:    '2026',
      summary: 'End-to-end reconnaissance and vulnerability scan of a live web application using industry-standard tooling.',
      tech:    ['OWASP ZAP', 'Nmap', 'Security Headers'],
      bullets: [
        'Performed recon, port and service enumeration, then automated scanning with OWASP ZAP.',
        'Audited HTTP security headers and TLS configuration, documenting each gap with a fix.'
      ],
      links:  { github: 'https://github.com/prayushsinghrathore/FutureInterns-CyberSecurity-Task1' },
      accent: 'amber',
      glyph:  'scan'
    },
    {
      name:    'Phishing Email Analysis',
      year:    '2026',
      summary: 'Forensic breakdown of phishing samples — header inspection, indicator extraction and risk classification.',
      tech:    ['Email Forensics', 'Threat Intel', 'SPF/DKIM/DMARC'],
      bullets: [
        'Inspected raw headers to trace spoofed senders and validate SPF, DKIM and DMARC alignment.',
        'Classified samples by risk and wrote an internal awareness report.'
      ],
      links:  { github: 'https://github.com/prayushsinghrathore/Future-Interns-Cyber-Security-Task-2' },
      accent: 'teal',
      glyph:  'mail'
    },
    {
      name:    'Falcon — Aeromodelling',
      year:    '2025',
      summary: 'Competition RC aircraft: airfoil selection, structural balancing, prototype iteration and flight testing.',
      tech:    ['Aerodynamics', 'CAD', 'Prototyping'],
      bullets: [
        'Iterated wing loading and CG placement across prototypes to improve stability and endurance.',
        'Placed 3rd at an inter-college aeromodelling competition.'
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
