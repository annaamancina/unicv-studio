ok// UniCV Studio — Main Application Controller
(function () {
  const { FACULTIES, DegreeCatalog, SkillExtractor, PdfTranscriptParser, EnglishImprover } = window.CVBuilder;
  const STORAGE_KEY = 'unicv_studio_state_v1';
  let lastSummaryBeforeImprove = null;

  // Default state
  function createDefaultState() {
    return {
      step: 0,
      facultyId: 'cs_eng',
      template: 'tech',
      accentColor: '#2563eb',
      academic: {
        bachelorSchool: '',
        bachelor: 'B.Sc. in Computer Science (Informatica)',
        bachelorDates: '2021 – 2024',
        masterSchool: '',
        master: '',
        masterDates: '2024 – Present'
      },
      examsCustomized: false,
      profile: {
        fullName: '',
        targetRole: '',
        email: '',
        phone: '',
        location: '',
        linkedin: '',
        portfolio: '',
        degreeStatus: "Master's student",
        summary: ''
      },
      education: [
        {
          id: uid(),
          degree: "B.Sc. in Computer Science",
          institution: '',
          dates: '2021 – 2024',
          grade: '',
          thesis: ''
        }
      ],
      examText: '',
      parsedExams: [],
      showCoursework: true,
      // skills: { name, category: 'technical'|'tools'|'soft', sources: [], selected: true, custom?: true }
      skills: [],
      experiences: [
        {
          id: uid(),
          title: '',
          organization: '',
          dates: '',
          type: 'Project / Experience',
          description: ''
        }
      ],
      languages: [
        { id: uid(), name: 'Italian', level: 'Native' },
        { id: uid(), name: 'English', level: 'B2 – Upper Intermediate' }
      ],
      certifications: []
    };
  }

  function uid() {
    return 'id_' + Math.random().toString(36).slice(2, 9);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Load saved state or default
  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      return Object.assign(createDefaultState(), parsed);
    } catch (e) {
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      const el = document.getElementById('saveIndicator');
      if (el) {
        el.textContent = 'Saved ✓';
        setTimeout(() => { el.textContent = 'Saved locally'; }, 1200);
      }
    } catch (e) {
      // Ignore storage quota errors
    }
  }

  function getFaculty() {
    return FACULTIES[state.facultyId] || FACULTIES.cs_eng;
  }

  // =========================================================================
  // Initialization & Event Wiring
  // =========================================================================
  function init() {
    populateSchoolDatalist();
    populateFacultySelect();
    bindStaticInputs();
    syncFormFromState();
    updateDegreeSuggestionsUI();
    updateStepUI();
    // Auto-load mandatory exams on fresh start if no exams yet
    if (!state.examText && !state.examsCustomized) {
      applyMandatoryExamsToState(false);
    } else {
      renderActiveExamChips();
    }
    renderAllDynamicLists();
    renderExtractedSkills();
    renderCV();
  }

  function bindStaticInputs() {
    // Stepper buttons
    document.querySelectorAll('.step-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.step = Number(btn.dataset.step);
        updateStepUI();
        saveState();
      });
    });

    document.getElementById('btnPrevStep').addEventListener('click', () => {
      if (state.step > 0) {
        state.step--;
        updateStepUI();
        saveState();
      }
    });

    document.getElementById('btnNextStep').addEventListener('click', () => {
      if (state.step < 4) {
        state.step++;
        updateStepUI();
        saveState();
      }
    });

    // Step 0: Parallel Bachelor's & Master's setup (with separate schools & dates)
    const setupBachelorSchoolEl = document.getElementById('setupBachelorSchool');
    const setupBachelorEl = document.getElementById('setupBachelor');
    const setupBachelorDatesEl = document.getElementById('setupBachelorDates');
    const setupMasterSchoolEl = document.getElementById('setupMasterSchool');
    const setupMasterEl = document.getElementById('setupMaster');
    const setupMasterDatesEl = document.getElementById('setupMasterDates');

    function onAcademicMetaChange() {
      syncAcademicToEducation();
      renderEducationList();
      renderCV();
      saveState();
    }

    function onAcademicDegreeChange() {
      // Automatically infer faculty/field from the entered Bachelor's / Master's degree
      const inferred = DegreeCatalog.inferFacultyFromDegrees(state.academic.bachelor, state.academic.master);
      if (inferred && inferred !== state.facultyId) {
        applyFacultyChange(inferred, false);
      }
      syncAcademicToEducation();
      if (!state.examsCustomized) {
        applyMandatoryExamsToState(false);
      } else {
        renderActiveExamChips();
      }
      renderEducationList();
      renderCV();
      saveState();
    }

    setupBachelorSchoolEl.addEventListener('input', () => {
      state.academic.bachelorSchool = setupBachelorSchoolEl.value;
      onAcademicMetaChange();
    });

    setupBachelorDatesEl.addEventListener('input', () => {
      state.academic.bachelorDates = setupBachelorDatesEl.value;
      onAcademicMetaChange();
    });

    setupBachelorEl.addEventListener('input', () => {
      state.academic.bachelor = setupBachelorEl.value;
      onAcademicDegreeChange();
    });

    setupMasterSchoolEl.addEventListener('input', () => {
      state.academic.masterSchool = setupMasterSchoolEl.value;
      onAcademicMetaChange();
    });

    setupMasterDatesEl.addEventListener('input', () => {
      state.academic.masterDates = setupMasterDatesEl.value;
      onAcademicMetaChange();
    });

    setupMasterEl.addEventListener('input', () => {
      state.academic.master = setupMasterEl.value;
      onAcademicDegreeChange();
    });

    document.getElementById('btnReloadMandatory').addEventListener('click', () => {
      state.examsCustomized = false;
      applyMandatoryExamsToState(true);
    });

    document.getElementById('facultySelect').addEventListener('change', (e) => {
      applyFacultyChange(e.target.value, true);
    });

    document.getElementById('btnQuickAddExam').addEventListener('click', addQuickExam);
    document.getElementById('quickAddExamInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addQuickExam();
      }
    });

    // Profile fields
    const profileFields = ['fullName', 'targetRole', 'email', 'phone', 'location', 'linkedin', 'portfolio', 'summary'];
    profileFields.forEach(field => {
      const el = document.getElementById(field);
      el.addEventListener('input', () => {
        state.profile[field] = el.value;
        renderCV();
        saveState();
      });
    });

    document.getElementById('degreeStatusSelect').addEventListener('change', (e) => {
      state.profile.degreeStatus = e.target.value;
      saveState();
    });

    // Generate draft summary & Improve English
    document.getElementById('btnGenerateSummary').addEventListener('click', generateSummaryDraft);
    document.getElementById('btnImproveEnglish').addEventListener('click', improveSummaryDraft);
    document.getElementById('btnUndoImprove').addEventListener('click', undoSummaryImprove);

    // Education & Exams
    document.getElementById('btnAddEducation').addEventListener('click', () => {
      state.education.push({
        id: uid(),
        degree: '',
        institution: '',
        dates: '',
        grade: '',
        thesis: ''
      });
      renderEducationList();
      renderCV();
      saveState();
    });

    document.getElementById('examInput').addEventListener('input', (e) => {
      state.examText = e.target.value;
      state.examsCustomized = true;
      renderActiveExamChips();
      saveState();
    });

    // PDF Transcript upload & drag-and-drop
    const pdfInput = document.getElementById('inputPdfTranscript');
    const pdfDropzone = document.getElementById('pdfDropzone');

    pdfInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) handlePdfTranscriptFile(file);
      e.target.value = '';
    });

    pdfDropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      pdfDropzone.classList.add('drag-over');
    });

    pdfDropzone.addEventListener('dragleave', () => {
      pdfDropzone.classList.remove('drag-over');
    });

    pdfDropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      pdfDropzone.classList.remove('drag-over');
      const file = e.dataTransfer.files[0];
      if (file && (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf'))) {
        handlePdfTranscriptFile(file);
      } else {
        showPdfStatus('error', 'Please drop a valid .pdf file.');
      }
    });

    document.getElementById('btnCloseRawPdf').addEventListener('click', () => {
      document.getElementById('pdfRawArea').classList.add('hidden');
    });

    document.getElementById('btnLoadSampleExams').addEventListener('click', () => {
      const faculty = getFaculty();
      state.examText = faculty.sampleExams.join('\n');
      document.getElementById('examInput').value = state.examText;
      runSkillExtraction();
    });

    document.getElementById('btnExtractSkills').addEventListener('click', runSkillExtraction);

    document.getElementById('showCoursework').addEventListener('change', (e) => {
      state.showCoursework = e.target.checked;
      renderCV();
      saveState();
    });

    document.getElementById('btnSelectAllSkills').addEventListener('click', () => {
      state.skills.forEach(s => { s.selected = true; });
      renderExtractedSkills();
      renderCV();
      saveState();
    });

    document.getElementById('btnClearSkills').addEventListener('click', () => {
      state.skills.forEach(s => { s.selected = false; });
      renderExtractedSkills();
      renderCV();
      saveState();
    });

    document.getElementById('btnAddCustomSkill').addEventListener('click', addCustomSkill);
    document.getElementById('customSkillInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addCustomSkill();
      }
    });

    // Experience, Languages, Certs
    document.getElementById('btnAddExperience').addEventListener('click', () => {
      state.experiences.push({
        id: uid(),
        title: '',
        organization: '',
        dates: '',
        type: 'Experience / Project',
        description: ''
      });
      renderExperienceList();
      renderCV();
      saveState();
    });

    document.getElementById('btnAddLanguage').addEventListener('click', () => {
      state.languages.push({ id: uid(), name: '', level: 'B2 – Upper Intermediate' });
      renderLanguageList();
      renderCV();
      saveState();
    });

    document.getElementById('btnAddCert').addEventListener('click', () => {
      state.certifications.push({ id: uid(), title: '', issuer: '', year: '' });
      renderCertList();
      renderCV();
      saveState();
    });

    // Template & Accent Color
    document.getElementById('templateSelect').addEventListener('change', (e) => {
      state.template = e.target.value;
      renderCV();
      saveState();
    });

    document.querySelectorAll('#colorSwatches .swatch').forEach(btn => {
      btn.addEventListener('click', () => {
        state.accentColor = btn.dataset.color;
        syncAccentUI();
        renderCV();
        saveState();
      });
    });

    // Topbar actions: Print PDF, Export JSON, Import JSON, Reset
    document.getElementById('btnPrintPdf').addEventListener('click', () => {
      window.print();
    });

    document.getElementById('btnExportJson').addEventListener('click', exportJsonDraft);
    document.getElementById('inputImportJson').addEventListener('change', importJsonDraft);

    document.getElementById('btnReset').addEventListener('click', () => {
      if (confirm('Reset all CV fields and start fresh?')) {
        state = createDefaultState();
        localStorage.removeItem(STORAGE_KEY);
        syncFormFromState();
        updateDegreeSuggestionsUI();
        updateStepUI();
        applyMandatoryExamsToState(false);
        renderAllDynamicLists();
        renderExtractedSkills();
        renderCV();
      }
    });
  }

  function syncFormFromState() {
    if (!state.academic) {
      state.academic = {
        bachelorSchool: '',
        bachelor: '',
        bachelorDates: '2021 – 2024',
        masterSchool: '',
        master: '',
        masterDates: '2024 – Present'
      };
    }
    // Migrate legacy single school field if present
    if (state.academic.school && !state.academic.bachelorSchool) {
      state.academic.bachelorSchool = state.academic.school;
    }
    document.getElementById('setupBachelorSchool').value = state.academic.bachelorSchool || '';
    document.getElementById('setupBachelor').value = state.academic.bachelor || '';
    document.getElementById('setupBachelorDates').value = state.academic.bachelorDates || '';
    document.getElementById('setupMasterSchool').value = state.academic.masterSchool || '';
    document.getElementById('setupMaster').value = state.academic.master || '';
    document.getElementById('setupMasterDates').value = state.academic.masterDates || '';

    const p = state.profile;
    document.getElementById('fullName').value = p.fullName || '';
    document.getElementById('targetRole').value = p.targetRole || '';
    document.getElementById('email').value = p.email || '';
    document.getElementById('phone').value = p.phone || '';
    document.getElementById('location').value = p.location || '';
    document.getElementById('linkedin').value = p.linkedin || '';
    document.getElementById('portfolio').value = p.portfolio || '';
    document.getElementById('summary').value = p.summary || '';
    document.getElementById('degreeStatusSelect').value = p.degreeStatus || "Master's student";
    document.getElementById('examInput').value = state.examText || '';
    document.getElementById('showCoursework').checked = !!state.showCoursework;
    document.getElementById('templateSelect').value = state.template || 'modern';
    syncAccentUI();
    updateFacultyGuidanceUI();
  }

  function syncAccentUI() {
    document.documentElement.style.setProperty('--cv-accent', state.accentColor);
    document.querySelectorAll('#colorSwatches .swatch').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.color === state.accentColor);
    });
  }

  function updateStepUI() {
    document.querySelectorAll('.step-btn').forEach(btn => {
      btn.classList.toggle('active', Number(btn.dataset.step) === state.step);
    });
    document.querySelectorAll('.step-pane').forEach(pane => {
      pane.classList.toggle('active', Number(pane.dataset.pane) === state.step);
    });
    document.getElementById('btnPrevStep').disabled = state.step === 0;
    document.getElementById('btnNextStep').textContent = state.step === 4 ? 'Done ✓' : 'Next Step →';
    document.getElementById('btnNextStep').disabled = state.step === 4;
    document.getElementById('stepProgressText').textContent = `Step ${state.step + 1} of 5`;
  }

  // =========================================================================
  // Step 0: Degree, School & Mandatory Exams Auto-Sync
  // =========================================================================
  function populateSchoolDatalist() {
    const list = document.getElementById('schoolSuggestionsList');
    if (!list) return;
    list.innerHTML = DegreeCatalog.POPULAR_SCHOOLS
      .map(s => `<option value="${escapeHtml(s)}"></option>`)
      .join('');
  }

  function updateDegreeSuggestionsUI() {
    const progs = DegreeCatalog.getProgramsForFaculty(state.facultyId);
    const bList = document.getElementById('bachelorSuggestionsList');
    const mList = document.getElementById('masterSuggestionsList');
    const bChips = document.getElementById('bachelorQuickChips');
    const mChips = document.getElementById('masterQuickChips');

    bList.innerHTML = (progs.bachelors || [])
      .map(p => `<option value="${escapeHtml(p.label)}"></option>`)
      .join('');
    mList.innerHTML = (progs.masters || [])
      .map(p => `<option value="${escapeHtml(p.label)}"></option>`)
      .join('');

    bChips.innerHTML = (progs.bachelors || [])
      .map(p => `<button type="button" class="chip" data-pick-bachelor="${escapeHtml(p.label)}">${escapeHtml(p.label)}</button>`)
      .join('');
    mChips.innerHTML = (progs.masters || [])
      .map(p => `<button type="button" class="chip" data-pick-master="${escapeHtml(p.label)}">+ ${escapeHtml(p.label)}</button>`)
      .join('');

    bChips.querySelectorAll('[data-pick-bachelor]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.academic.bachelor = btn.dataset.pickBachelor;
        document.getElementById('setupBachelor').value = state.academic.bachelor;
        syncAcademicToEducation();
        applyMandatoryExamsToState(false);
        renderEducationList();
        renderCV();
        saveState();
      });
    });

    mChips.querySelectorAll('[data-pick-master]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.academic.master = btn.dataset.pickMaster;
        document.getElementById('setupMaster').value = state.academic.master;
        syncAcademicToEducation();
        applyMandatoryExamsToState(false);
        renderEducationList();
        renderCV();
        saveState();
      });
    });
  }

  function syncAcademicToEducation() {
    const bachelorSchool = (state.academic.bachelorSchool || '').trim();
    const bachelor = (state.academic.bachelor || '').trim();
    const bachelorDates = (state.academic.bachelorDates || '').trim();
    const masterSchool = (state.academic.masterSchool || '').trim();
    const master = (state.academic.master || '').trim();
    const masterDates = (state.academic.masterDates || '').trim();

    // Update or create linked Master / Bachelor entries while keeping any extra manual degrees
    const manualExtras = state.education.filter(e => !e.linkedSlot);
    const prevMaster = state.education.find(e => e.linkedSlot === 'master');
    const prevBachelor = state.education.find(e => e.linkedSlot === 'bachelor') || (!prevMaster && state.education[0] && !state.education[0].linkedSlot ? state.education[0] : null);

    const nextEdu = [];
    if (master || masterSchool) {
      nextEdu.push({
        id: prevMaster ? prevMaster.id : uid(),
        linkedSlot: 'master',
        degree: master || "Master's Degree",
        institution: masterSchool,
        dates: masterDates || (prevMaster ? prevMaster.dates : '2024 – Present'),
        grade: prevMaster ? prevMaster.grade : '',
        thesis: prevMaster ? prevMaster.thesis : ''
      });
    }
    if (bachelor || bachelorSchool) {
      nextEdu.push({
        id: prevBachelor ? prevBachelor.id : uid(),
        linkedSlot: 'bachelor',
        degree: bachelor || "Bachelor's Degree",
        institution: bachelorSchool,
        dates: bachelorDates || (prevBachelor ? prevBachelor.dates : '2021 – 2024'),
        grade: prevBachelor ? prevBachelor.grade : '',
        thesis: prevBachelor ? prevBachelor.thesis : ''
      });
    }

    // Keep any extra manually added degrees (excluding the initial default entry if we migrated it)
    for (const extra of manualExtras) {
      if (prevBachelor && extra.id === prevBachelor.id) continue;
      nextEdu.push(extra);
    }

    if (nextEdu.length > 0) {
      state.education = nextEdu;
    }
  }

  function renderActiveExamChips() {
    const exams = SkillExtractor.parseExamList(state.examText || '');
    const countEl = document.getElementById('mandatoryExamCount');
    const chipsEl = document.getElementById('mandatoryExamsChips');
    if (countEl) countEl.textContent = `${exams.length} exam${exams.length === 1 ? '' : 's'}`;
    if (!chipsEl) return;

    if (exams.length === 0) {
      chipsEl.innerHTML = '<span class="muted small">No exams added yet. Type one below or click "Reset to Degree Defaults".</span>';
      return;
    }

    chipsEl.innerHTML = exams.map((ex, idx) => {
      const display = ex.grade ? `${ex.name} (${ex.grade})` : ex.name;
      return `
        <span class="mandatory-chip" data-exam-idx="${idx}">
          <span class="mandatory-chip-text" data-edit-exam="${idx}" title="Click to rename this exam">${escapeHtml(display)}</span>
          <button type="button" class="chip-delete-btn" data-del-exam="${idx}" title="Delete this exam">×</button>
        </span>
      `;
    }).join('');

    chipsEl.querySelectorAll('[data-del-exam]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.delExam);
        const list = SkillExtractor.parseExamList(state.examText || '');
        list.splice(idx, 1);
        state.examText = list.map(e => e.grade ? `${e.name} - ${e.grade}` : e.name).join('\n');
        state.examsCustomized = true;
        const examInput = document.getElementById('examInput');
        if (examInput) examInput.value = state.examText;
        renderActiveExamChips();
        runSkillExtraction();
      });
    });

    chipsEl.querySelectorAll('[data-edit-exam]').forEach(span => {
      span.addEventListener('click', () => {
        const idx = Number(span.dataset.editExam);
        const list = SkillExtractor.parseExamList(state.examText || '');
        const current = list[idx];
        if (!current) return;
        const currentStr = current.grade ? `${current.name} - ${current.grade}` : current.name;
        const updated = prompt('Edit exam name (you can also include grade, e.g., "Algorithms - 30/30"):', currentStr);
        if (updated === null) return;
        const trimmed = updated.trim();
        if (!trimmed) {
          list.splice(idx, 1);
        } else {
          const reparsed = SkillExtractor.parseExamList(trimmed)[0];
          if (reparsed) list[idx] = reparsed;
        }
        state.examText = list.map(e => e.grade ? `${e.name} - ${e.grade}` : e.name).join('\n');
        state.examsCustomized = true;
        const examInput = document.getElementById('examInput');
        if (examInput) examInput.value = state.examText;
        renderActiveExamChips();
        runSkillExtraction();
      });
    });
  }

  function addQuickExam() {
    const input = document.getElementById('quickAddExamInput');
    const val = (input.value || '').trim();
    if (!val) return;
    const current = (state.examText || '').trim();
    state.examText = current ? `${current}\n${val}` : val;
    state.examsCustomized = true;
    const examInput = document.getElementById('examInput');
    if (examInput) examInput.value = state.examText;
    input.value = '';
    renderActiveExamChips();
    runSkillExtraction();
  }

  function applyMandatoryExamsToState(forceSave) {
    const exams = DegreeCatalog.resolveMandatoryExams(
      state.facultyId,
      state.academic.bachelor,
      state.academic.master
    );
    state.examText = exams.join('\n');
    const examInput = document.getElementById('examInput');
    if (examInput) examInput.value = state.examText;
    renderActiveExamChips();
    runSkillExtraction();
    if (forceSave) saveState();
  }

  // =========================================================================
  // Step 0: Auto-Detected Academic Field Dropdown & Dynamic Guidance
  // =========================================================================
  function populateFacultySelect() {
    const select = document.getElementById('facultySelect');
    if (!select) return;
    select.innerHTML = Object.values(FACULTIES)
      .map(f => `<option value="${f.id}">${f.icon} ${escapeHtml(f.name)}</option>`)
      .join('');
    select.value = state.facultyId;
  }

  function applyFacultyChange(fid, resetDegreeSuggestions) {
    const fac = FACULTIES[fid];
    if (!fac) return;
    state.facultyId = fid;
    state.template = fac.defaultTemplate;
    state.accentColor = fac.defaultColor;
    const facSelect = document.getElementById('facultySelect');
    if (facSelect) facSelect.value = fid;
    document.getElementById('templateSelect').value = state.template;
    syncAccentUI();
    updateFacultyGuidanceUI();
    updateDegreeSuggestionsUI();
    if (resetDegreeSuggestions) {
      const progs = DegreeCatalog.getProgramsForFaculty(fid);
      if (progs.bachelors && progs.bachelors.length > 0 && !state.examsCustomized) {
        state.academic.bachelor = progs.bachelors[0].label;
        document.getElementById('setupBachelor').value = state.academic.bachelor;
        syncAcademicToEducation();
        applyMandatoryExamsToState(false);
        renderEducationList();
      }
    }
    renderExperienceList();
    renderCV();
    saveState();
  }

  function updateFacultyGuidanceUI() {
    const fac = getFaculty();
    document.getElementById('facultyTipBanner').innerHTML =
      `<strong>${fac.icon} ${escapeHtml(fac.name)} Tip:</strong> ${escapeHtml(fac.sectionTip)}`;

    document.getElementById('experiencePaneTitle').textContent = fac.experienceLabel;

    // Role suggestion chips
    const roleBox = document.getElementById('roleSuggestions');
    roleBox.innerHTML = fac.suggestedRoles.map(role =>
      `<button type="button" class="chip" data-role="${escapeHtml(role)}">+ ${escapeHtml(role)}</button>`
    ).join('');

    roleBox.querySelectorAll('.chip').forEach(chip => {
      chip.addEventListener('click', () => {
        state.profile.targetRole = chip.dataset.role;
        document.getElementById('targetRole').value = state.profile.targetRole;
        renderCV();
        saveState();
      });
    });
  }

  // =========================================================================
  // Step 1: Guided Summary Generator
  // =========================================================================
  function generateSummaryDraft() {
    const fac = getFaculty();
    const degreeStatus = state.profile.degreeStatus || "Master's student";
    const firstEdu = state.education.find(e => e.degree && e.degree.trim());
    const degreeName = firstEdu ? firstEdu.degree.trim() : fac.name;
    const selectedSkills = state.skills.filter(s => s.selected).map(s => s.name);
    const topSkills = selectedSkills.length > 0
      ? selectedSkills.slice(0, 4).join(', ')
      : 'analytical thinking and domain fundamentals';
    const targetRole = state.profile.targetRole.trim() || fac.suggestedRoles[0];

    const draft = fac.summaryTemplate
      .replace('{degreeStatus}', degreeStatus)
      .replace('{degreeName}', degreeName)
      .replace('{topSkills}', topSkills)
      .replace('{targetRole}', targetRole);

    state.profile.summary = draft;
    document.getElementById('summary').value = draft;
    renderCV();
    saveState();
  }

  async function improveSummaryDraft() {
    const summaryEl = document.getElementById('summary');
    const btn = document.getElementById('btnImproveEnglish');
    const undoBtn = document.getElementById('btnUndoImprove');
    const statusEl = document.getElementById('improveStatus');

    const original = summaryEl.value.trim();
    if (!original) {
      statusEl.className = 'improve-status warning';
      statusEl.textContent = 'Write a short draft first, then click "Improve English".';
      summaryEl.focus();
      return;
    }

    btn.disabled = true;
    btn.textContent = '🪄 Improving...';
    statusEl.className = 'improve-status';
    statusEl.textContent = 'Checking grammar and polishing CV tone...';

    try {
      const result = await EnglishImprover.improveSummaryEnglish(original);
      if (result.changed) {
        lastSummaryBeforeImprove = original;
        state.profile.summary = result.improved;
        summaryEl.value = result.improved;
        undoBtn.classList.remove('hidden');
        renderCV();
        saveState();
      }
      statusEl.className = 'improve-status success';
      statusEl.textContent = result.summaryNote;
    } catch (err) {
      statusEl.className = 'improve-status warning';
      statusEl.textContent = 'Could not improve text right now. Please try again.';
    } finally {
      btn.disabled = false;
      btn.textContent = '🪄 Improve English';
    }
  }

  function undoSummaryImprove() {
    if (lastSummaryBeforeImprove === null) return;
    const summaryEl = document.getElementById('summary');
    state.profile.summary = lastSummaryBeforeImprove;
    summaryEl.value = lastSummaryBeforeImprove;
    lastSummaryBeforeImprove = null;
    document.getElementById('btnUndoImprove').classList.add('hidden');
    const statusEl = document.getElementById('improveStatus');
    statusEl.className = 'improve-status';
    statusEl.textContent = 'Restored your original draft.';
    renderCV();
    saveState();
  }

  // =========================================================================
  // Step 2: Education & Exam-to-Skill Extractor
  // =========================================================================
  function renderEducationList() {
    const container = document.getElementById('educationList');
    if (state.education.length === 0) {
      container.innerHTML = '<p class="muted">No degrees added yet. Click "+ Add Degree" above.</p>';
      return;
    }

    container.innerHTML = state.education.map((edu, idx) => `
      <div class="item-card" data-edu-id="${edu.id}">
        <div class="item-card-header">
          <span class="item-card-title">Degree #${idx + 1}</span>
          <button type="button" class="btn-danger-ghost" data-remove-edu="${edu.id}">✕ Remove</button>
        </div>
        <div class="form-grid" style="margin-bottom:0">
          <div class="field">
            <label>Degree Name</label>
            <input type="text" data-edu-field="degree" value="${escapeHtml(edu.degree)}" placeholder="e.g., M.Sc. in Data Science" />
          </div>
          <div class="field">
            <label>University / Institution</label>
            <input type="text" data-edu-field="institution" value="${escapeHtml(edu.institution)}" placeholder="e.g., Politecnico di Milano" />
          </div>
          <div class="field">
            <label>Dates</label>
            <input type="text" data-edu-field="dates" value="${escapeHtml(edu.dates)}" placeholder="e.g., 2022 – Present" />
          </div>
          <div class="field">
            <label>GPA / Final Grade (optional)</label>
            <input type="text" data-edu-field="grade" value="${escapeHtml(edu.grade)}" placeholder="e.g., 110/110 cum laude or 29.2/30" />
          </div>
          <div class="field full">
            <label>Thesis / Specialization (optional)</label>
            <input type="text" data-edu-field="thesis" value="${escapeHtml(edu.thesis)}" placeholder="e.g., Thesis on Distributed Consensus Algorithms" />
          </div>
        </div>
      </div>
    `).join('');

    container.querySelectorAll('.item-card').forEach(card => {
      const id = card.dataset.eduId;
      const item = state.education.find(e => e.id === id);
      card.querySelectorAll('[data-edu-field]').forEach(input => {
        input.addEventListener('input', () => {
          item[input.dataset.eduField] = input.value;
          renderCV();
          saveState();
        });
      });
      card.querySelector('[data-remove-edu]').addEventListener('click', () => {
        state.education = state.education.filter(e => e.id !== id);
        renderEducationList();
        renderCV();
        saveState();
      });
    });
  }

  function showPdfStatus(kind, message, rawLines) {
    const statusEl = document.getElementById('pdfStatus');
    const rawArea = document.getElementById('pdfRawArea');
    const rawText = document.getElementById('pdfRawText');

    statusEl.className = `pdf-status ${kind}`;
    statusEl.classList.remove('hidden');

    if (rawLines && rawLines.length > 0) {
      rawText.value = rawLines.join('\n');
      statusEl.innerHTML = `
        <span>${escapeHtml(message)}</span>
        <button type="button" class="btn-link" id="btnToggleRawPdf">View raw PDF text</button>
      `;
      document.getElementById('btnToggleRawPdf').addEventListener('click', () => {
        rawArea.classList.toggle('hidden');
      });
    } else {
      statusEl.textContent = message;
      rawArea.classList.add('hidden');
    }
  }

  async function handlePdfTranscriptFile(file) {
    showPdfStatus('info', `Reading "${file.name}"...`);

    try {
      const result = await PdfTranscriptParser.importPdfTranscript(file);
      const { exams, rawLines, numPages } = result;

      if (exams.length === 0) {
        showPdfStatus(
          'warning',
          `Read ${numPages} page(s), but no standard exam rows were auto-detected. Click "View raw PDF text" to copy exams manually.`,
          rawLines
        );
        return;
      }

      const formattedLines = exams.map(ex => ex.grade ? `${ex.name} - ${ex.grade}` : ex.name);
      const existing = document.getElementById('examInput').value.trim();

      // Merge cleanly with any existing exams without duplicates
      const combinedText = existing ? `${existing}\n${formattedLines.join('\n')}` : formattedLines.join('\n');
      const deduped = SkillExtractor.parseExamList(combinedText)
        .map(ex => ex.grade ? `${ex.name} - ${ex.grade}` : ex.name);

      state.examText = deduped.join('\n');
      state.examsCustomized = true;
      document.getElementById('examInput').value = state.examText;
      runSkillExtraction();

      showPdfStatus(
        'success',
        `Imported ${exams.length} exam(s) from "${file.name}" (${numPages} page${numPages > 1 ? 's' : ''}) and extracted skills!`,
        rawLines
      );
    } catch (err) {
      showPdfStatus('error', err.message || 'Failed to parse PDF transcript.');
    }
  }

  function runSkillExtraction() {
    const text = document.getElementById('examInput').value;
    state.examText = text;
    const exams = SkillExtractor.parseExamList(text);
    state.parsedExams = exams;

    const { skills: extracted } = SkillExtractor.extractSkillsFromExams(exams);

    // Keep custom skills and preserve selection state for previously extracted skills
    const prevSelected = new Map();
    state.skills.forEach(s => prevSelected.set(SkillExtractor.normalize(s.name), s.selected));
    const customSkills = state.skills.filter(s => s.custom);

    const merged = extracted.map(s => {
      const key = SkillExtractor.normalize(s.name);
      return {
        name: s.name,
        category: s.category,
        sources: s.sources,
        selected: prevSelected.has(key) ? prevSelected.get(key) : true,
        custom: false
      };
    });

    // Append custom skills if not already in extracted
    const existingKeys = new Set(merged.map(s => SkillExtractor.normalize(s.name)));
    for (const cs of customSkills) {
      if (!existingKeys.has(SkillExtractor.normalize(cs.name))) {
        merged.push(cs);
      }
    }

    state.skills = merged;
    renderActiveExamChips();
    renderExtractedSkills();
    renderCV();
    saveState();
  }

  function addCustomSkill() {
    const input = document.getElementById('customSkillInput');
    const cat = document.getElementById('customSkillCategory').value;
    const name = input.value.trim();
    if (!name) return;

    const norm = SkillExtractor.normalize(name);
    const existing = state.skills.find(s => SkillExtractor.normalize(s.name) === norm);
    if (existing) {
      existing.selected = true;
    } else {
      state.skills.push({
        name,
        category: cat,
        sources: ['Custom'],
        selected: true,
        custom: true
      });
    }
    input.value = '';
    renderExtractedSkills();
    renderCV();
    saveState();
  }

  function renderExtractedSkills() {
    const area = document.getElementById('extractedSkillsArea');
    const groupsEl = document.getElementById('extractedSkillGroups');
    const countEl = document.getElementById('extractedCount');

    if (state.skills.length === 0) {
      area.classList.add('hidden');
      return;
    }

    area.classList.remove('hidden');
    const selectedCount = state.skills.filter(s => s.selected).length;
    countEl.textContent = `${selectedCount} / ${state.skills.length} selected`;

    const categories = [
      { key: 'technical', label: 'Core & Technical Skills' },
      { key: 'tools', label: 'Tools, Software & Methods' },
      { key: 'soft', label: 'Soft & Transferable Skills' }
    ];

    groupsEl.innerHTML = categories.map(cat => {
      const list = state.skills.filter(s => s.category === cat.key);
      if (list.length === 0) return '';
      return `
        <div class="skill-group">
          <div class="skill-group-title">${cat.label}</div>
          <div class="chip-row">
            ${list.map(s => {
              const idx = state.skills.indexOf(s);
              const tip = s.sources && s.sources.length ? `From: ${s.sources.join(', ')}` : 'Custom skill';
              return `
                <span class="skill-pill-wrap ${s.selected ? 'selected' : ''}">
                  <button type="button" class="skill-pill ${s.selected ? 'selected' : ''}" data-skill-idx="${idx}" title="${escapeHtml(tip)}">
                    ${s.selected ? '✓' : '+'} ${escapeHtml(s.name)}
                  </button>
                  <button type="button" class="chip-delete-btn" data-del-skill="${idx}" title="Remove this skill">×</button>
                </span>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }).join('');

    groupsEl.querySelectorAll('.skill-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        const idx = Number(pill.dataset.skillIdx);
        state.skills[idx].selected = !state.skills[idx].selected;
        renderExtractedSkills();
        renderCV();
        saveState();
      });
    });

    groupsEl.querySelectorAll('[data-del-skill]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.delSkill);
        state.skills.splice(idx, 1);
        renderExtractedSkills();
        renderCV();
        saveState();
      });
    });
  }

  // =========================================================================
  // Step 3: Experience & Projects (with Faculty Writing Assistant)
  // =========================================================================
  function renderExperienceList() {
    const container = document.getElementById('experienceList');
    const fac = getFaculty();

    if (state.experiences.length === 0) {
      container.innerHTML = '<p class="muted">No experiences added yet. Click "+ Add Experience / Project" above.</p>';
      return;
    }

    container.innerHTML = state.experiences.map((exp, idx) => `
      <div class="item-card" data-exp-id="${exp.id}">
        <div class="item-card-header">
          <span class="item-card-title">Entry #${idx + 1}</span>
          <button type="button" class="btn-danger-ghost" data-remove-exp="${exp.id}">✕ Remove</button>
        </div>
        <div class="form-grid" style="margin-bottom:8px">
          <div class="field">
            <label>Role / Project Title</label>
            <input type="text" data-exp-field="title" value="${escapeHtml(exp.title)}" placeholder="e.g., Software Engineering Intern or Thesis Project" />
          </div>
          <div class="field">
            <label>Organization / University Course</label>
            <input type="text" data-exp-field="organization" value="${escapeHtml(exp.organization)}" placeholder="e.g., Acme Corp or University Lab" />
          </div>
          <div class="field full">
            <label>Dates &amp; Location</label>
            <input type="text" data-exp-field="dates" value="${escapeHtml(exp.dates)}" placeholder="e.g., Mar 2024 – Aug 2024 | Milan, Italy" />
          </div>
          <div class="field full">
            <label>Key Contributions (one bullet point per line)</label>
            <textarea rows="4" data-exp-field="description" placeholder="Write 2–4 bullet points, or click a template below to get started...">${escapeHtml(exp.description)}</textarea>
          </div>
        </div>

        <div class="writer-assistant">
          <div class="writer-assistant-label">💡 Writing Assistant for ${escapeHtml(fac.name)}</div>
          <div class="chip-row" style="margin-bottom:6px">
            ${fac.actionVerbs.map(v => `<button type="button" class="chip" data-insert-verb="${escapeHtml(v)}">${escapeHtml(v)}</button>`).join('')}
          </div>
          ${fac.bulletTemplates.map(tpl => `<button type="button" class="template-btn" data-insert-tpl="${escapeHtml(tpl)}">+ ${escapeHtml(tpl)}</button>`).join('')}
        </div>
      </div>
    `).join('');

    container.querySelectorAll('.item-card').forEach(card => {
      const id = card.dataset.expId;
      const item = state.experiences.find(e => e.id === id);
      const textarea = card.querySelector('textarea[data-exp-field="description"]');

      card.querySelectorAll('[data-exp-field]').forEach(input => {
        input.addEventListener('input', () => {
          item[input.dataset.expField] = input.value;
          renderCV();
          saveState();
        });
      });

      card.querySelector('[data-remove-exp]').addEventListener('click', () => {
        state.experiences = state.experiences.filter(e => e.id !== id);
        renderExperienceList();
        renderCV();
        saveState();
      });

      card.querySelectorAll('[data-insert-verb]').forEach(btn => {
        btn.addEventListener('click', () => {
          const verb = btn.dataset.insertVerb;
          const prefix = textarea.value.trim() ? textarea.value.trimEnd() + '\n' : '';
          textarea.value = prefix + verb + ' ';
          item.description = textarea.value;
          textarea.focus();
          renderCV();
          saveState();
        });
      });

      card.querySelectorAll('[data-insert-tpl]').forEach(btn => {
        btn.addEventListener('click', () => {
          const tpl = btn.dataset.insertTpl;
          const prefix = textarea.value.trim() ? textarea.value.trimEnd() + '\n' : '';
          textarea.value = prefix + tpl;
          item.description = textarea.value;
          textarea.focus();
          renderCV();
          saveState();
        });
      });
    });
  }

  // =========================================================================
  // Step 4: Languages & Certifications
  // =========================================================================
  function renderLanguageList() {
    const container = document.getElementById('languageList');
    const levels = [
      'Native',
      'C2 – Proficient',
      'C1 – Advanced',
      'B2 – Upper Intermediate',
      'B1 – Intermediate',
      'A2 – Elementary',
      'A1 – Beginner'
    ];

    container.innerHTML = state.languages.map(lang => `
      <div class="item-card" data-lang-id="${lang.id}" style="padding:10px">
        <div class="form-grid" style="margin-bottom:0; grid-template-columns: 1fr 1fr auto; align-items:end">
          <div class="field">
            <label>Language</label>
            <input type="text" data-lang-field="name" value="${escapeHtml(lang.name)}" placeholder="e.g., English" />
          </div>
          <div class="field">
            <label>Level (CEFR)</label>
            <select data-lang-field="level">
              ${levels.map(lv => `<option value="${lv}" ${lang.level === lv ? 'selected' : ''}>${lv}</option>`).join('')}
            </select>
          </div>
          <button type="button" class="btn-danger-ghost" data-remove-lang="${lang.id}">✕</button>
        </div>
      </div>
    `).join('');

    container.querySelectorAll('.item-card').forEach(card => {
      const id = card.dataset.langId;
      const item = state.languages.find(l => l.id === id);
      card.querySelectorAll('[data-lang-field]').forEach(el => {
        el.addEventListener('input', () => {
          item[el.dataset.langField] = el.value;
          renderCV();
          saveState();
        });
        el.addEventListener('change', () => {
          item[el.dataset.langField] = el.value;
          renderCV();
          saveState();
        });
      });
      card.querySelector('[data-remove-lang]').addEventListener('click', () => {
        state.languages = state.languages.filter(l => l.id !== id);
        renderLanguageList();
        renderCV();
        saveState();
      });
    });
  }

  function renderCertList() {
    const container = document.getElementById('certList');
    if (state.certifications.length === 0) {
      container.innerHTML = '<p class="muted">No certifications or awards added yet.</p>';
      return;
    }

    container.innerHTML = state.certifications.map(cert => `
      <div class="item-card" data-cert-id="${cert.id}" style="padding:10px">
        <div class="form-grid" style="margin-bottom:0; grid-template-columns: 1.4fr 1fr 0.6fr auto; align-items:end">
          <div class="field">
            <label>Title</label>
            <input type="text" data-cert-field="title" value="${escapeHtml(cert.title)}" placeholder="e.g., AWS Cloud Practitioner" />
          </div>
          <div class="field">
            <label>Issuer</label>
            <input type="text" data-cert-field="issuer" value="${escapeHtml(cert.issuer)}" placeholder="e.g., Amazon / Coursera" />
          </div>
          <div class="field">
            <label>Year</label>
            <input type="text" data-cert-field="year" value="${escapeHtml(cert.year)}" placeholder="2025" />
          </div>
          <button type="button" class="btn-danger-ghost" data-remove-cert="${cert.id}">✕</button>
        </div>
      </div>
    `).join('');

    container.querySelectorAll('.item-card').forEach(card => {
      const id = card.dataset.certId;
      const item = state.certifications.find(c => c.id === id);
      card.querySelectorAll('[data-cert-field]').forEach(el => {
        el.addEventListener('input', () => {
          item[el.dataset.certField] = el.value;
          renderCV();
          saveState();
        });
      });
      card.querySelector('[data-remove-cert]').addEventListener('click', () => {
        state.certifications = state.certifications.filter(c => c.id !== id);
        renderCertList();
        renderCV();
        saveState();
      });
    });
  }

  function renderAllDynamicLists() {
    renderEducationList();
    renderExperienceList();
    renderLanguageList();
    renderCertList();
  }

  // =========================================================================
  // Live A4 CV Renderer
  // =========================================================================
  function renderCV() {
    const doc = document.getElementById('cvDocument');
    doc.className = `cv-page template-${state.template || 'modern'}`;
    const fac = getFaculty();
    const p = state.profile;

    const contacts = [p.email, p.phone, p.location, p.linkedin, p.portfolio]
      .map(v => (v || '').trim())
      .filter(Boolean);

    // Header
    let html = `
      <header class="cv-header">
        <h1 class="cv-name">${escapeHtml(p.fullName.trim() || 'Your Name')}</h1>
        ${p.targetRole.trim() ? `<div class="cv-role">${escapeHtml(p.targetRole.trim())}</div>` : ''}
        ${contacts.length ? `<div class="cv-contacts">${contacts.map(c => `<span>${escapeHtml(c)}</span>`).join('<span>•</span>')}</div>` : ''}
      </header>
    `;

    // Profile Summary
    if (p.summary && p.summary.trim()) {
      html += `
        <section class="cv-section">
          <h2 class="cv-section-title">Profile</h2>
          <p class="cv-summary">${escapeHtml(p.summary.trim())}</p>
        </section>
      `;
    }

    // Education
    const validEdu = state.education.filter(e => e.degree.trim() || e.institution.trim());
    if (validEdu.length > 0) {
      const courseworkNames = state.showCoursework && state.parsedExams.length > 0
        ? state.parsedExams.slice(0, 8).map(ex => ex.name)
        : [];

      html += `
        <section class="cv-section">
          <h2 class="cv-section-title">Education</h2>
          ${validEdu.map((edu, idx) => `
            <div class="cv-entry">
              <div class="cv-entry-head">
                <span class="cv-entry-title">${escapeHtml(edu.degree.trim() || 'Degree')}</span>
                <span class="cv-entry-date">${escapeHtml(edu.dates.trim())}</span>
              </div>
              <div class="cv-entry-sub">
                ${escapeHtml(edu.institution.trim())}${edu.grade.trim() ? ` — Grade: ${escapeHtml(edu.grade.trim())}` : ''}
              </div>
              ${edu.thesis.trim() ? `<div class="cv-coursework"><strong>Thesis / Focus:</strong> ${escapeHtml(edu.thesis.trim())}</div>` : ''}
              ${idx === 0 && courseworkNames.length > 0 ? `<div class="cv-coursework"><strong>Relevant Coursework:</strong> ${escapeHtml(courseworkNames.join(', '))}</div>` : ''}
            </div>
          `).join('')}
        </section>
      `;
    }

    // Skills
    const selectedSkills = state.skills.filter(s => s.selected);
    if (selectedSkills.length > 0) {
      const tech = selectedSkills.filter(s => s.category === 'technical').map(s => s.name);
      const tools = selectedSkills.filter(s => s.category === 'tools').map(s => s.name);
      const soft = selectedSkills.filter(s => s.category === 'soft').map(s => s.name);

      if (state.template === 'tech') {
        html += `
          <section class="cv-section">
            <h2 class="cv-section-title">Skills</h2>
            ${tech.length ? `<div class="cv-skill-row"><strong>Core &amp; Technical:</strong><div class="cv-skill-tags">${tech.map(s => `<span class="cv-tag">${escapeHtml(s)}</span>`).join('')}</div></div>` : ''}
            ${tools.length ? `<div class="cv-skill-row"><strong>Tools &amp; Methods:</strong><div class="cv-skill-tags">${tools.map(s => `<span class="cv-tag">${escapeHtml(s)}</span>`).join('')}</div></div>` : ''}
            ${soft.length ? `<div class="cv-skill-row"><strong>Transferable Skills:</strong> ${escapeHtml(soft.join(' • '))}</div>` : ''}
          </section>
        `;
      } else {
        html += `
          <section class="cv-section">
            <h2 class="cv-section-title">Skills</h2>
            ${tech.length ? `<div class="cv-skill-row"><strong>Technical &amp; Core:</strong> ${escapeHtml(tech.join(', '))}</div>` : ''}
            ${tools.length ? `<div class="cv-skill-row"><strong>Tools &amp; Methodologies:</strong> ${escapeHtml(tools.join(', '))}</div>` : ''}
            ${soft.length ? `<div class="cv-skill-row"><strong>Soft Skills:</strong> ${escapeHtml(soft.join(', '))}</div>` : ''}
          </section>
        `;
      }
    }

    // Experience & Projects
    const validExp = state.experiences.filter(e => e.title.trim() || e.organization.trim() || e.description.trim());
    if (validExp.length > 0) {
      html += `
        <section class="cv-section">
          <h2 class="cv-section-title">${escapeHtml(fac.experienceLabel)}</h2>
          ${validExp.map(exp => {
            const bullets = (exp.description || '')
              .split(/\r?\n/)
              .map(line => line.replace(/^[-•*]\s*/, '').trim())
              .filter(Boolean);
            return `
              <div class="cv-entry">
                <div class="cv-entry-head">
                  <span class="cv-entry-title">${escapeHtml(exp.title.trim() || 'Role / Project')}</span>
                  <span class="cv-entry-date">${escapeHtml(exp.dates.trim())}</span>
                </div>
                ${exp.organization.trim() ? `<div class="cv-entry-sub">${escapeHtml(exp.organization.trim())}</div>` : ''}
                ${bullets.length ? `<ul class="cv-bullets">${bullets.map(b => `<li>${escapeHtml(b)}</li>`).join('')}</ul>` : ''}
              </div>
            `;
          }).join('')}
        </section>
      `;
    }

    // Languages
    const validLang = state.languages.filter(l => l.name.trim());
    if (validLang.length > 0) {
      html += `
        <section class="cv-section">
          <h2 class="cv-section-title">Languages</h2>
          <div class="cv-inline-list">
            ${validLang.map(l => `<span><strong>${escapeHtml(l.name.trim())}:</strong> ${escapeHtml(l.level)}</span>`).join('')}
          </div>
        </section>
      `;
    }

    // Certifications & Awards
    const validCerts = state.certifications.filter(c => c.title.trim());
    if (validCerts.length > 0) {
      html += `
        <section class="cv-section">
          <h2 class="cv-section-title">Certifications &amp; Awards</h2>
          <ul class="cv-bullets">
            ${validCerts.map(c => `<li><strong>${escapeHtml(c.title.trim())}</strong>${c.issuer.trim() ? ` — ${escapeHtml(c.issuer.trim())}` : ''}${c.year.trim() ? ` (${escapeHtml(c.year.trim())})` : ''}</li>`).join('')}
          </ul>
        </section>
      `;
    }

    doc.innerHTML = html;
  }

  // =========================================================================
  // JSON Save / Load
  // =========================================================================
  function exportJsonDraft() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeName = (state.profile.fullName || 'my-cv').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    a.href = url;
    a.download = `${safeName}-draft.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importJsonDraft(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result);
        state = Object.assign(createDefaultState(), parsed);
        saveState();
        syncFormFromState();
        updateDegreeSuggestionsUI();
        updateStepUI();
        applyMandatoryExamsToState(false);
        renderAllDynamicLists();
        renderExtractedSkills();
        renderCV();
      } catch (err) {
        alert('Could not read that JSON file. Please select a valid UniCV draft.');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  }

  // Start app
  document.addEventListener('DOMContentLoaded', init);
})();
