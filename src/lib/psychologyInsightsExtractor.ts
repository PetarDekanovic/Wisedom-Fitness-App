import type { Article } from '../types';

export interface PsychologyInsightSource {
  articleId: string;
  articleTitle: string;
  sectionHeading: string;
  date: string;
  extractedText: string;
  wordCount: number;
  keyConcepts: string[];
  theorists: string[];
  domain: string;
  matchType: 'section' | 'inline';
  language: 'en' | 'hr-sr';
}

export interface PsychologyExamQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  rationale: string;
  conceptTag: string;
  theorist: string;
  cognitiveLevel: 'Recall' | 'Comprehension' | 'Clinical Application' | 'Critical Distinction';
  sourceArticleId: string;
  sourceArticleTitle: string;
  sourceSectionHeading: string;
  sourceExcerpt: string;
  generatedBy: 'ai' | 'extracted';
}

// Canonical theorists & surname/phrase aliases frequently cited in WiseFit Psychology Insights
const THEORIST_ALIASES: { canonical: string; patterns: RegExp[] }[] = [
  { canonical: 'Sigmund Freud', patterns: [/\bfreud(?:ian)?\b/i] },
  { canonical: 'Carl Jung', patterns: [/\bjung(?:ian)?\b/i] },
  { canonical: 'Sabina Spielrein', patterns: [/\bspielrein\b/i] },
  { canonical: 'Erich Neumann', patterns: [/\bneumann\b/i] },
  { canonical: 'Irvin D. Yalom', patterns: [/\byalom\b/i] },
  { canonical: 'Viktor Frankl', patterns: [/\bfrankl\b/i] },
  { canonical: 'Alfred Adler', patterns: [/\badler(?:ian)?\b/i] },
  { canonical: 'Kurt Lewin', patterns: [/\blewin\b/i] },
  { canonical: 'Aaron Antonovsky', patterns: [/\bantonovsky\b/i] },
  { canonical: 'Bessel van der Kolk', patterns: [/\bvan der kolk\b/i] },
  { canonical: 'Edward Bernays', patterns: [/\bbernays\b/i] },
  { canonical: 'Tania Singer', patterns: [/\btania singer\b/i] },
  { canonical: 'Susan Nolen-Hoeksema', patterns: [/\bnolen-hoeksema\b/i] },
  { canonical: 'Sonja Lyubomirsky', patterns: [/\blyubomirsky\b/i] },
  { canonical: 'Barbara Fredrickson', patterns: [/\bfredrickson\b/i] },
  { canonical: 'Deci & Ryan', patterns: [/\bdeci\b/i, /\bself-determination theory\b/i] },
  { canonical: 'Roy Baumeister', patterns: [/\bbaumeister\b/i] },
  { canonical: 'Daniel Kahneman', patterns: [/\bkahneman\b/i] },
  { canonical: 'Amos Tversky', patterns: [/\btversky\b/i] },
  { canonical: 'Dunning & Kruger', patterns: [/\bdunning[\s–-]kruger\b/i] },
  { canonical: 'Jean Piaget', patterns: [/\bpiaget\b/i] },
  { canonical: 'Lev Vygotsky', patterns: [/\bvygotsky\b/i] },
  { canonical: 'Aaron Beck', patterns: [/\baaron beck\b/i] },
  { canonical: 'Carl Rogers', patterns: [/\bcarl rogers\b/i] },
  { canonical: 'John Bowlby', patterns: [/\bbowlby\b/i] },
  { canonical: 'Mary Ainsworth', patterns: [/\bainsworth\b/i] },
  { canonical: 'Donald Winnicott', patterns: [/\bwinnicott\b/i] },
  { canonical: 'Melanie Klein', patterns: [/\bmelanie klein\b/i] },
  { canonical: 'Erik Erikson', patterns: [/\berikson\b/i] },
  { canonical: 'Abraham Maslow', patterns: [/\bmaslow\b/i] },
  { canonical: 'Albert Bandura', patterns: [/\bbandura\b/i] },
  { canonical: 'Martin Seligman', patterns: [/\bseligman\b/i] },
  { canonical: 'Mihaly Csikszentmihalyi', patterns: [/\bcsikszentmihalyi\b/i] },
  { canonical: 'Carol Dweck', patterns: [/\bdweck\b/i] },
  { canonical: 'Jonathan Haidt', patterns: [/\bhaidt\b/i] },
  { canonical: 'Robert Sapolsky', patterns: [/\bsapolsky\b/i] },
  { canonical: 'Herbert Simon', patterns: [/\bherbert simon\b/i] },
  { canonical: 'William James', patterns: [/\bwilliam james\b/i] },
  { canonical: 'J.B. Rhine', patterns: [/\brhine\b/i] },
  { canonical: 'Antonio Damasio', patterns: [/\bdamasio\b/i] },
  { canonical: 'Mor & Winquist', patterns: [/\bmor\s*&\s*winquist\b/i] }
];

