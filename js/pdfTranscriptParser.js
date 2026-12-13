// PDF Transcript Reader & Smart Exam Row Extractor (EN + IT University Transcripts)
window.CVBuilder = window.CVBuilder || {};

(function () {
  const PDFJS_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  const PDFJS_WORKER_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

  let pdfjsLoadingPromise = null;

  function loadPdfJs() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (pdfjsLoadingPromise) return pdfjsLoadingPromise;

    pdfjsLoadingPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = PDFJS_CDN;
      script.async = true;
      script.onload = () => {
        if (window.pdfjsLib) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_CDN;
          resolve(window.pdfjsLib);
        } else {
          reject(new Error('PDF.js loaded but pdfjsLib global was not found.'));
        }
      };
      script.onerror = () => reject(new Error('Could not load PDF.js from CDN (offline?).'));
      document.head.appendChild(script);
    });

    return pdfjsLoadingPromise;
  }

  // Group PDF.js text items by visual Y coordinate so table rows stay intact
  function reconstructLinesFromTextContent(textContent) {
    const items = textContent.items
      .filter(it => it.str && it.str.trim().length > 0)
      .map(it => ({
        str: it.str.trim(),
        x: it.transform[4],
        y: it.transform[5],
        width: it.width || 0
      }));

    if (items.length === 0) return [];

    // Sort top-to-bottom (higher Y first in PDF coordinates), then left-to-right
    items.sort((a, b) => {
      if (Math.abs(b.y - a.y) > 3.5) return b.y - a.y;
      return a.x - b.x;
    });

    const rows = [];
    let currentRow = [items[0]];
    let currentY = items[0].y;

    for (let i = 1; i < items.length; i++) {
      const it = items[i];
      if (Math.abs(it.y - currentY) <= 3.5) {
        currentRow.push(it);
      } else {
        rows.push(currentRow);
        currentRow = [it];
        currentY = it.y;
      }
    }
    rows.push(currentRow);

    return rows.map(row => {
      row.sort((a, b) => a.x - b.x);
      // Join items with double space when there is a noticeable horizontal gap (table columns)
      let line = row[0].str;
      for (let i = 1; i < row.length; i++) {
        const prev = row[i - 1];
        const gap = row[i].x - (prev.x + prev.width);
        line += gap > 8 ? '  ' + row[i].str : ' ' + row[i].str;
      }
      return line.trim();
    }).filter(Boolean);
  }

  // Extract raw visual lines from a PDF File (PDF.js primary, local server fallback)
  async function extractTextLinesFromPdf(file) {
    const arrayBuffer = await file.arrayBuffer();

    try {
      const pdfjsLib = await loadPdfJs();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const allLines = [];

      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const content = await page.getTextContent();
        const pageLines = reconstructLinesFromTextContent(content);
        allLines.push(...pageLines);
      }

      return {
        lines: allLines,
        numPages: pdf.numPages,
        engine: 'pdf.js'
      };
    } catch (clientErr) {
      // Fallback to local Python server endpoint if available
      try {
        const resp = await fetch('/api/parse-pdf', {
          method: 'POST',
          headers: { 'Content-Type': 'application/pdf' },
          body: arrayBuffer
        });
        if (!resp.ok) throw new Error('Server PDF parser returned ' + resp.status);
        const data = await resp.json();
        if (!data.lines || data.lines.length === 0) {
          throw new Error(data.error || 'No text found in PDF.');
        }
        return {
          lines: data.lines,
          numPages: data.numPages || 1,
          engine: 'local-python'
        };
      } catch (serverErr) {
        throw new Error(
          'Could not read the PDF. If you are offline, run via "python run.py". ' +
          'Note: scanned image-only PDFs require OCR before import.'
        );
      }
    }
  }

  // =========================================================================
  // Transcript Line Filtering & Exam Row Cleaning
  // =========================================================================

  // Noise lines commonly found in Italian & English university transcripts
  const NOISE_PATTERNS = [
    /\b(codice fiscale|matricola|nato\/?a?\s+a|data di nascita|residente|cittadinanza)\b/i,
    /\b(certificato|autocertificazione|dichiarazione sostitutiva|ai sensi del d\.?p\.?r)\b/i,
    /\b(universit[aà]\s+degli\s+studi|politecnico\s+di|dipartimento\s+di|facolt[aà]\s+di|scuola\s+di)\b/i,
    /\b(corso di laurea|classe\s+l-?\d+|lm-?\d+|ordinamento|anno accademico|stato carriera|immatricolazione)\b/i,
    /\b(media\s+(aritmetica|ponderata)|totale\s+(cfu|crediti)|crediti\s+(acquisiti|totali|conseguiti))\b/i,
    /\b(pagina\s+\d+|page\s+\d+|data\s+di\s+stampa|firma\s+del|il\s+dichiarante|timbro)\b/i,
    /\b(official\s+transcript|academic\s+record|student\s+id|date\s+of\s+birth|cumulative\s+gpa|term\s+gpa|credits\s+earned|total\s+credits|registrar|degree\s+awarded|major:|minor:)\b/i,
    /^\s*(codice|code|cod\.?|insegnamento|attivit[aà]\s+didattic[ae]|denominazione|course(\s+title|\s+name)?|ssd|settore|cfu|ects|credits?|voto|esito|grade|data|date|anno|year)\b.*$/i,
    /^\s*(fall|spring|summer|winter|semester|semestre|anno\s+\d+|first\s+year|second\s+year|third\s+year)\b[\s\d-]*$/i,
    /^\s*[-_=•*.\s\d/]+$/
  ];

  // Italian SSD codes like ING-INF/05, MAT/05, SECS-P/01, IUS/01, MED/09, M-PSI/01, BIO/10, CHIM/03, FIS/01, ICAR/14, L-LIN/12
  const SSD_REGEX = /\b(?:ING-(?:INF|IND)|SECS-[PS]|M-(?:PSI|PED|FIL|STO|EDF|GGR)|L-(?:LIN|FIL-LET|ART|ANT|OR)|ICAR|MAT|FIS|CHIM|BIO|GEO|MED|VET|AGR|IUS|SPS|INF)\/\d{2}\b/gi;

  // Date patterns like 15/06/2023, 2023-06-15, 15-06-2023
  const DATE_REGEX = /\b(?:\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\d{4}[/-]\d{1,2}[/-]\d{1,2})\b/g;

  // Course code at start of line, e.g., "012345 ", "CS101 ", "CS-204 ", "MAT_102 ", "A00123 "
  const LEADING_CODE_REGEX = /^(?:[A-Z]{0,5}[-_\s]?\d{2,7}[A-Z0-9-]*)\s+/;

  // Italian grade (18-30, 30/30, 30L, 30 e lode, IDONEO, APPROVATO) or English letter grade (A+, A, A-, B+, B, B-, C+, C, PASS, P)
  const GRADE_REGEX = /\b(?:(?:1[89]|2[0-9]|30)(?:\s*\/\s*30)?(?:\s*(?:L|e\s+lode|cum\s+laude))?|30L|IDONEO|IDONEIT[AÀ]|APPROVATO|SUPERATO|PASS|DISTINCTION|MERIT)\b/i;
  const ENGLISH_GRADE_END_REGEX = /\s+(A\+|A-|A|B\+|B-|B|C\+|C-|C|D\+|D|P|PASS)(?:\s+\d+(?:\.\d+)?)?\s*$/;

  // Small lowercase words for Italian/English Title Case
  const MINOR_WORDS = new Set([
    'a', 'an', 'and', 'as', 'at', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'with',
    'di', 'del', 'della', 'dello', 'dei', 'degli', 'delle', 'da', 'dal', 'dalla', 'e', 'ed',
    'il', 'lo', 'la', 'i', 'gli', 'le', 'in', 'nel', 'nella', 'per', 'con', 'su', 'tra', 'fra', 'un', 'una'
  ]);

  const KEEP_UPPER = new Set([
    'I', 'II', 'III', 'IV', 'V', 'AI', 'ML', 'CAD', 'BIM', 'SQL', 'IT', 'EU', 'UE', 'HR', 'UX', 'UI', 'ICT', 'GIS', 'NLP', 'OS', 'C++', 'B1', 'B2', 'C1', 'C2'
  ]);

  function smartTitleCase(text) {
    // Only re-case if mostly uppercase
    const letters = text.replace(/[^a-zA-ZÀ-ÿ]/g, '');
    if (!letters) return text;
    const upperRatio = (letters.match(/[A-ZÀ-Ý]/g) || []).length / letters.length;
    if (upperRatio < 0.7) return text;

    return text.split(/\s+/).map((word, idx) => {
      const bare = word.replace(/[^a-zA-Z0-9+]/g, '').toUpperCase();
      if (KEEP_UPPER.has(bare)) return word.toUpperCase();
      const lower = word.toLowerCase();
      if (idx > 0 && MINOR_WORDS.has(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    }).join(' ');
  }

  function cleanExamCandidate(line) {
    let working = line.trim();

    // Detect signals that this line is a transcript exam row
    const hasSSD = SSD_REGEX.test(working);
    SSD_REGEX.lastIndex = 0;
    const hasDate = DATE_REGEX.test(working);
    DATE_REGEX.lastIndex = 0;
    const hasLeadingCode = LEADING_CODE_REGEX.test(working);
    const hasCfu = /\b\d{1,2}(?:[.,]\d)?\s*(?:cfu|ects|credits?)\b/i.test(working) || /\s{2,}\d{1,2}(?:[.,]0)?\s{2,}/.test(working);
    const gradeMatch = working.match(GRADE_REGEX);
    const engGradeMatch = working.match(ENGLISH_GRADE_END_REGEX);

    const score =
      (hasSSD ? 3 : 0) +
      (hasDate ? 2 : 0) +
      (hasLeadingCode ? 2 : 0) +
      (hasCfu ? 2 : 0) +
      (gradeMatch ? 2 : 0) +
      (engGradeMatch ? 2 : 0);

    // Require at least one strong transcript signal (score >= 2)
    if (score < 2) return null;

    // Extract grade for display if present
    let grade = '';
    if (gradeMatch) {
      grade = gradeMatch[0].trim();
    } else if (engGradeMatch) {
      grade = engGradeMatch[1].trim();
    }

    // Strip leading course code
    working = working.replace(LEADING_CODE_REGEX, '');
    // Strip dates
    working = working.replace(DATE_REGEX, ' ');
    // Strip Italian SSD codes
    working = working.replace(SSD_REGEX, ' ');
    // Strip CFU / ECTS mentions
    working = working.replace(/\b\d{1,2}(?:[.,]\d)?\s*(?:cfu|ects|credits?)\b/gi, ' ');
    // Strip Italian/English grade tokens and trailing numeric columns (credits, year, grade, points)
    working = working.replace(/\b(?:(?:1[89]|2[0-9]|30)\s*\/\s*30(?:\s*(?:L|e\s+lode))?|30L|30\s+e\s+lode|IDONEO|IDONEIT[AÀ]|APPROVATO|SUPERATO)\b/gi, ' ');
    working = working.replace(ENGLISH_GRADE_END_REGEX, ' ');
    // Strip trailing isolated numbers/decimals/status words separated by spaces (e.g. "  9  28  2023")
    working = working.replace(/(?:\s+(?:\d{1,4}(?:[.,]\d+)?|TAF\s*[A-F]|[A-F]\s*[-+]?|SUPERATO|FREQUENTATO|S|N))+\s*$/gi, '');
    // Strip trailing punctuation/dashes
    working = working.replace(/[-–|:,;•]+$/, '').replace(/\s+/g, ' ').trim();

    // Validate cleaned exam title
    if (working.length < 3 || working.length > 110) return null;
    if (!/[a-zA-ZÀ-ÿ]{3,}/.test(working)) return null;
    // Reject if still looks like noise
    if (NOISE_PATTERNS.some(rx => rx.test(working))) return null;

    const cleanName = smartTitleCase(working);
    return {
      name: cleanName,
      grade: grade,
      raw: line
    };
  }

  function parseTranscriptLines(lines) {
    const exams = [];
    const seen = new Set();

    for (const rawLine of lines) {
      const line = (rawLine || '').trim();
      if (!line || line.length < 4) continue;
      if (NOISE_PATTERNS.some(rx => rx.test(line))) continue;

      const parsed = cleanExamCandidate(line);
      if (!parsed) continue;

      const key = window.CVBuilder.SkillExtractor
        ? window.CVBuilder.SkillExtractor.normalize(parsed.name)
        : parsed.name.toLowerCase();

      if (key && !seen.has(key)) {
        seen.add(key);
        exams.push(parsed);
      }
    }

    return exams;
  }

  async function importPdfTranscript(file) {
    const extracted = await extractTextLinesFromPdf(file);
    const exams = parseTranscriptLines(extracted.lines);
    return {
      exams,
      rawLines: extracted.lines,
      numPages: extracted.numPages,
      engine: extracted.engine
    };
  }

  window.CVBuilder.PdfTranscriptParser = {
    importPdfTranscript,
    parseTranscriptLines,
    cleanExamCandidate
  };
})();
