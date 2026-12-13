// Faculty-specific CV guidance, prompts, action verbs, bullet templates, and sample exams
window.CVBuilder = window.CVBuilder || {};

window.CVBuilder.FACULTIES = {
  cs_eng: {
    id: 'cs_eng',
    name: 'Computer Science & Engineering',
    icon: '💻',
    defaultTemplate: 'tech',
    defaultColor: '#2563eb',
    tagline: 'Highlight technical stack, personal/academic projects, GitHub links, and measurable impact.',
    suggestedRoles: [
      'Junior Software Engineer',
      'Full-Stack Developer Intern',
      'Data Science / ML Intern',
      'Embedded Systems Engineer',
      'Cloud & DevOps Intern'
    ],
    sectionTip: 'Recruiters in tech look closely at your Skills, Projects, and GitHub/Portfolio. Even university coursework projects count as real experience!',
    experienceLabel: 'Experience & Technical Projects',
    actionVerbs: [
      'Engineered', 'Architected', 'Implemented', 'Optimized', 'Automated',
      'Deployed', 'Debugged', 'Refactored', 'Trained', 'Designed'
    ],
    bulletTemplates: [
      'Developed a [web app / API / tool] using [Technologies], achieving [measurable result or feature].',
      'Optimized [algorithm / database query / pipeline], reducing [latency / runtime / memory usage] by [X]%.',
      'Collaborated in an Agile team of [N] students to design and deliver [project name] with [Git / CI/CD].',
      'Built and evaluated a [machine learning / statistical] model on [dataset], reaching [X]% accuracy.'
    ],
    summaryTemplate: '{degreeStatus} in {degreeName} with a strong foundation in {topSkills}. Passionate about building reliable software and solving complex engineering problems. Seeking a {targetRole} opportunity to contribute to real-world systems.',
    sampleExams: [
      'Algorithms and Data Structures (Algoritmi e Strutture Dati)',
      'Operating Systems (Sistemi Operativi)',
      'Databases (Basi di Dati)',
      'Software Engineering (Ingegneria del Software)',
      'Computer Networks (Reti di Calcolatori)',
      'Machine Learning',
      'Web Programming (Programmazione Web)',
      'Calculus and Linear Algebra (Analisi Matematica e Algebra Lineare)'
    ]
  },

  economics: {
    id: 'economics',
    name: 'Economics, Finance & Management',
    icon: '📊',
    defaultTemplate: 'modern',
    defaultColor: '#0f766e',
    tagline: 'Emphasize quantitative analysis, financial modeling, Excel/BI tools, and business outcomes.',
    suggestedRoles: [
      'Junior Financial Analyst',
      'Business Analyst Intern',
      'Management Consulting Intern',
      'Marketing & Strategy Analyst',
      'Audit & Advisory Intern'
    ],
    sectionTip: 'Quantify everything you can: budgets analyzed, market size researched, case competitions, and analytical tools (Excel, Power BI, R, Stata, Python).',
    experienceLabel: 'Internships, Business Cases & Experience',
    actionVerbs: [
      'Analyzed', 'Forecasted', 'Modeled', 'Evaluated', 'Audited',
      'Negotiated', 'Streamlined', 'Presented', 'Structured', 'Researched'
    ],
    bulletTemplates: [
      'Conducted financial valuation (DCF & comparables) for [company/sector], presenting findings to [audience].',
      'Analyzed [market/sales] datasets of [N]+ records using [Excel / SQL / Python] to identify growth drivers.',
      'Prepared executive pitch decks and strategic recommendations for [client / case competition].',
      'Supported monthly budgeting, variance analysis, and KPI reporting across [department/project].'
    ],
    summaryTemplate: 'Analytical {degreeStatus} in {degreeName} skilled in {topSkills}. Experienced in turning quantitative data into actionable business insights. Eager to bring strong problem-solving and financial rigor to a {targetRole} role.',
    sampleExams: [
      'Microeconomics & Macroeconomics (Microeconomia e Macroeconomia)',
      'Corporate Finance (Finanza Aziendale)',
      'Econometrics (Econometria)',
      'Financial Accounting (Ragioneria e Bilancio)',
      'Business Strategy & Management (Economia Aziendale)',
      'Statistics and Probability (Statistica)',
      'Marketing Management',
      'Commercial Law (Diritto Commerciale)'
    ]
  },

  medicine: {
    id: 'medicine',
    name: 'Medicine, Nursing & Life Sciences',
    icon: '🩺',
    defaultTemplate: 'classic',
    defaultColor: '#0369a1',
    tagline: 'Focus on clinical rotations, lab techniques, research publications, and patient care.',
    suggestedRoles: [
      'Medical Intern / Resident Applicant',
      'Clinical Research Assistant',
      'Biomedical Laboratory Technician',
      'Registered Nurse / Nursing Graduate',
      'Pharmaceutical Affairs Intern'
    ],
    sectionTip: 'Include clinical clerkships/rotations, laboratory protocols you mastered (PCR, ELISA, microscopy), and any thesis research or poster presentations.',
    experienceLabel: 'Clinical Rotations, Lab & Research Experience',
    actionVerbs: [
      'Assisted', 'Administered', 'Monitored', 'Diagnosed', 'Documented',
      'Conducted', 'Cultured', 'Assayed', 'Collaborated', 'Educated'
    ],
    bulletTemplates: [
      'Completed [N]-hour clinical rotation in [Department], assisting with patient assessments and medical histories.',
      'Performed [PCR / Western Blot / cell culture / microscopy] assays following strict GLP/biosafety protocols.',
      'Collected and analyzed clinical data from [N] patients for thesis research on [topic].',
      'Collaborated with multidisciplinary healthcare teams to coordinate patient care and discharge documentation.'
    ],
    summaryTemplate: 'Dedicated {degreeStatus} in {degreeName} with hands-on training in {topSkills}. Committed to evidence-based practice, clinical precision, and compassionate patient care. Looking to contribute as a {targetRole}.',
    sampleExams: [
      'Human Anatomy (Anatomia Umana)',
      'Physiology (Fisiologia)',
      'Biochemistry and Molecular Biology (Biochimica e Biologia Molecolare)',
      'Pharmacology (Farmacologia)',
      'Pathology (Patologia Generale)',
      'Microbiology and Immunology (Microbiologia e Immunologia)',
      'Medical Statistics & Epidemiology (Statistica Medica)',
      'Internal Medicine (Medicina Interna)'
    ]
  },

  law: {
    id: 'law',
    name: 'Law & Political Science',
    icon: '⚖️',
    defaultTemplate: 'classic',
    defaultColor: '#1e3a5f',
    tagline: 'Highlight legal research, drafting, moot court, internships, and language proficiency.',
    suggestedRoles: [
      'Legal Intern / Trainee Lawyer (Praticante)',
      'Corporate & Compliance Intern',
      'Policy & Public Affairs Analyst',
      'Junior Paralegal',
      'EU Institutions Trainee'
    ],
    sectionTip: 'Law firms value precision, clean formatting, strong writing, academic honors, moot court competitions, and foreign languages.',
    experienceLabel: 'Legal Internships, Moot Court & Experience',
    actionVerbs: [
      'Drafted', 'Researched', 'Reviewed', 'Advised', 'Analyzed',
      'Argued', 'Prepared', 'Interpreted', 'Negotiated', 'Compiled'
    ],
    bulletTemplates: [
      'Drafted legal memoranda, contracts, and case summaries regarding [area of law].',
      'Conducted statutory and case-law research on [topic] using legal databases (DeJure, EUR-Lex, Westlaw).',
      'Represented university team in [Moot Court / Model UN], preparing written memorials and oral arguments.',
      'Reviewed commercial agreements and compliance policies to identify regulatory risks under [GDPR / EU Law].'
    ],
    summaryTemplate: 'Detail-oriented {degreeStatus} in {degreeName} with solid grounding in {topSkills}. Skilled in legal research, critical reasoning, and structured drafting. Seeking a {targetRole} position to apply analytical rigor to complex legal challenges.',
    sampleExams: [
      'Constitutional Law (Diritto Costituzionale)',
      'Private Law (Diritto Privato)',
      'Commercial Law (Diritto Commerciale)',
      'Criminal Law (Diritto Penale)',
      'European Union Law (Diritto dell\'Unione Europea)',
      'Administrative Law (Diritto Amministrativo)',
      'International Law (Diritto Internazionale)',
      'Civil Procedure (Diritto Processuale Civile)'
    ]
  },

  architecture: {
    id: 'architecture',
    name: 'Architecture & Industrial Design',
    icon: '🏛️',
    defaultTemplate: 'modern',
    defaultColor: '#b45309',
    tagline: 'Showcase design studios, CAD/BIM software proficiency, spatial thinking, and portfolio link.',
    suggestedRoles: [
      'Junior Architect / Architectural Intern',
      'BIM Modeler Intern',
      'Industrial / Product Designer',
      'UX/UI & Spatial Designer',
      'Urban Planning Assistant'
    ],
    sectionTip: 'Always include a link to your visual Portfolio (Behance, Issuu, or personal site) and clearly list your CAD/BIM/3D rendering software stack.',
    experienceLabel: 'Design Studios, Competitions & Experience',
    actionVerbs: [
      'Designed', 'Modeled', 'Drafted', 'Rendered', 'Prototyped',
      'Coordinated', 'Surveyed', 'Restored', 'Conceptualized', 'Visualized'
    ],
    bulletTemplates: [
      'Developed architectural concept, 2D technical drawings, and 3D BIM models for [building/urban project].',
      'Produced photorealistic renders and presentation boards using [Rhino / Revit / V-Ray / Adobe Suite].',
      'Collaborated on structural and environmental sustainability analysis for [studio project].',
      'Created physical scale models and digital prototypes for [competition / exhibition].'
    ],
    summaryTemplate: 'Creative {degreeStatus} in {degreeName} combining design sensitivity with technical proficiency in {topSkills}. Experienced in architectural drafting, 3D modeling, and sustainable spatial design. Seeking a {targetRole} opportunity.',
    sampleExams: [
      'Architectural Design Studio (Laboratorio di Progettazione Architettonica)',
      'Structural Mechanics (Scienza delle Costruzioni)',
      'Urban Planning (Urbanistica)',
      'Architectural Representation & CAD (Disegno dell\'Architettura)',
      'History of Architecture (Storia dell\'Architettura)',
      'Building Technology & Materials (Tecnologia dell\'Architettura)',
      'Architectural Restoration (Restauro Architettonico)',
      'Environmental Physics & Sustainability (Fisica Tecnica Ambientale)'
    ]
  },

  humanities: {
    id: 'humanities',
    name: 'Psychology, Education & Humanities',
    icon: '🧠',
    defaultTemplate: 'modern',
    defaultColor: '#7c3aed',
    tagline: 'Highlight research methods, communication, people skills, editorial work, and assessments.',
    suggestedRoles: [
      'HR & Talent Acquisition Intern',
      'UX Researcher / Behavioral Analyst',
      'Clinical / Educational Psychology Intern',
      'Content Strategist & Copywriter',
      'Communications & PR Assistant'
    ],
    sectionTip: 'Translate academic essays and research into workplace skills: qualitative/quantitative analysis, interviewing, stakeholder communication, and structured writing.',
    experienceLabel: 'Internships, Research & Volunteering',
    actionVerbs: [
      'Facilitated', 'Assessed', 'Interviewed', 'Authored', 'Coordinated',
      'Evaluated', 'Mentored', 'Synthesized', 'Organized', 'Communicated'
    ],
    bulletTemplates: [
      'Designed and administered surveys/interviews with [N] participants, analyzing data via [SPSS / R / Excel].',
      'Facilitated workshops and mentoring sessions for [group/students], improving engagement and outcomes.',
      'Authored and edited [articles / reports / research papers] on [topic] for [publication / organization].',
      'Supported HR screening, onboarding, and employee engagement initiatives.'
    ],
    summaryTemplate: 'Empathetic and analytical {degreeStatus} in {degreeName} trained in {topSkills}. Strong communicator with experience in research, qualitative analysis, and working with diverse people. Seeking a {targetRole} role.',
    sampleExams: [
      'Cognitive Psychology (Psicologia Cognitiva)',
      'Developmental Psychology (Psicologia dello Sviluppo)',
      'Psychometrics & Research Methods (Psicometria)',
      'Social Psychology (Psicologia Sociale)',
      'Work and Organizational Psychology (Psicologia del Lavoro)',
      'Clinical Psychology (Psicologia Clinica)',
      'Neuropsychology (Neuropsicologia)',
      'Sociology and Communication (Sociologia della Comunicazione)'
    ]
  },

  sciences: {
    id: 'sciences',
    name: 'Mathematics, Physics & Natural Sciences',
    icon: '🔬',
    defaultTemplate: 'tech',
    defaultColor: '#059669',
    tagline: 'Spotlight analytical modeling, experimental lab work, scientific computing, and data analysis.',
    suggestedRoles: [
      'Junior Data Analyst / Scientist',
      'Quantitative Analyst Intern',
      'R&D Laboratory Assistant',
      'Environmental / Sustainability Consultant',
      'Research Assistant'
    ],
    sectionTip: 'Employers love STEM graduates for their quantitative problem-solving. Highlight programming (Python, MATLAB, R), experimental design, and statistical modeling.',
    experienceLabel: 'Research, Lab Projects & Experience',
    actionVerbs: [
      'Modeled', 'Simulated', 'Measured', 'Analyzed', 'Calibrated',
      'Formulated', 'Validated', 'Automated', 'Computed', 'Investigated'
    ],
    bulletTemplates: [
      'Simulated [physical / mathematical / chemical] systems in [Python / MATLAB], validating results against experimental data.',
      'Conducted laboratory experiments using [instrumentation/method], documenting error analysis and findings.',
      'Applied statistical methods and numerical optimization to analyze [dataset / phenomenon].',
      'Co-authored academic report/thesis on [topic], presenting methodology to faculty committee.'
    ],
    summaryTemplate: 'Quantitative {degreeStatus} in {degreeName} with deep training in {topSkills}. Skilled in mathematical modeling, data analysis, and rigorous experimental methods. Seeking a {targetRole} role to solve complex analytical challenges.',
    sampleExams: [
      'Calculus and Mathematical Analysis (Analisi Matematica)',
      'Linear Algebra and Geometry (Algebra Lineare e Geometria)',
      'Probability and Statistics (Probabilità e Statistica)',
      'Numerical Analysis (Calcolo Numerico)',
      'Classical and Quantum Physics (Fisica Generale e Quantistica)',
      'Organic & Analytical Chemistry (Chimica Organica e Analitica)',
      'Scientific Computing (Programmazione Scientifica)',
      'Experimental Physics Laboratory (Laboratorio di Fisica)'
    ]
  }
};