// Language split markers where Croatian / Serbian translations begin after English
const NON_ENGLISH_BOUNDARY_RE =
  /^\s*(?:#{1,4}\s*)?(?:[*_]*)(?:🇭🇷|🇷🇸|🇧🇦|🇲🇪|(?:hrvatski|srpski|croatian|serbian)\s*(?:facebook\s*(?:post|objava)|verzija|prevod|prijevod)?\s*[:—\-]?$)/i;

// Dedicated "Psychology Insights" / "Psychological Insights" section headers (English)
const EN_PSYCH_SECTION_HEADER_RE =
  /^\s*(?:#{1,4}\s*)?(?:[*_\s🧠🔬📚🎓💡🧩✨⚡🏛️📜]*)(?:(?:PART\s+[IVX0-9]+[:.\s\-—]*)?(?:[\w\s:'"–—\-×*]*?)\b(?:psycholog(?:y|ical)\s+insights?)\b)/i;

// Dedicated Croatian/Serbian fallback section header (only if an article has no English Psychology Insights)
const HRSR_PSYCH_SECTION_HEADER_RE =
  /^\s*(?:#{1,4}\s*)?(?:[*_\s🧠🔬📚🎓💡🧩✨⚡🏛️📜]*)(?:(?:DIO|DEO\s+[IVX0-9]+[:.\s\-—]*)?(?:[\w\sčćžšđČĆŽŠĐ:'"–—\-×*]*?)\b(?:psiholo[šs]k(?:i|ih|a|e)\s+uvid(?:i|a|e)?)\b)/i;

// Inline callouts: "**Psychological insight:** ..." or "*Psychological insight — ...:*"
const EN_INLINE_PSYCH_RE =
  /^\s*(?:[*_]{1,3}|[🧠🔬💡👉•\-]+\s*){0,2}psycholog(?:y|ical)\s+insights?(?:\s*[—–\-:]\s*[^:*\n]{0,80})?\s*[:*_]{1,4}\s+(.+)/i;

const HRSR_INLINE_PSYCH_RE =
  /^\s*(?:[*_]{1,3}|[🧠🔬💡👉•\-]+\s*){0,2}psiholo[šs]k(?:i|a)\s+uvid(?:i)?(?:\s*[—–\-:]\s*[^:*\n]{0,80})?\s*[:*_]{1,4}\s+(.+)/i;

// Section end boundaries (major horizontal dividers, hashtag footers, language switches, or clearly distinct major sections)
const MAJOR_DIVIDER_RE = /^\s*(?:━{4,}|─{4,}|═{4,}|-{3,}|\*{3,}|_{3,})\s*$/;
const HASHTAG_BLOCK_RE = /^\s*#[A-Za-z0-9_]+\s+#[A-Za-z0-9_]+/;
const MAJOR_NON_PSYCH_HEADING_RE =
  /^\s*(?:#{1,2}\s+(?!.*psycholog)|(?:🧬|🏛️|✡️|🏮|🌍|📖|🔥|🛡️|💰|🎬|📚|🗣️|⚖️|🕯️)\s*(?:[A-ZČĆŽŠĐ]{3,}|OCEAN\s+LENS|ATHENS|JERUSALEM|CONFUCIUS|SILICON\s+VALLEY|PART\s+[IVX0-9]+|CONCLUSION|CODA|CLOSING|TAKEAWAY|SUMMARY|EPILOGUE|FINAL\s+WORD|SOURCES|REFERENCES|BIBLIOGRAPHY))/;

function stripMarkdownNoise(text: string): string {
  return text
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function stripLeadingTrailingEmojis(text: string): string {
  return text
    .replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s#*•\-—:]+/gu, '')
    .replace(/[\p{Extended_Pictographic}\uFE0F\u200D\s]+$/gu, '')
    .trim();
}

function deriveArticleTitle(article: Article): string {
  const rawTitle = (article.title || '').trim();
  if (rawTitle && !/^here('s| is) the\b/i.test(rawTitle)) {
    const clean = stripLeadingTrailingEmojis(stripMarkdownNoise(rawTitle));
    return clean.slice(0, 120);
  }

  const lines = (article.content || '').split('\n').map(l => l.trim()).filter(Boolean);
  for (const line of lines.slice(0, 12)) {
    // Skip meta-preambles like "Here's the complete post..." or "### 🇬🇧 English Facebook Post"
    if (/^here('s| is) the\b/i.test(line)) continue;
    if (/^(?:#{1,4}\s*)?(?:🇬🇧|🇭🇷|🇷🇸)?\s*(?:english|hrvatski|srpski)/i.test(line)) continue;
    if (/^(?:---+|━+|===+)$/.test(line)) continue;
    if (line.length < 10) continue;

    const clean = stripLeadingTrailingEmojis(stripMarkdownNoise(line));
    if (clean.length >= 10) {
      return clean.length > 110 ? clean.slice(0, 107).trimEnd() + '…' : clean;
    }
  }

  return rawTitle || 'Untitled Sanctuary Study';
}

function getEnglishPortion(content: string): string {
  const lines = content.split('\n');
  const enLines: string[] = [];
  let sawSubstantialText = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.length > 40) sawSubstantialText = true;
    // Stop when Croatian/Serbian duplicate translation begins after English body
    if (sawSubstantialText && NON_ENGLISH_BOUNDARY_RE.test(trimmed)) {
      break;
    }
    enLines.push(line);
  }

  return enLines.join('\n');
}

function extractTheorists(text: string): string[] {
  const found: string[] = [];
  for (const entry of THEORIST_ALIASES) {
    if (entry.patterns.some(p => p.test(text))) {
      found.push(entry.canonical);
    }
  }
  return found.slice(0, 8);
}

function extractKeyConcepts(rawSection: string): string[] {
  const concepts: string[] = [];

  // 1. Explicit "Key term — *...*" patterns
  const keyTermMatches = rawSection.matchAll(/key\s+term\s*[—–\-:]\s*[*_]*([^:*_\n]{3,60})[*_]*/gi);
  for (const m of keyTermMatches) {
    const c = m[1].trim();
    if (c.length >= 3) concepts.push(c);
  }

  // 2. Numbered insight headings: "1️⃣ Destruktionstrieb before Todestrieb —" or "1. Rumination —"
  const numberedMatches = rawSection.matchAll(/^\s*(?:[0-9]️⃣|\d+[.)])\s*(?:[*_]*)(?:[^\p{L}\p{N}]*)([A-Za-zČĆŽŠĐčćžšđ][^—–:\n.]{3,65})(?:\s*[—–:\.])/gmu);
  for (const m of numberedMatches) {
    const c = stripMarkdownNoise(m[1]).trim();
    if (c.length >= 4 && c.split(/\s+/).length <= 10) {
      concepts.push(c);
    }
  }

  // 3. Bolded psychological terms inside text
  const boldMatches = rawSection.matchAll(/\*\*([A-Za-z][A-Za-z\s\-']{3,42})\*\*/g);
  for (const m of boldMatches) {
    const c = m[1].trim();
    if (
      !/^(example|quote|note|psychological insight|psychology insights|psihološki uvid|key term|warning|risk|level|part)/i.test(c) &&
      c.split(/\s+/).length <= 5
    ) {
      concepts.push(c);
    }
  }

  return Array.from(new Set(concepts)).slice(0, 10);
}

function inferAcademicDomain(text: string): string {
  const lower = text.toLowerCase();
  if (/(shadow|unconscious|psychoanal|transference|countertransference|spielrein|jung|freud|neumann|archetype|individuation|thanatos|destruktionstrieb|ego dissolution|yalom|existential)/i.test(lower)) {
    return 'Clinical & Depth Psychology';
  }
  if (/(cognitive bias|dunning-kruger|heuristic|executive function|memory|hippocampus|prefrontal|embodied cognition|neuroscience|dopamine|variable ratio|attention|learning)/i.test(lower)) {
    return 'Cognitive & Neuropsychology';
  }
  if (/(rumination|compassion|empathy|altruism|kindness|well-being|salutogenesis|sense of coherence|self-determination|autonomy|burnout|meaning|resilience)/i.test(lower)) {
    return 'Positive & Health Psychology';
  }
  if (/(lewin|unfreeze|group|mass psychology|social|influence|conformity|authority|attachment|family systems|trauma)/i.test(lower)) {
    return 'Social & Developmental Psychology';
  }
  return 'General Psychological Science';
}

function isHeadingLine(line: string, pattern: RegExp): boolean {
  const trimmed = line.trim();
  if (!trimmed || trimmed.length > 165) return false;
  // Must not be a long prose sentence merely mentioning "psychological insights" mid-paragraph
  const match = trimmed.match(pattern);
  if (!match) return false;
  // Check that it's a heading or starts near the beginning of the line
  const matchIdx = match.index ?? 0;
  if (matchIdx > 60) return false;
  // Exclude inline callout lines that have a full prose sentence right after a colon (handled separately)
  if (/^\s*[*_]{1,2}psycholog(?:y|ical)\s+insight\s*[:*_]{1,3}\s+\S.{45,}/i.test(trimmed)) {
    return false;
  }
  return true;
}

function extractSectionBlocks(
  text: string,
  headerRe: RegExp
): { heading: string; body: string }[] {
  const lines = text.split('\n');
  const blocks: { heading: string; body: string }[] = [];

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (isHeadingLine(line, headerRe)) {
      const heading = stripMarkdownNoise(line).replace(/^[^\p{L}\p{N}]+/u, '').trim();
      const captured: string[] = [];
      const headerMdLevel = (line.trim().match(/^(#{1,6})\s/)?.[1].length) || 0;

      let j = i + 1;
      while (j < lines.length) {
        const cur = lines[j];
        const trimmed = cur.trim();

        // Stop on language switch, hashtag footer, or horizontal divider after we've already captured substantial text
        if (NON_ENGLISH_BOUNDARY_RE.test(trimmed)) break;
        if (HASHTAG_BLOCK_RE.test(trimmed)) break;
        if (MAJOR_DIVIDER_RE.test(trimmed) && captured.join('\n').trim().length > 160) break;

        // Stop on another same-or-higher markdown heading that isn't a sub-level of psychology insights
        const curMdMatch = trimmed.match(/^(#{1,6})\s+(.+)/);
        if (curMdMatch && captured.join('\n').trim().length > 120) {
          const curLevel = curMdMatch[1].length;
          const curTitle = curMdMatch[2];
          const isSubLevel = /level\s+(one|two|three|four|1|2|3|4)|insight\s+\d|^\d+[.)]|^[\d]️⃣/i.test(curTitle);
          if (!isSubLevel && (headerMdLevel === 0 ? curLevel <= 2 : curLevel <= headerMdLevel)) {
            break;
          }
        }

        // Stop on major non-psychology ALL-CAPS/emoji section dividers (like "🧬 OCEAN LENS — ...")
        if (captured.join('\n').trim().length > 160 && MAJOR_NON_PSYCH_HEADING_RE.test(trimmed)) {
          break;
        }

        // Stop if another top-level Psychology Insights section starts (will be picked up by outer loop)
        if (j > i + 1 && isHeadingLine(cur, headerRe)) {
          break;
        }

        captured.push(cur);
        j++;
      }

      const body = captured.join('\n').trim();
      if (body.length >= 120) {
        blocks.push({ heading, body });
      }
      i = j;
    } else {
      i++;
    }
  }

  return blocks;
}

function extractInlineInsights(text: string, inlineRe: RegExp): string[] {
  const lines = text.split('\n');
  const snippets: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!trimmed) continue;
    if (NON_ENGLISH_BOUNDARY_RE.test(trimmed)) break;

    if (inlineRe.test(trimmed)) {
      const chunk: string[] = [trimmed];
      // Include immediate continuation line if the callout had a short header line followed by body paragraph
      if (trimmed.length < 95 && i + 1 < lines.length && lines[i + 1].trim().length > 30) {
        chunk.push(lines[i + 1].trim());
        i++;
      }
      snippets.push(chunk.join('\n'));
    }
  }

  return snippets;
}

/**
 * Extracts ONLY the "Psychology Insights" text and knowledge from Log -> Articles.
 * Ignores non-psychology sections and deduplicates trilingual translations (prefers English).
 */
export function extractPsychologyInsightsFromArticles(articles: Article[]): PsychologyInsightSource[] {
  const results: PsychologyInsightSource[] = [];
  const seenArticleIds = new Set<string>();

  for (const article of articles) {
    if (!article || !article.content || seenArticleIds.has(article.id)) continue;
    const rawContent = String(article.content);
    const englishPortion = getEnglishPortion(rawContent);

    // 1. Try dedicated English Psychology Insights sections
    const enSections = extractSectionBlocks(englishPortion, EN_PSYCH_SECTION_HEADER_RE);

    // 2. Try inline English "*Psychological insight:*" blocks
    const enInlines = enSections.length === 0 ? extractInlineInsights(englishPortion, EN_INLINE_PSYCH_RE) : [];

    let combinedRaw = '';
    let sectionHeading = '';
    let matchType: 'section' | 'inline' = 'section';
    let language: 'en' | 'hr-sr' = 'en';

    if (enSections.length > 0) {
      sectionHeading = enSections[0].heading;
      combinedRaw = enSections
        .map(s => (enSections.length > 1 ? `${s.heading}\n${s.body}` : s.body))
        .join('\n\n');
      matchType = 'section';
    } else if (enInlines.length > 0) {
      sectionHeading = `Psychological Insights (${enInlines.length} clinical annotations)`;
      combinedRaw = enInlines.join('\n\n');
      matchType = 'inline';
    } else {
      // 3. Fallback: Croatian/Serbian-only article with "Psihološki uvidi"
      const hrsrSections = extractSectionBlocks(rawContent, HRSR_PSYCH_SECTION_HEADER_RE);
      if (hrsrSections.length > 0) {
        sectionHeading = hrsrSections[0].heading;
        combinedRaw = hrsrSections.map(s => s.body).join('\n\n');
        matchType = 'section';
        language = 'hr-sr';
      } else {
        const hrsrInlines = extractInlineInsights(rawContent, HRSR_INLINE_PSYCH_RE);
        if (hrsrInlines.length > 0) {
          sectionHeading = `Psihološki uvidi (${hrsrInlines.length} zabeleški)`;
          combinedRaw = hrsrInlines.join('\n\n');
          matchType = 'inline';
          language = 'hr-sr';
        }
      }
    }

    const cleaned = stripMarkdownNoise(combinedRaw);
    const wordCount = cleaned.split(/\s+/).filter(Boolean).length;

    // Require meaningful psychological substance (>= 35 words)
    if (wordCount < 35) continue;

    seenArticleIds.add(article.id);
    const articleTitle = deriveArticleTitle(article);
    const keyConcepts = extractKeyConcepts(combinedRaw);
    const theorists = extractTheorists(cleaned);
    const domain = inferAcademicDomain(cleaned);

    results.push({
      articleId: article.id,
      articleTitle,
      sectionHeading,
      date: article.date || new Date().toISOString(),
      extractedText: cleaned,
      wordCount,
      keyConcepts,
      theorists,
      domain,
      matchType,
      language
    });
  }

  return results;
}

interface ParsedInsightItem {
  term: string;
  explanation: string;
  theorist: string;
  source: PsychologyInsightSource;
}

/**
 * Deterministic fallback exam generator directly parsed from extracted Psychology Insights text.
 * Used when offline or if the AI endpoint is temporarily unreachable, ensuring zero dead states.
 */
export function buildDeterministicPsychologyQuiz(
  sources: PsychologyInsightSource[],
  count: number
): PsychologyExamQuestion[] {
  const items: ParsedInsightItem[] = [];

  for (const src of sources) {
    const lines = src.extractedText.split('\n').map(l => l.trim()).filter(Boolean);

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // Pattern A: "Key term — term: explanation"
      const keyTermMatch = line.match(/key\s+term\s*[—–\-:]\s*([^:]{3,55}):\s*(.{35,})/i);
      if (keyTermMatch) {
        items.push({
          term: keyTermMatch[1].trim(),
          explanation: keyTermMatch[2].trim().slice(0, 260),
          theorist: extractTheorists(keyTermMatch[2] + ' ' + (lines[i - 1] || ''))[0] || src.theorists[0] || 'Psychological Literature',
          source: src
        });
        continue;
      }

      // Pattern B: "1️⃣ Concept — Explanation" or "1. Concept: Explanation"
      const numMatch = line.match(/^(?:[0-9]️⃣|\d+[.)])\s*([^\p{L}\p{N}]*)([^—–:\n]{4,75})\s*[—–:]\s*(.{35,})/u);
      if (numMatch) {
        items.push({
          term: numMatch[2].trim(),
          explanation: numMatch[3].trim().slice(0, 260),
          theorist: extractTheorists(numMatch[3])[0] || src.theorists[0] || 'Psychological Literature',
          source: src
        });
        continue;
      }

      // Pattern C: "Psychological insight: ..."
      const inlineMatch = line.match(/^psycholog(?:y|ical)\s+insight(?:\s*[—–\-]\s*([^:]{3,65}))?:\s*(.{45,})/i);
      if (inlineMatch) {
        const term = (inlineMatch[1] || src.keyConcepts[0] || src.articleTitle.slice(0, 50)).trim();
        items.push({
          term,
          explanation: inlineMatch[2].trim().slice(0, 260),
          theorist: extractTheorists(inlineMatch[2])[0] || src.theorists[0] || 'Psychological Literature',
          source: src
        });
      }
    }
  }

  if (items.length < 4) return [];

  // Shuffle items
  const shuffled = [...items].sort(() => Math.random() - 0.5);
  const questions: PsychologyExamQuestion[] = [];

  for (let i = 0; i < Math.min(count, shuffled.length); i++) {
    const target = shuffled[i];
    const distractors = shuffled
      .filter(it => it.term.toLowerCase() !== target.term.toLowerCase())
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    if (distractors.length < 3) continue;

    // Alternate between "Which concept matches this description?" and "Which explanation describes this concept?"
    const askByDescription = i % 2 === 0;
    const rawOptions = askByDescription
      ? [target.term, ...distractors.map(d => d.term)]
      : [
          target.explanation.length > 135 ? target.explanation.slice(0, 132).trimEnd() + '…' : target.explanation,
          ...distractors.map(d =>
            d.explanation.length > 135 ? d.explanation.slice(0, 132).trimEnd() + '…' : d.explanation
          )
        ];

    const indexed = rawOptions.map((text, idx) => ({ text, isCorrect: idx === 0 }));
    for (let k = indexed.length - 1; k > 0; k--) {
      const r = Math.floor(Math.random() * (k + 1));
      [indexed[k], indexed[r]] = [indexed[r], indexed[k]];
    }

    const correctAnswer = indexed.findIndex(o => o.isCorrect);
    const questionText = askByDescription
      ? `In the Psychology Insights notes (${target.source.articleTitle}), which concept or principle is described as: "${target.explanation}"?`
      : `According to the Psychology Insights analysis of ${target.theorist}, which statement accurately characterizes "${target.term}"?`;

    questions.push({
      id: `det-psych-${Date.now()}-${i}`,
      question: questionText,
      options: indexed.map(o => o.text),
      correctAnswer,
      rationale: `${target.term}: ${target.explanation}`,
      conceptTag: target.term,
      theorist: target.theorist,
      cognitiveLevel: askByDescription ? 'Recall' : 'Comprehension',
      sourceArticleId: target.source.articleId,
      sourceArticleTitle: target.source.articleTitle,
      sourceSectionHeading: target.source.sectionHeading,
      sourceExcerpt: target.explanation,
      generatedBy: 'extracted'
    });
  }

  return questions;
}
