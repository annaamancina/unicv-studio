// Professional CV English Improver (Grammar API + Built-in CV Tone Polisher)
window.CVBuilder = window.CVBuilder || {};

(function () {
  const LANGUAGETOOL_API = 'https://api.languagetool.org/v2/check';

  // Common typos & spelling fixes (especially frequent in student CVs)
  const SPELLING_FIXES = [
    [/\bbacheler(?:'?s)?\b/gi, "Bachelor's"],
    [/\bcurr+iculum\b/gi, 'curriculum'],
    [/\bexperienc(?:e|i)es\b/gi, 'experiences'],
    [/\bexperince\b/gi, 'experience'],
    [/\bmanagment\b/gi, 'management'],
    [/\bdevelopement\b/gi, 'development'],
    [/\bproffes+ional\b/gi, 'professional'],
    [/\bresponsability\b/gi, 'responsibility'],
    [/\bresponsabilities\b/gi, 'responsibilities'],
    [/\bknowlege\b/gi, 'knowledge'],
    [/\benviroment\b/gi, 'environment'],
    [/\banalisis\b/gi, 'analysis'],
    [/\btecnical\b/gi, 'technical'],
    [/\bskils\b/gi, 'skills'],
    [/\bstrenghts\b/gi, 'strengths'],
    [/\bintrested\b/gi, 'interested'],
    [/\boppotunity\b/gi, 'opportunity'],
    [/\buniversiy\b/gi, 'university'],
    [/\bsuccesful\b/gi, 'successful'],
    [/\brecieve\b/gi, 'receive'],
    [/\buntill\b/gi, 'until'],
    [/\bwich\b/gi, 'which'],
    [/\bthier\b/gi, 'their'],
    [/\bgrate\b/gi, 'great'],
    [/\bcomunication\b/gi, 'communication'],
    [/\bcolaboration\b/gi, 'collaboration'],
    [/\borganisation\b/gi, 'organization'],
    [/\bprogramm\b/gi, 'program'],
    [/\bsoftwares\b/gi, 'software'],
    [/\binformations\b/gi, 'information']
  ];

  // Expand casual contractions for formal CV English
  const CONTRACTION_RULES = [
    [/\bI'm\b/gi, 'I am'],
    [/\bI've\b/gi, 'I have'],
    [/\bI'll\b/gi, 'I will'],
    [/\bI'd\b/gi, 'I would'],
    [/\bdon't\b/gi, 'do not'],
    [/\bdoesn't\b/gi, 'does not'],
    [/\bdidn't\b/gi, 'did not'],
    [/\bcan't\b/gi, 'cannot'],
    [/\bwon't\b/gi, 'will not'],
    [/\bit's\b/gi, 'it is'],
    [/\bthat's\b/gi, 'that is'],
    [/\bthere's\b/gi, 'there is']
  ];

  // Upgrade casual / non-native / Italian-English phrasing into crisp CV English
  const CV_PHRASE_UPGRADES = [
    // Common Italian-English false friends & literal translations
    [/\bactually,?\s+I\s+am\b/gi, 'Currently, I am'],
    [/\bI\s+am\s+actually\s+(studying|working|looking|pursuing|completing)\b/gi, 'I am currently $1'],
    [/\bI\s+am\s+graduated\s+in\b/gi, 'Graduate in'],
    [/\bI\s+graduated\s+myself\s+in\b/gi, 'Graduated in'],
    [/\bI\s+have\s+a\s+laurea\s+in\b/gi, 'Holding a degree in'],
    [/\blaurea\s+triennale\b/gi, "Bachelor's degree"],
    [/\blaurea\s+magistrale\b/gi, "Master's degree"],
    [/\bstage\b/gi, 'internship'],
    [/\btirocinio\b/gi, 'internship'],

    // Opening & student/graduate phrasing
    [/\bI\s+am\s+a\s+student\s+of\b/gi, 'Dedicated student pursuing a degree in'],
    [/\bI\s+am\s+studying\s+(?:at\s+the\s+university\s+)?(?:for\s+)?\b/gi, 'Currently pursuing studies in '],
    [/\bI\s+am\s+a\s+(bachelor'?s|master'?s)\s+student\s+in\b/gi, 'Motivated $1 student in'],
    [/\bI\s+am\s+a\s+fresh\s+graduate\b/gi, 'Recent graduate'],

    // Job-seeking phrasing
    [/\bI\s+am\s+looking\s+for\s+a\s+(?:job|work)\s+(?:as|in)\b/gi, 'Seeking an opportunity $1'],
    [/\bI\s+want\s+to\s+find\s+a\s+(?:job|work)\b/gi, 'Seeking a professional opportunity'],
    [/\bI\s+am\s+searching\s+for\s+a\s+(?:job|work|position|role)\b/gi, 'Seeking a professional role'],
    [/\bI\s+would\s+like\s+to\s+work\s+(?:in|as|for)\b/gi, 'Eager to contribute $1'],
    [/\bI\s+want\s+to\s+grow\s+professionally\b/gi, 'Committed to continuous professional growth'],
    [/\bI\s+want\s+to\s+learn\s+new\s+things\b/gi, 'Eager to expand my technical and professional expertise'],

    // Weak / casual skill & experience phrasing
    [/\bI\s+am\s+very\s+good\s+(?:at|in|with)\b/gi, 'Proficient in'],
    [/\bI\s+am\s+good\s+(?:at|in|with)\b/gi, 'Skilled in'],
    [/\bI\s+know\s+how\s+to\s+use\b/gi, 'Proficient with'],
    [/\bI\s+have\s+done\s+(?:many|several|some)\s+projects\b/gi, 'Completed multiple academic and practical projects'],
    [/\bI\s+have\s+done\b/gi, 'Completed'],
    [/\bI\s+did\s+an?\s+internship\b/gi, 'Completed an internship'],
    [/\bI\s+have\s+experience\s+in\b/gi, 'Experienced in'],
    [/\bI\s+am\s+interested\s+to\b/gi, 'Interested in'],
    [/\bI\s+am\s+very\s+passionate\s+about\b/gi, 'Passionate about'],
    [/\bI\s+am\s+very\s+motivated\b/gi, 'Highly motivated'],
    [/\bI\s+love\s+working\s+in\s+a?\s*team\b/gi, 'Thrives in collaborative team environments'],
    [/\bwork\s+in\s+a\s+team\b/gi, 'collaborate effectively in teams'],
    [/\bI\s+learn\s+(?:very\s+)?(?:fast|quickly)\b/gi, 'Quick learner with strong adaptability'],
    [/\bfast\s+learner\b/gi, 'quick learner with strong adaptability'],
    [/\ba\s+lot\s+of\b/gi, 'extensive'],
    [/\bvery\s+strong\b/gi, 'solid'],
    [/\breally\s+good\b/gi, 'strong'],
    [/\bmake\s+better\b/gi, 'improve and optimize'],
    [/\bhelp\s+companies\b/gi, 'support organizations'],
    [/\bthings\b/gi, 'initiatives'],
    [/\bstuff\b/gi, 'tasks']
  ];

  // Call LanguageTool public API with short timeout for real grammar & spelling fixes
  async function applyLanguageToolCheck(text) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);

    try {
      const body = new URLSearchParams({
        text: text,
        language: 'en-US',
        enabledOnly: 'false'
      });

      const resp = await fetch(LANGUAGETOOL_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
        signal: controller.signal
      });
      clearTimeout(timer);

      if (!resp.ok) return { text, count: 0, usedApi: false };
      const data = await resp.json();
      if (!data.matches || data.matches.length === 0) {
        return { text, count: 0, usedApi: true };
      }

      // Apply non-overlapping replacements from end to start so offsets stay valid
      const sorted = data.matches
        .filter(m => m.replacements && m.replacements.length > 0)
        // Skip purely stylistic whitespace/quote suggestions that might conflict
        .filter(m => m.rule && m.rule.issueType !== 'whitespace')
        .sort((a, b) => b.offset - a.offset);

      let result = text;
      let lastStart = Infinity;
      let applied = 0;

      for (const m of sorted) {
        const start = m.offset;
        const end = m.offset + m.length;
        if (end <= lastStart) {
          const replacement = m.replacements[0].value;
          if (replacement && replacement !== result.slice(start, end)) {
            result = result.slice(0, start) + replacement + result.slice(end);
            lastStart = start;
            applied++;
          }
        }
      }

      return { text: result, count: applied, usedApi: true };
    } catch (err) {
      clearTimeout(timer);
      return { text, count: 0, usedApi: false };
    }
  }

  function applyLocalCvPolish(text) {
    let out = text.trim();
    let changes = 0;

    function runRules(rules) {
      for (const [pattern, replacement] of rules) {
        const next = out.replace(pattern, replacement);
        if (next !== out) {
          changes++;
          out = next;
        }
      }
    }

    // 1. Standalone lowercase "i" -> "I"
    const fixedI = out.replace(/(^|\s)i(\s|[.,;!?]|$)/g, '$1I$2');
    if (fixedI !== out) { changes++; out = fixedI; }

    // 2. Spelling, contractions, and CV phrasing upgrades
    runRules(SPELLING_FIXES);
    runRules(CONTRACTION_RULES);
    runRules(CV_PHRASE_UPGRADES);

    // 3. Clean spacing & punctuation
    const spaced = out
      .replace(/\s+/g, ' ')
      .replace(/\s+([.,;:!?])/g, '$1')
      .replace(/([.,;:!?])([A-Za-z])/g, '$1 $2')
      .trim();
    if (spaced !== out) { changes++; out = spaced; }

    // 4. Capitalize start of each sentence
    const capitalized = out.replace(/(^|[.!?]\s+)([a-z])/g, (_, sep, ch) => sep + ch.toUpperCase());
    if (capitalized !== out) { changes++; out = capitalized; }

    // 5. Ensure clean ending punctuation
    if (out && !/[.!?]$/.test(out)) {
      out += '.';
      changes++;
    }

    return { text: out, changes };
  }

  async function improveSummaryEnglish(rawText) {
    const original = (rawText || '').trim();
    if (!original) {
      return {
        improved: '',
        changed: false,
        summaryNote: 'Write a short draft first, then click "Improve English".'
      };
    }

    // Pass 1: Local spelling + contractions + CV phrasing upgrades
    const localPass1 = applyLocalCvPolish(original);

    // Pass 2: LanguageTool free grammar & spelling check (when online)
    const ltResult = await applyLanguageToolCheck(localPass1.text);

    // Pass 3: Final capitalization/spacing cleanup
    const finalPass = applyLocalCvPolish(ltResult.text);

    const improved = finalPass.text;
    const changed = improved !== original;
    const totalFixes = localPass1.changes + ltResult.count + finalPass.changes;

    let summaryNote = '';
    if (!changed) {
      summaryNote = ltResult.usedApi
        ? 'Your summary already reads cleanly in professional English!'
        : 'Your summary already looks clean and well-structured.';
    } else if (ltResult.usedApi) {
      summaryNote = `Improved grammar and CV phrasing (${totalFixes} refinement${totalFixes === 1 ? '' : 's'}).`;
    } else {
      summaryNote = `Polished for professional CV English (${totalFixes} refinement${totalFixes === 1 ? '' : 's'}, offline mode).`;
    }

    return {
      improved,
      changed,
      usedGrammarApi: ltResult.usedApi,
      summaryNote
    };
  }

  window.CVBuilder.EnglishImprover = {
    improveSummaryEnglish,
    applyLocalCvPolish
  };
})();
