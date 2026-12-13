// Intelligent Bilingual (EN + IT) Exam-to-Skill Extraction Engine
window.CVBuilder = window.CVBuilder || {};

(function () {
  // Normalize text: lowercase, strip accents, collapse whitespace
  function normalize(str) {
    return (str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9+#/\s-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Knowledge base: each rule matches exam keywords (EN + IT) and yields categorized skills
  const SKILL_RULES = [
    // --- COMPUTER SCIENCE & ENGINEERING ---
    {
      keywords: ['algorithm', 'algoritm', 'data structure', 'strutture dati', 'complexity'],
      technical: ['Algorithm Design', 'Data Structures', 'Complexity Analysis'],
      tools: [],
      soft: ['Analytical Problem Solving']
    },
    {
      keywords: ['operating system', 'sistemi operativi', 'kernel', 'concurrency', 'concorrenza'],
      technical: ['Operating Systems', 'Concurrency & Multithreading', 'Memory Management'],
      tools: ['Linux / Unix', 'C / Bash'],
      soft: []
    },
    {
      keywords: ['database', 'basi di dati', 'data management', 'sql', 'relational'],
      technical: ['Relational Database Design', 'Data Modeling', 'Query Optimization'],
      tools: ['SQL', 'PostgreSQL / MySQL'],
      soft: []
    },
    {
      keywords: ['software engineering', 'ingegneria del software', 'agile', 'uml', 'testing'],
      technical: ['Software Architecture', 'System Design', 'Software Testing'],
      tools: ['Git', 'UML', 'Agile / Scrum'],
      soft: ['Team Collaboration']
    },
    {
      keywords: ['network', 'reti di calcolatori', 'reti', 'tcp', 'http', 'distributed', 'distribuiti'],
      technical: ['Computer Networks', 'TCP/IP & HTTP Protocols', 'Distributed Systems'],
      tools: ['Wireshark / Networking Tools'],
      soft: []
    },
    {
      keywords: ['machine learning', 'apprendimento automatico', 'deep learning', 'neural', 'ai', 'artificial intelligence', 'intelligenza artificiale'],
      technical: ['Machine Learning', 'Predictive Modeling', 'Model Evaluation'],
      tools: ['Python', 'scikit-learn / PyTorch'],
      soft: ['Data-Driven Decision Making']
    },
    {
      keywords: ['web', 'frontend', 'backend', 'programmazione web', 'internet', 'full stack', 'human computer', 'interazione uomo'],
      technical: ['Web Development', 'REST APIs', 'UI/UX Fundamentals'],
      tools: ['HTML / CSS', 'JavaScript'],
      soft: []
    },
    {
      keywords: ['cybersecurity', 'security', 'sicurezza', 'cryptography', 'crittografia'],
      technical: ['Information Security', 'Cryptography', 'Vulnerability Assessment'],
      tools: [],
      soft: ['Risk Awareness']
    },
    {
      keywords: ['programming', 'programmazione', 'object oriented', 'oggetti', 'java', 'python', 'c++', 'compilatori', 'compiler'],
      technical: ['Object-Oriented Programming', 'Software Development', 'Debugging'],
      tools: ['Java / Python / C++'],
      soft: ['Logical Thinking']
    },
    {
      keywords: ['cloud', 'devops', 'docker', 'kubernetes', 'virtualization', 'big data', 'data mining'],
      technical: ['Cloud Computing', 'Data Mining', 'Scalable Systems'],
      tools: ['Docker / Cloud Platforms'],
      soft: []
    },
    {
      keywords: ['embedded', 'microcontroller', 'electronics', 'elettronica', 'digital logic', 'architettura degli elaboratori', 'computer architecture', 'signal', 'segnali'],
      technical: ['Computer Architecture', 'Digital Electronics', 'Signal Processing'],
      tools: ['C / Assembly', 'MATLAB'],
      soft: []
    },
    {
      keywords: ['control', 'controlli automatici', 'robotics', 'robotica', 'mechatronics', 'meccatronica', 'automation', 'automazione'],
      technical: ['Control Systems', 'System Modeling', 'Automation'],
      tools: ['MATLAB / Simulink'],
      soft: []
    },

    // --- MATHEMATICS, PHYSICS & NATURAL SCIENCES ---
    {
      keywords: ['calculus', 'analisi matematica', 'differential', 'equazioni differenziali', 'real analysis'],
      technical: ['Mathematical Analysis', 'Differential Equations', 'Quantitative Reasoning'],
      tools: [],
      soft: ['Abstract Problem Solving']
    },
    {
      keywords: ['linear algebra', 'algebra lineare', 'geometry', 'geometria', 'discrete math', 'matematica discreta'],
      technical: ['Linear Algebra', 'Matrix Computation', 'Discrete Mathematics'],
      tools: [],
      soft: ['Structured Thinking']
    },
    {
      keywords: ['probability', 'probabilita', 'statistics', 'statistica', 'stochastic', 'stocastic'],
      technical: ['Statistical Analysis', 'Hypothesis Testing', 'Probability Theory'],
      tools: ['R / Python / Excel'],
      soft: ['Quantitative Reasoning']
    },
    {
      keywords: ['numerical', 'calcolo numerico', 'scientific computing', 'programmazione scientifica', 'simulation', 'simulazione', 'optimization', 'ricerca operativa', 'operations research'],
      technical: ['Numerical Methods', 'Mathematical Optimization', 'Computational Modeling'],
      tools: ['MATLAB', 'Python (NumPy/SciPy)'],
      soft: []
    },
    {
      keywords: ['physics', 'fisica', 'quantum', 'quantistica', 'mechanics', 'meccanica', 'thermodynamics', 'termodinamica', 'electromagnetism', 'elettromagnetismo'],
      technical: ['Physical Modeling', 'Experimental Error Analysis', 'Applied Physics'],
      tools: ['LaTeX', 'Data Acquisition'],
      soft: ['Critical Thinking']
    },
    {
      keywords: ['chemistry', 'chimica', 'spectroscopy', 'spettroscopia', 'chromatography', 'materials', 'materiali'],
      technical: ['Analytical Chemistry', 'Laboratory Techniques', 'Material Characterization'],
      tools: ['Lab Instrumentation', 'Safety & GLP Protocols'],
      soft: ['Attention to Detail']
    },
    {
      keywords: ['biology', 'biologia', 'genetics', 'genetica', 'molecular', 'molecolare', 'biochemistry', 'biochimica', 'biotech'],
      technical: ['Molecular Biology', 'Biochemical Assays', 'Experimental Design'],
      tools: ['PCR / Microscopy', 'Lab Documentation'],
      soft: ['Scientific Rigor']
    },

    // --- ECONOMICS, FINANCE & MANAGEMENT ---
    {
      keywords: ['microeconomics', 'macroeconomics', 'microeconomia', 'macroeconomia', 'political economy', 'economia politica'],
      technical: ['Economic Analysis', 'Market Dynamics', 'Policy Evaluation'],
      tools: [],
      soft: ['Strategic Thinking']
    },
    {
      keywords: ['corporate finance', 'finanza aziendale', 'finance', 'finanza', 'investments', 'portfolio', 'derivatives', 'banking', 'banca'],
      technical: ['Financial Analysis', 'Valuation (DCF & Multiples)', 'Capital Budgeting', 'Risk Management'],
      tools: ['Microsoft Excel (Financial Modeling)'],
      soft: []
    },
    {
      keywords: ['econometrics', 'econometria', 'time series', 'serie storiche', 'quantitative methods'],
      technical: ['Econometric Modeling', 'Regression Analysis', 'Forecasting'],
      tools: ['Stata / R', 'Excel'],
      soft: ['Data Interpretation']
    },
    {
      keywords: ['accounting', 'ragioneria', 'bilancio', 'financial reporting', 'audit', 'revisione', 'controllo di gestione', 'management control'],
      technical: ['Financial Accounting', 'Financial Statement Analysis', 'Budgeting & Variance Analysis'],
      tools: ['Excel', 'IFRS / GAAP Standards'],
      soft: ['Precision & Accuracy']
    },
    {
      keywords: ['management', 'economia aziendale', 'strategy', 'strategia', 'organization', 'organizzazione aziendale', 'project management', 'supply chain', 'operations'],
      technical: ['Business Strategy', 'Operations Management', 'KPI Tracking'],
      tools: ['PowerPoint / Pitch Decks', 'Project Management Tools'],
      soft: ['Leadership', 'Cross-Functional Collaboration']
    },
    {
      keywords: ['marketing', 'consumer behavior', 'brand', 'digital marketing', 'market research'],
      technical: ['Market Research', 'Brand Positioning', 'Customer Segmentation'],
      tools: ['Analytics & Presentation Tools'],
      soft: ['Persuasive Communication']
    },

    // --- MEDICINE, NURSING & HEALTHCARE ---
    {
      keywords: ['anatomy', 'anatomia', 'histology', 'istologia', 'embryology'],
      technical: ['Human Anatomy', 'Medical Terminology', 'Anatomical Assessment'],
      tools: [],
      soft: ['Attention to Detail']
    },
    {
      keywords: ['physiology', 'fisiologia', 'pathophysiology', 'fisiopatologia'],
      technical: ['Human Physiology', 'Clinical Mechanism Analysis'],
      tools: [],
      soft: []
    },
    {
      keywords: ['pharmacology', 'farmacologia', 'toxicology', 'tossicologia'],
      technical: ['Pharmacology', 'Drug Interactions & Dosing', 'Therapeutic Protocols'],
      tools: [],
      soft: ['Clinical Safety Awareness']
    },
    {
      keywords: ['pathology', 'patologia', 'internal medicine', 'medicina interna', 'surgery', 'chirurgia', 'clinical', 'clinica', 'nursing', 'infermieristica', 'pediatrics', 'cardiology', 'neurology'],
      technical: ['Clinical Assessment', 'Patient History Taking', 'Evidence-Based Medicine'],
      tools: ['Clinical Documentation / EHR'],
      soft: ['Patient Empathy', 'Multidisciplinary Teamwork']
    },
    {
      keywords: ['microbiology', 'microbiologia', 'immunology', 'immunologia', 'virology', 'virologia'],
      technical: ['Microbiology & Immunology', 'Infection Control', 'Diagnostic Assays'],
      tools: ['Biosafety & Sterile Technique'],
      soft: []
    },
    {
      keywords: ['epidemiology', 'epidemiologia', 'public health', 'igiene', 'sanita pubblica', 'statistica medica', 'medical statistics'],
      technical: ['Epidemiology', 'Biostatistics', 'Clinical Study Design'],
      tools: ['SPSS / R'],
      soft: []
    },

    // --- LAW & POLITICAL SCIENCE ---
    {
      keywords: ['constitutional', 'costituzionale', 'public law', 'diritto pubblico', 'administrative', 'amministrativo'],
      technical: ['Constitutional & Public Law', 'Statutory Interpretation', 'Regulatory Analysis'],
      tools: ['Legal Databases (EUR-Lex / DeJure)'],
      soft: ['Critical Reasoning']
    },
    {
      keywords: ['private law', 'diritto privato', 'civil law', 'diritto civile', 'contracts', 'contratti', 'obligations'],
      technical: ['Contract Analysis', 'Private & Civil Law', 'Legal Drafting'],
      tools: [],
      soft: ['Structured Writing']
    },
    {
      keywords: ['commercial law', 'diritto commerciale', 'corporate law', 'diritto societario', 'antitrust', 'tax law', 'diritto tributario', 'labor law', 'diritto del lavoro'],
      technical: ['Corporate & Commercial Law', 'Regulatory Compliance', 'Governance Analysis'],
      tools: [],
      soft: ['Negotiation']
    },
    {
      keywords: ['criminal law', 'diritto penale', 'procedure', 'processuale'],
      technical: ['Criminal / Procedural Law', 'Case Law Research', 'Legal Argumentation'],
      tools: [],
      soft: ['Oral Advocacy']
    },
    {
      keywords: ['european union', 'unione europea', 'international law', 'diritto internazionale', 'diplomacy', 'political science', 'scienze politiche', 'international relations', 'relazioni internazionali'],
      technical: ['EU & International Law', 'Policy Analysis', 'Comparative Legal Research'],
      tools: ['EUR-Lex / Institutional Research'],
      soft: ['Cross-Cultural Communication']
    },

    // --- ARCHITECTURE & DESIGN ---
    {
      keywords: ['architectural design', 'progettazione architettonica', 'design studio', 'product design', 'industrial design', 'interior'],
      technical: ['Architectural / Spatial Design', 'Concept Development', 'Design Presentation'],
      tools: ['AutoCAD', 'Rhino / SketchUp', 'Adobe Creative Suite'],
      soft: ['Creative Problem Solving']
    },
    {
      keywords: ['structural', 'scienza delle costruzioni', 'tecnica delle costruzioni', 'statics', 'statica'],
      technical: ['Structural Mechanics', 'Load & Stability Analysis'],
      tools: ['Structural Analysis Software'],
      soft: []
    },
    {
      keywords: ['urban', 'urbanistica', 'landscape', 'paesaggio', 'territory'],
      technical: ['Urban Planning', 'Spatial & GIS Analysis', 'Site Analysis'],
      tools: ['QGIS / CAD'],
      soft: []
    },
    {
      keywords: ['cad', 'bim', 'disegno', 'representation', 'rappresentazione', 'modeling', 'modellazione', '3d'],
      technical: ['Technical Drafting', '3D Modeling & Visualization', 'BIM Coordination'],
      tools: ['AutoCAD', 'Revit / ArchiCAD', 'V-Ray / Blender'],
      soft: []
    },
    {
      keywords: ['restoration', 'restauro', 'history of architecture', 'storia dell architettura', 'heritage'],
      technical: ['Architectural Conservation', 'Historical Survey & Analysis'],
      tools: [],
      soft: ['Research & Documentation']
    },
    {
      keywords: ['building technology', 'tecnologia dell architettura', 'fisica tecnica', 'sustainability', 'sostenibilita', 'energy', 'energetica'],
      technical: ['Building Technology', 'Sustainable Design', 'Energy Efficiency Analysis'],
      tools: [],
      soft: []
    },

    // --- PSYCHOLOGY, EDUCATION & HUMANITIES ---
    {
      keywords: ['cognitive', 'cognitiva', 'neuropsychology', 'neuropsicologia', 'neuroscience', 'neuroscienze'],
      technical: ['Cognitive Assessment', 'Behavioral Analysis', 'Experimental Psychology'],
      tools: [],
      soft: ['Analytical Observation']
    },
    {
      keywords: ['psychometrics', 'psicometria', 'research methods', 'metodologia della ricerca'],
      technical: ['Psychometrics', 'Survey Design', 'Quantitative & Qualitative Research'],
      tools: ['SPSS / R / Jamovi'],
      soft: []
    },
    {
      keywords: ['clinical psychology', 'psicologia clinica', 'developmental', 'sviluppo', 'pedagogy', 'pedagogia', 'education', 'educazione'],
      technical: ['Psychological Assessment', 'Interviewing Techniques', 'Educational Design'],
      tools: [],
      soft: ['Active Listening', 'Empathy']
    },
    {
      keywords: ['work psychology', 'psicologia del lavoro', 'organizational', 'hr', 'human resources', 'risorse umane'],
      technical: ['Organizational Behavior', 'Talent Assessment', 'Workplace Wellbeing'],
      tools: [],
      soft: ['People Management', 'Conflict Resolution']
    },
    {
      keywords: ['social psychology', 'psicologia sociale', 'sociology', 'sociologia', 'communication', 'comunicazione', 'linguistics', 'linguistica', 'literature', 'letteratura', 'philosophy', 'filosofia', 'history', 'storia'],
      technical: ['Qualitative Research', 'Content Analysis', 'Editorial Writing'],
      tools: [],
      soft: ['Written & Verbal Communication', 'Critical Analysis']
    },

    // --- LANGUAGES & GENERAL ---
    {
      keywords: ['english', 'inglese', 'french', 'francese', 'german', 'tedesco', 'spanish', 'spagnolo', 'translation', 'traduzione'],
      technical: ['Technical & Academic Translation', 'Multilingual Communication'],
      tools: [],
      soft: ['Intercultural Communication']
    },
    {
      keywords: ['laboratory', 'laboratorio', 'lab', 'thesis', 'tesi', 'seminar', 'seminario', 'internship', 'tirocinio', 'stage'],
      technical: ['Applied Project Execution', 'Technical Reporting'],
      tools: [],
      soft: ['Independent Research', 'Time Management']
    }
  ];

  // Parse a raw exam line, stripping optional grades/credits like "Databases - 30/30 (9 CFU)"
  function parseExamLine(rawLine) {
    let cleaned = rawLine.trim();
    if (!cleaned) return null;

    // Remove leading bullets or numbers like "1. ", "- ", "* "
    cleaned = cleaned.replace(/^(\d+[\).\s-]+|[-•*]\s+)/, '').trim();
    if (!cleaned) return null;

    // Try extracting optional grade (e.g., 30/30, 30L, 28, A, 4.0) or CFU/ECTS
    let grade = '';
    const gradeMatch = cleaned.match(/(\b(?:1[89]|2[0-9]|30)(?:\s*\/\s*30|\s*L|\s*e\s*lode)?\b)/i);
    if (gradeMatch) {
      grade = gradeMatch[1].trim();
    }

    // Clean display name by removing trailing "- 30/30 (9 CFU)" or similar metadata
    const displayName = cleaned
      .replace(/\s*[-–|]\s*(?:1[89]|2[0-9]|30)(?:\s*\/\s*30|\s*L|\s*e\s*lode)?\b.*$/i, '')
      .replace(/\s*\(\s*\d+\s*(?:cfu|ects|credits?)\s*\)/gi, '')
      .trim();

    return {
      raw: rawLine.trim(),
      name: displayName || cleaned,
      grade: grade
    };
  }

  // Parse multi-line or comma/semicolon-separated exam input
  function parseExamList(text) {
    if (!text) return [];
    // Split primarily by newlines or semicolons; if single line with commas, split by comma
    let lines = text.split(/\r?\n|;/).map(s => s.trim()).filter(Boolean);
    if (lines.length === 1 && lines[0].includes(',')) {
      lines = lines[0].split(',').map(s => s.trim()).filter(Boolean);
    }
    const seen = new Set();
    const exams = [];
    for (const line of lines) {
      const parsed = parseExamLine(line);
      if (!parsed) continue;
      const key = normalize(parsed.name);
      if (key && !seen.has(key)) {
        seen.add(key);
        exams.push(parsed);
      }
    }
    return exams;
  }

  // Extract categorized skills with traceability back to source exams
  function extractSkillsFromExams(exams) {
    const skillMap = new Map(); // key: normalized skill -> { name, category, sources: Set }

    function addSkill(name, category, examName) {
      const key = normalize(name);
      if (!skillMap.has(key)) {
        skillMap.set(key, {
          name,
          category, // 'technical' | 'tools' | 'soft'
          sources: new Set([examName])
        });
      } else {
        skillMap.get(key).sources.add(examName);
      }
    }

    const unmatchedExams = [];

    for (const exam of exams) {
      const examName = typeof exam === 'string' ? exam : exam.name;
      const norm = normalize(examName);
      let matchedAny = false;

      for (const rule of SKILL_RULES) {
        const hit = rule.keywords.some(kw => norm.includes(kw));
        if (hit) {
          matchedAny = true;
          rule.technical.forEach(s => addSkill(s, 'technical', examName));
          rule.tools.forEach(s => addSkill(s, 'tools', examName));
          rule.soft.forEach(s => addSkill(s, 'soft', examName));
        }
      }

      if (!matchedAny && examName.length > 2) {
        unmatchedExams.push(examName);
        // Smart fallback: turn the cleaned exam title itself into a domain knowledge skill
        const cleanTitle = examName.replace(/\s*\([^)]*\)\s*/g, '').trim();
        if (cleanTitle.length > 2 && cleanTitle.length <= 45) {
          addSkill(cleanTitle + ' Fundamentals', 'technical', examName);
        }
      }
    }

    const result = Array.from(skillMap.values()).map(item => ({
      name: item.name,
      category: item.category,
      sources: Array.from(item.sources)
    }));

    // Sort: technical first, then tools, then soft; within each, by number of matching exams desc
    const catOrder = { technical: 0, tools: 1, soft: 2 };
    result.sort((a, b) => {
      if (catOrder[a.category] !== catOrder[b.category]) {
        return catOrder[a.category] - catOrder[b.category];
      }
      return b.sources.length - a.sources.length;
    });

    return {
      skills: result,
      unmatchedExams
    };
  }

  window.CVBuilder.SkillExtractor = {
    parseExamList,
    extractSkillsFromExams,
    normalize
  };
})();
