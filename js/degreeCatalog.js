// Degree Programs & Mandatory Core Exams Catalog (Bachelor's, Master's, Single-Cycle)
window.CVBuilder = window.CVBuilder || {};

(function () {
  const POPULAR_SCHOOLS = [
    'Politecnico di Milano',
    'Politecnico di Torino',
    'Università di Bologna (Alma Mater Studiorum)',
    'Sapienza Università di Roma',
    'Università degli Studi di Padova',
    'Università degli Studi di Milano (Statale)',
    'Università Commerciale Luigi Bocconi',
    'Università degli Studi di Torino',
    'Università degli Studi di Firenze',
    'Università degli Studi di Napoli Federico II',
    'Università degli Studi di Pisa',
    'Università Cattolica del Sacro Cuore',
    'LUISS Guido Carli',
    'ETH Zurich',
    'Technical University of Munich (TUM)'
  ];

  // Structured degree programs grouped by facultyId
  const DEGREE_CATALOG = {
    cs_eng: {
      bachelors: [
        {
          id: 'bsc_cs',
          label: 'B.Sc. in Computer Science (Informatica)',
          keywords: ['computer science', 'informatica'],
          mandatoryExams: [
            'Programming Fundamentals (Programmazione)',
            'Calculus and Mathematical Analysis (Analisi Matematica)',
            'Linear Algebra and Discrete Mathematics (Algebra Lineare)',
            'Algorithms and Data Structures (Algoritmi e Strutture Dati)',
            'Computer Architecture (Architettura degli Elaboratori)',
            'Operating Systems (Sistemi Operativi)',
            'Databases (Basi di Dati)',
            'Computer Networks (Reti di Calcolatori)',
            'Software Engineering (Ingegneria del Software)',
            'Probability and Statistics (Probabilità e Statistica)'
          ]
        },
        {
          id: 'bsc_comp_eng',
          label: 'B.Sc. in Computer Engineering (Ingegneria Informatica)',
          keywords: ['computer engineering', 'ingegneria informatica'],
          mandatoryExams: [
            'Calculus I & II (Analisi Matematica I e II)',
            'Linear Algebra and Geometry (Geometria e Algebra Lineare)',
            'General Physics (Fisica Generale)',
            'Object-Oriented Programming (Programmazione ad Oggetti)',
            'Algorithms and Data Structures (Algoritmi e Strutture Dati)',
            'Digital Electronics (Elettronica Digitale)',
            'Operating Systems (Sistemi Operativi)',
            'Databases (Basi di Dati)',
            'Control Systems (Controlli Automatici)',
            'Computer Networks (Reti di Calcolatori)'
          ]
        },
        {
          id: 'bsc_mech_eng',
          label: 'B.Sc. in Mechanical / Industrial Engineering (Ingegneria Meccanica / Gestionale)',
          keywords: ['mechanical', 'meccanica', 'industrial', 'gestionale', 'ingegneria'],
          mandatoryExams: [
            'Calculus and Differential Equations (Analisi Matematica)',
            'Linear Algebra and Geometry (Algebra Lineare)',
            'General Physics and Thermodynamics (Fisica Tecnica)',
            'Structural Mechanics (Scienza delle Costruzioni)',
            'Materials Science (Scienza dei Materiali)',
            'CAD and Technical Drawing (Disegno Tecnico Industriale)',
            'Control Systems and Automation (Controlli Automatici)',
            'Operations Research & Optimization (Ricerca Operativa)',
            'Management and Economics (Economia Aziendale)'
          ]
        },
        {
          id: 'bsc_elec_eng',
          label: 'B.Sc. in Electronic / Electrical Engineering (Ingegneria Elettronica)',
          keywords: ['electronic', 'elettronica', 'electrical', 'elettrotecnica'],
          mandatoryExams: [
            'Calculus and Mathematical Analysis (Analisi Matematica)',
            'General Physics & Electromagnetism (Fisica ed Elettromagnetismo)',
            'Circuit Theory & Electronics (Elettronica Analogica e Digitale)',
            'Signal Processing (Teoria dei Segnali)',
            'Embedded Systems & Microcontrollers (Sistemi Embedded)',
            'Control Systems (Controlli Automatici)',
            'Programming in C (Programmazione)'
          ]
        }
      ],
      masters: [
        {
          id: 'msc_ai_ds',
          label: 'M.Sc. in Artificial Intelligence & Data Science',
          keywords: ['ai', 'artificial intelligence', 'data science', 'machine learning'],
          mandatoryExams: [
            'Machine Learning (Apprendimento Automatico)',
            'Deep Learning & Neural Networks',
            'Big Data & Data Mining',
            'Statistical Learning & Inference (Statistica)',
            'Optimization Methods (Ottimizzazione)'
          ]
        },
        {
          id: 'msc_swe',
          label: 'M.Sc. in Software Engineering / Computer Science',
          keywords: ['software', 'computer science', 'informatica', 'cybersecurity', 'cloud'],
          mandatoryExams: [
            'Distributed Systems (Sistemi Distribuiti)',
            'Software Architecture & Design Patterns',
            'Cloud Computing & DevOps',
            'Cybersecurity & Cryptography (Sicurezza Informatica)',
            'Advanced Databases & Web Systems'
          ]
        },
        {
          id: 'msc_robotics',
          label: 'M.Sc. in Robotics, Automation & Mechatronics',
          keywords: ['robotics', 'robotica', 'automation', 'mechatronics'],
          mandatoryExams: [
            'Robotics & Kinematics (Robotica)',
            'Advanced Control Systems (Controlli Automatici)',
            'Embedded Systems & Real-Time OS',
            'Computer Vision & Machine Learning'
          ]
        }
      ]
    },

    economics: {
      bachelors: [
        {
          id: 'bsc_econ_mgmt',
          label: 'B.Sc. in Economics & Business Management (Economia Aziendale)',
          keywords: ['economia aziendale', 'business', 'management', 'economics'],
          mandatoryExams: [
            'Microeconomics (Microeconomia)',
            'Macroeconomics (Macroeconomia)',
            'Financial Accounting (Ragioneria e Bilancio)',
            'Business Administration & Strategy (Economia Aziendale)',
            'Mathematics for Economics (Matematica Generale)',
            'Statistics and Probability (Statistica)',
            'Corporate Finance (Finanza Aziendale)',
            'Commercial Law (Diritto Commerciale)',
            'Marketing Management'
          ]
        },
        {
          id: 'bsc_finance',
          label: 'B.Sc. in Banking & Finance (Economia e Finanza)',
          keywords: ['finance', 'finanza', 'banking', 'banca'],
          mandatoryExams: [
            'Microeconomics & Macroeconomics (Economia Politica)',
            'Financial Mathematics (Matematica Finanziaria)',
            'Corporate Finance (Finanza Aziendale)',
            'Financial Accounting (Bilancio)',
            'Econometrics (Econometria)',
            'Banking & Financial Markets (Economia degli Intermediari Finanziari)',
            'Statistics and Probability (Statistica)',
            'Commercial Law (Diritto Commerciale)'
          ]
        },
        {
          id: 'bsc_marketing',
          label: 'B.Sc. in Marketing & Digital Business',
          keywords: ['marketing', 'digital business', 'communication'],
          mandatoryExams: [
            'Marketing Management',
            'Consumer Behavior & Market Research',
            'Digital Marketing & Analytics',
            'Business Strategy (Economia Aziendale)',
            'Statistics (Statistica)',
            'Financial Accounting (Ragioneria)',
            'Microeconomics (Microeconomia)'
          ]
        }
      ],
      masters: [
        {
          id: 'msc_finance',
          label: 'M.Sc. in Finance / Quantitative Finance',
          keywords: ['finance', 'finanza', 'quantitative'],
          mandatoryExams: [
            'Advanced Corporate Finance & Valuation',
            'Derivatives & Risk Management',
            'Financial Econometrics & Time Series (Econometria)',
            'Portfolio Management & Investments',
            'Financial Statement Analysis & Auditing'
          ]
        },
        {
          id: 'msc_mgmt',
          label: 'M.Sc. in Management & Consulting (Management)',
          keywords: ['management', 'consulting', 'strategy'],
          mandatoryExams: [
            'Corporate Strategy & Governance',
            'Management Control & Budgeting (Controllo di Gestione)',
            'Operations & Supply Chain Management',
            'Project Management & Organizational Behavior',
            'Data Analytics for Business'
          ]
        }
      ]
    },

    medicine: {
      bachelors: [
        {
          id: 'ciclo_med',
          label: 'Single-Cycle M.D. in Medicine & Surgery (Medicina e Chirurgia - 6 yrs)',
          keywords: ['medicine', 'medicina', 'surgery', 'chirurgia'],
          mandatoryExams: [
            'Human Anatomy (Anatomia Umana)',
            'Histology and Embryology (Istologia)',
            'Human Physiology (Fisiologia)',
            'Biochemistry and Molecular Biology (Biochimica)',
            'General Pathology & Immunology (Patologia Generale)',
            'Microbiology and Virology (Microbiologia)',
            'Pharmacology (Farmacologia)',
            'Internal Medicine (Medicina Interna)',
            'Medical Statistics & Epidemiology (Statistica Medica)',
            'Clinical Surgery & Diagnostics (Chirurgia Generale)'
          ]
        },
        {
          id: 'bsc_nursing',
          label: 'B.Sc. in Nursing (Infermieristica)',
          keywords: ['nursing', 'infermieristica'],
          mandatoryExams: [
            'Human Anatomy & Physiology (Anatomia e Fisiologia)',
            'General Nursing & Clinical Practice (Infermieristica Clinica)',
            'Pharmacology (Farmacologia)',
            'Microbiology & Hygiene (Microbiologia e Igiene)',
            'Pathophysiology (Fisiopatologia)',
            'Clinical Rotations & Patient Care (Tirocinio Clinico)'
          ]
        },
        {
          id: 'bsc_biotech',
          label: 'B.Sc. in Biotechnology / Biology (Biotecnologie / Biologia)',
          keywords: ['biotech', 'biotecnologie', 'biology', 'biologia', 'pharmacy', 'farmacia'],
          mandatoryExams: [
            'General and Organic Chemistry (Chimica Generale e Organica)',
            'Cell and Molecular Biology (Biologia Molecolare)',
            'Genetics (Genetica)',
            'Biochemistry (Biochimica)',
            'Microbiology and Immunology (Microbiologia)',
            'Biostatistics (Statistica Medica)',
            'Molecular Biology Laboratory (Laboratorio)'
          ]
        }
      ],
      masters: [
        {
          id: 'msc_biomed',
          label: 'M.Sc. in Medical Biotechnology / Biomedical Sciences',
          keywords: ['biomed', 'biotech', 'pharma', 'clinical'],
          mandatoryExams: [
            'Clinical Research & Epidemiology',
            'Advanced Pharmacology & Toxicology (Farmacologia)',
            'Molecular Diagnostics & Genomics',
            'Experimental Laboratory & Thesis Research'
          ]
        }
      ]
    },

    law: {
      bachelors: [
        {
          id: 'ciclo_law',
          label: 'Single-Cycle Master in Law (Giurisprudenza - 5 yrs)',
          keywords: ['law', 'giurisprudenza', 'legal'],
          mandatoryExams: [
            'Constitutional Law (Diritto Costituzionale)',
            'Private Law (Diritto Privato)',
            'Commercial Law (Diritto Commerciale)',
            'Criminal Law (Diritto Penale)',
            'Administrative Law (Diritto Amministrativo)',
            'European Union Law (Diritto dell\'Unione Europea)',
            'Civil Procedure (Diritto Processuale Civile)',
            'International Law (Diritto Internazionale)',
            'Labor Law (Diritto del Lavoro)',
            'Tax Law (Diritto Tributario)'
          ]
        },
        {
          id: 'bsc_polsci',
          label: 'B.Sc. in Political Science & International Relations (Scienze Politiche)',
          keywords: ['political', 'scienze politiche', 'international relations', 'relazioni internazionali'],
          mandatoryExams: [
            'Political Science (Scienza Politica)',
            'Public & Constitutional Law (Diritto Pubblico)',
            'International Law (Diritto Internazionale)',
            'European Union Law (Diritto dell\'Unione Europea)',
            'Political Economy (Economia Politica)',
            'Sociology (Sociologia)',
            'Contemporary History (Storia Contemporanea)'
          ]
        }
      ],
      masters: [
        {
          id: 'msc_int_rel',
          label: 'M.Sc. in International Relations & European Studies',
          keywords: ['international', 'european', 'diplomacy', 'policy'],
          mandatoryExams: [
            'EU Policy & Institutional Governance',
            'International Trade & Economic Policy',
            'Comparative Constitutional Law',
            'Diplomatic History & Global Security'
          ]
        }
      ]
    },

    architecture: {
      bachelors: [
        {
          id: 'bsc_arch',
          label: 'B.Sc. in Architecture (Scienze dell\'Architettura)',
          keywords: ['architecture', 'architettura'],
          mandatoryExams: [
            'Architectural Design Studio (Laboratorio di Progettazione Architettonica)',
            'Architectural Representation & CAD (Disegno dell\'Architettura)',
            'History of Architecture (Storia dell\'Architettura)',
            'Structural Mechanics (Scienza delle Costruzioni)',
            'Building Technology & Materials (Tecnologia dell\'Architettura)',
            'Urban Planning (Urbanistica)',
            'Environmental Physics (Fisica Tecnica Ambientale)',
            'Architectural Restoration (Restauro Architettonico)'
          ]
        },
        {
          id: 'bsc_design',
          label: 'B.Sc. in Industrial / Product Design (Design Industriale)',
          keywords: ['design', 'product', 'industrial', 'interior'],
          mandatoryExams: [
            'Product Design Studio (Laboratorio di Progettazione)',
            '3D Modeling & CAD Representation (Modellazione 3D)',
            'Materials and Manufacturing Technologies (Tecnologia dei Materiali)',
            'History of Design (Storia del Design)',
            'Ergonomics and Human-Computer Interaction',
            'Visual Communication & Branding'
          ]
        }
      ],
      masters: [
        {
          id: 'msc_arch',
          label: 'M.Sc. in Architecture & Urban Design',
          keywords: ['architecture', 'urban', 'sustainability'],
          mandatoryExams: [
            'Advanced Architectural Design & BIM Studio',
            'Sustainable Architecture & Energy Efficiency',
            'Urban Regeneration & Landscape Planning',
            'Structural Design & Heritage Conservation'
          ]
        }
      ]
    },

    humanities: {
      bachelors: [
        {
          id: 'bsc_psych',
          label: 'B.Sc. in Psychological Sciences (Scienze e Tecniche Psicologiche)',
          keywords: ['psychology', 'psicologia'],
          mandatoryExams: [
            'General and Cognitive Psychology (Psicologia Cognitiva)',
            'Developmental Psychology (Psicologia dello Sviluppo)',
            'Social Psychology (Psicologia Sociale)',
            'Psychometrics & Research Methods (Psicometria)',
            'Clinical Psychology (Psicologia Clinica)',
            'Work and Organizational Psychology (Psicologia del Lavoro)',
            'Psychobiology & Neuropsychology (Neuropsicologia)'
          ]
        },
        {
          id: 'bsc_comm',
          label: 'B.A. in Communication, Media & Humanities (Scienze della Comunicazione / Lettere)',
          keywords: ['communication', 'comunicazione', 'humanities', 'lettere', 'linguistics', 'philosophy', 'education'],
          mandatoryExams: [
            'Sociology of Communication (Sociologia della Comunicazione)',
            'Linguistics and Semiotics (Linguistica)',
            'Media Studies & Digital Communication',
            'Qualitative Research Methods (Metodologia della Ricerca)',
            'Contemporary History & Philosophy (Storia e Filosofia)',
            'English Language & Translation (Lingua Inglese)'
          ]
        }
      ],
      masters: [
        {
          id: 'msc_clin_psych',
          label: 'M.Sc. in Clinical Psychology (Psicologia Clinica)',
          keywords: ['clinical', 'clinica'],
          mandatoryExams: [
            'Clinical Assessment & Psychodiagnostics',
            'Psychopathology & Intervention Models',
            'Neuropsychological Assessment',
            'Research Methodology & Clinical Internship'
          ]
        },
        {
          id: 'msc_work_psych',
          label: 'M.Sc. in Work, Organizational & HR Psychology (Psicologia del Lavoro)',
          keywords: ['work', 'lavoro', 'organizational', 'hr', 'human resources'],
          mandatoryExams: [
            'Human Resources Management & Talent Assessment',
            'Organizational Behavior & Leadership',
            'Workplace Wellbeing & Change Management',
            'Quantitative Survey & People Analytics'
          ]
        }
      ]
    },

    sciences: {
      bachelors: [
        {
          id: 'bsc_math',
          label: 'B.Sc. in Mathematics (Matematica)',
          keywords: ['math', 'matematica'],
          mandatoryExams: [
            'Calculus & Real Analysis (Analisi Matematica I e II)',
            'Linear Algebra and Geometry (Algebra Lineare e Geometria)',
            'Probability and Statistics (Probabilità e Statistica)',
            'Numerical Analysis (Calcolo Numerico)',
            'Differential Equations & Mathematical Physics',
            'Scientific Computing & Programming (Programmazione)'
          ]
        },
        {
          id: 'bsc_physics',
          label: 'B.Sc. in Physics (Fisica)',
          keywords: ['physics', 'fisica'],
          mandatoryExams: [
            'Classical Mechanics & Thermodynamics (Fisica Generale)',
            'Electromagnetism & Optics (Elettromagnetismo)',
            'Quantum Mechanics (Meccanica Quantistica)',
            'Calculus & Linear Algebra (Analisi Matematica)',
            'Experimental Physics Laboratory (Laboratorio di Fisica)',
            'Numerical Methods & Scientific Computing (Calcolo Numerico)'
          ]
        },
        {
          id: 'bsc_chem',
          label: 'B.Sc. in Chemistry (Chimica)',
          keywords: ['chemistry', 'chimica'],
          mandatoryExams: [
            'General and Inorganic Chemistry (Chimica Generale)',
            'Organic Chemistry (Chimica Organica)',
            'Analytical Chemistry & Spectroscopy (Chimica Analitica)',
            'Physical Chemistry & Thermodynamics (Chimica Fisica)',
            'Biochemistry (Biochimica)',
            'Chemistry Laboratory & GLP Safety (Laboratorio di Chimica)'
          ]
        }
      ],
      masters: [
        {
          id: 'msc_ds_stat',
          label: 'M.Sc. in Data Science / Applied Mathematics / Physics',
          keywords: ['data', 'applied', 'physics', 'statistics', 'quantitative'],
          mandatoryExams: [
            'Statistical Modeling & Machine Learning',
            'Stochastic Processes & Quantitative Methods',
            'Computational Simulation & Scientific Computing',
            'Advanced Research Seminar & Thesis'
          ]
        }
      ]
    }
  };

  function getProgramsForFaculty(facultyId) {
    return DEGREE_CATALOG[facultyId] || DEGREE_CATALOG.cs_eng;
  }

  // Find mandatory exams for a selected (or custom-typed) Bachelor + Master degree
  function resolveMandatoryExams(facultyId, bachelorName, masterName) {
    const catalog = getProgramsForFaculty(facultyId);
    const exams = [];
    const seen = new Set();

    function addAll(list) {
      for (const ex of list) {
        const key = ex.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          exams.push(ex);
        }
      }
    }

    function matchProgram(name, list, fallbackFirst) {
      if (!name || !name.trim()) return;
      const lower = name.toLowerCase();
      // Exact label match first
      const exact = list.find(p => p.label.toLowerCase() === lower);
      if (exact) {
        addAll(exact.mandatoryExams);
        return;
      }
      // Keyword match across selected faculty
      const kwMatch = list.find(p => p.keywords.some(kw => lower.includes(kw)));
      if (kwMatch) {
        addAll(kwMatch.mandatoryExams);
        return;
      }
      // Keyword match across all faculties if user typed a cross-faculty degree
      for (const fac of Object.values(DEGREE_CATALOG)) {
        const pool = [...(fac.bachelors || []), ...(fac.masters || [])];
        const anyMatch = pool.find(p => p.keywords.some(kw => lower.includes(kw)));
        if (anyMatch) {
          addAll(anyMatch.mandatoryExams);
          return;
        }
      }
      // Fallback to primary program of the faculty
      if (fallbackFirst && list.length > 0) {
        addAll(list[0].mandatoryExams);
      }
    }

    matchProgram(bachelorName, catalog.bachelors || [], true);
    matchProgram(masterName, catalog.masters || [], false);

    return exams;
  }

  // Infer the closest facultyId from Bachelor's / Master's degree names
  function inferFacultyFromDegrees(bachelorName, masterName) {
    const combined = `${bachelorName || ''} ${masterName || ''}`.toLowerCase().trim();
    if (!combined) return null;

    // 1. Check exact or keyword match in DEGREE_CATALOG
    for (const [facId, progs] of Object.entries(DEGREE_CATALOG)) {
      const pool = [...(progs.bachelors || []), ...(progs.masters || [])];
      for (const p of pool) {
        if (combined.includes(p.label.toLowerCase()) || p.keywords.some(kw => combined.includes(kw))) {
          return facId;
        }
      }
    }

    // 2. Broad keyword fallback
    if (/(law|giurisprud|legal|polit|diplom|public affairs)/i.test(combined)) return 'law';
    if (/(medicin|chirurg|nurs|infermier|biotech|farmac|pharma|dentist|odont|veterin|health|clinic)/i.test(combined)) return 'medicine';
    if (/(econ|financ|finanz|manag|business|market|account|ragioner|audit|bank|commerce)/i.test(combined)) return 'economics';
    if (/(archit|design|urban|interior|landscape|restaur)/i.test(combined)) return 'architecture';
    if (/(psych|psicolog|humanit|letter|filosof|philosoph|storia|history|sociolog|pedagog|educat|communic|lingu|media)/i.test(combined)) return 'humanities';
    if (/(math|matemat|physic|fisic|chem|chimic|biolog|geolog|statist|astron|natural science)/i.test(combined)) return 'sciences';
    if (/(comput|informatic|software|engineer|ingegner|data science|ai|robot|electron|mechan|aerospace|civil|cyber)/i.test(combined)) return 'cs_eng';

    return null;
  }

  window.CVBuilder.DegreeCatalog = {
    POPULAR_SCHOOLS,
    DEGREE_CATALOG,
    getProgramsForFaculty,
    resolveMandatoryExams,
    inferFacultyFromDegrees
  };
})();
