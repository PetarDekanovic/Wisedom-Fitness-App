import type { ChineseQuoteResult } from '../data/chineseVocabData';

export type QuoteSectionLang = 'sr' | 'en' | 'note';

export interface FormattedQuoteSection {
  lang: QuoteSectionLang;
  label: string;
  text: string;
}

export interface FormattedQuoteDisplay {
  hanziQuote: string;
  pinyin: string;
  vuk?: string;
  sections: FormattedQuoteSection[];
  kind?: '成语' | '谚语' | '古训';
}

export interface HighlightToken {
  type: 'text' | 'hanzi' | 'pinyin';
  value: string;
}

const HANZI_RE = /[\u4e00-\u9fff]/;

const normalizeForCompare = (input: string): string =>
  (input || '')
    .toLowerCase()
    .replace(/[\s"'“”‘’«».,!?;:，。！？；：、()（）\[\]—–-]+/g, '')
    .trim();

const stripWrappingQuotes = (input: string): string => {
  let s = (input || '').trim();
  while (
    (s.startsWith('"') && s.endsWith('"')) ||
    (s.startsWith("'") && s.endsWith("'")) ||
    (s.startsWith('“') && s.endsWith('”')) ||
    (s.startsWith('„') && s.endsWith('“'))
  ) {
    s = s.slice(1, -1).trim();
  }
  return s;
};

const escapeRegExp = (str: string): string =>
  str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Extracts a trailing parenthesized Pinyin reading from a mixed Chinese+Pinyin quote string.
 * Example: "乌龟不笑鳖，都在泥里歇。(Wūguī bù xiào biē, dōu zài ní lǐ xiē.)"
 * -> { hanziQuote: "乌龟不笑鳖，都在泥里歇。", extractedPinyin: "Wūguī bù xiào biē, dōu zài ní lǐ xiē." }
 */
function splitQuoteAndInlinePinyin(rawQuote: string): {
  hanziQuote: string;
  extractedPinyin: string;
} {
  const cleaned = stripWrappingQuotes(rawQuote);
  const parenMatch = cleaned.match(/^(.*?)[\s]*[（(]([^()（）]+)[)）][\s]*$/);
  if (parenMatch) {
    const before = parenMatch[1].trim();
    const inside = parenMatch[2].trim();
    // Treat parenthesized segment as Pinyin if `before` has Hanzi and `inside` has Latin letters and no Hanzi
    if (HANZI_RE.test(before) && /[A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(inside) && !HANZI_RE.test(inside)) {
      return { hanziQuote: before, extractedPinyin: inside };
    }
  }
  return { hanziQuote: cleaned, extractedPinyin: '' };
}

/**
 * Removes duplicated leading Chinese quote and/or Pinyin from a translation or note string.
 */
function stripRepeatedLeadingQuote(text: string, hanziQuote: string, pinyin: string): string {
  let out = stripWrappingQuotes(text);
  if (!out) return '';

  const cleanHanzi = hanziQuote.trim();
  if (cleanHanzi) {
    const bareHanzi = cleanHanzi.replace(/[。！？.!?]+$/, '').trim();
    const candidates = Array.from(new Set([cleanHanzi, bareHanzi].filter(Boolean)));
    for (const candidate of candidates) {
      const re = new RegExp(`^${escapeRegExp(candidate)}[。！？.!?\\s—–:-]*`, 'i');
      if (re.test(out)) {
        out = out.replace(re, '').trim();
        break;
      }
    }
  }

  if (pinyin.trim()) {
    const cleanPinyin = pinyin.trim();
    const barePinyin = cleanPinyin.replace(/[.!?]+$/, '').trim();
    const pCandidates = Array.from(new Set([cleanPinyin, barePinyin].filter(Boolean)));
    for (const pc of pCandidates) {
      const reParen = new RegExp(`^[（(]\\s*${escapeRegExp(pc)}[.!?]*\\s*[)）][\\s—–:-]*`, 'i');
      const rePlain = new RegExp(`^${escapeRegExp(pc)}[.!?]*[\\s—–:-]*`, 'i');
      if (reParen.test(out)) {
        out = out.replace(reParen, '').trim();
        break;
      }
      if (rePlain.test(out)) {
        out = out.replace(rePlain, '').trim();
        break;
      }
    }
  }

  return stripWrappingQuotes(out);
}

interface LabelDef {
  regex: RegExp;
  lang: QuoteSectionLang | 'pinyin' | 'vuk';
  displayLabel: string;
}

const SECTION_LABELS: LabelDef[] = [
  { regex: /(?:^|[\s\n])(Rhyme\s*&\s*Rhythm)\s*:/gi, lang: 'note', displayLabel: 'Rhyme & Rhythm' },
  { regex: /(?:^|[\s\n])(Cultural\s+Note|Grammar\s+Note|Note|Notes|Context|Explanation|Rhyme|Rhythm|Wisdom|Napomena|Objašnjenje|Objasnjenje)\s*:/gi, lang: 'note', displayLabel: 'Note' },
  { regex: /(?:^|[\s\n])(Serbo-?Croatian|Croatian|Hrvatski|Serbian|Srpski|Srpsko-?hrvatski|HR\/SR|SR\/HR|Prevod|Značenje|Znacenje)\s*:/gi, lang: 'sr', displayLabel: 'HR / SR' },
  { regex: /(?:^|[\s\n])(Literal\s+translation|Literal|Lit)\s*:/gi, lang: 'en', displayLabel: 'Literal (EN)' },
  { regex: /(?:^|[\s\n])(English|Translation|Meaning|EN)\s*:/gi, lang: 'en', displayLabel: 'English' },
  { regex: /(?:^|[\s\n])(Pinyin)\s*:/gi, lang: 'pinyin', displayLabel: 'Pinyin' },
  { regex: /(?:^|[\s\n])(Vuk(?:\s+Transliteracija)?)\s*:/gi, lang: 'vuk', displayLabel: 'Vuk' },
];

function parseLabeledBlocks(rawText: string): {
  foundLabels: boolean;
  sections: FormattedQuoteSection[];
  extractedPinyin?: string;
  extractedVuk?: string;
} {
  const text = rawText.trim();
  if (!text) return { foundLabels: false, sections: [] };

  interface Marker {
    index: number;
    endIndex: number;
    lang: QuoteSectionLang | 'pinyin' | 'vuk';
    label: string;
  }

  const markers: Marker[] = [];
  for (const def of SECTION_LABELS) {
    def.regex.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = def.regex.exec(text)) !== null) {
      const fullMatch = m[0];
      const capturedLabel = m[1];
      const offsetInMatch = fullMatch.indexOf(capturedLabel);
      const start = m.index + (offsetInMatch >= 0 ? offsetInMatch : 0);
      const end = m.index + fullMatch.length;
      const prettyLabel =
        def.lang === 'note' && capturedLabel
          ? capturedLabel.trim()
          : def.displayLabel;
      markers.push({
        index: start,
        endIndex: end,
        lang: def.lang,
        label: prettyLabel,
      });
    }
  }

  if (markers.length === 0) {
    return { foundLabels: false, sections: [] };
  }

  // Sort by index and remove overlapping matches (prefer longer/earlier match)
  markers.sort((a, b) => a.index - b.index || b.endIndex - a.endIndex);
  const filtered: Marker[] = [];
  for (const mk of markers) {
    const prev = filtered[filtered.length - 1];
    if (!prev || mk.index >= prev.endIndex) {
      filtered.push(mk);
    }
  }

  const sections: FormattedQuoteSection[] = [];
  let extractedPinyin: string | undefined;
  let extractedVuk: string | undefined;

  // Preserve any meaningful unlabelled text before the first label
  const leading = stripWrappingQuotes(text.slice(0, filtered[0].index));
  if (leading && leading.length > 2) {
    sections.push({
      lang: looksLikeSerboCroatian(leading) ? 'sr' : 'en',
      label: looksLikeSerboCroatian(leading) ? 'HR / SR' : 'English',
      text: leading,
    });
  }

  for (let i = 0; i < filtered.length; i++) {
    const cur = filtered[i];
    const next = filtered[i + 1];
    const slice = stripWrappingQuotes(
      text.slice(cur.endIndex, next ? next.index : text.length)
    );
    if (!slice) continue;

    if (cur.lang === 'pinyin') {
      if (!extractedPinyin) extractedPinyin = slice;
    } else if (cur.lang === 'vuk') {
      if (!extractedVuk) extractedVuk = slice;
    } else {
      sections.push({
        lang: cur.lang,
        label: cur.label,
        text: slice,
      });
    }
  }

  return { foundLabels: true, sections, extractedPinyin, extractedVuk };
}

function looksLikeSerboCroatian(text: string): boolean {
  if (/[čćžšđČĆŽŠĐ]/.test(text)) return true;
  return /\b(je|su|se|nije|kao|kada|koji|koja|koje|ili|ali|bez|kroz|između|svaki|put|srce|voda|život|čovek|čovjek|mudrost|kornjača)\b/i.test(
    text
  );
}

/**
 * Formats and deduplicates any built-in or user-edited Chinese proverb/quote
 * into clean Hanzi, Pinyin, and distinct color-coded Serbo-Croatian / English / Note sections.
 */
export function formatChineseQuoteForDisplay(
  quoteInfo: Pick<ChineseQuoteResult, 'quote' | 'pinyin' | 'serbian' | 'translation' | 'kind'>
): FormattedQuoteDisplay {
  const { hanziQuote, extractedPinyin } = splitQuoteAndInlinePinyin(quoteInfo.quote || '');
  let pinyin = (quoteInfo.pinyin || '').trim() || extractedPinyin;
  let vuk: string | undefined;

  const rawSerbian = (quoteInfo.serbian || '').trim();
  const rawTranslation = (quoteInfo.translation || '').trim();

  const cleanedSerbian = stripRepeatedLeadingQuote(rawSerbian, hanziQuote, pinyin);
  const cleanedTranslation = stripRepeatedLeadingQuote(rawTranslation, hanziQuote, pinyin);

  const sameBody =
    cleanedSerbian &&
    cleanedTranslation &&
    normalizeForCompare(cleanedSerbian) === normalizeForCompare(cleanedTranslation);

  const collected: FormattedQuoteSection[] = [];
  const seenNormalized = new Set<string>();

  const pushUnique = (section: FormattedQuoteSection) => {
    const cleanText = stripWrappingQuotes(section.text);
    if (!cleanText) return;
    const norm = normalizeForCompare(cleanText);
    if (!norm) return;
    // Never repeat the Hanzi quote or Pinyin as a translation section
    if (norm === normalizeForCompare(hanziQuote) || (pinyin && norm === normalizeForCompare(pinyin))) {
      return;
    }
    if (seenNormalized.has(norm)) return;
    seenNormalized.add(norm);
    collected.push({ ...section, text: cleanText });
  };

  const ingestField = (text: string, fallbackLang: QuoteSectionLang) => {
    if (!text) return;
    const parsed = parseLabeledBlocks(text);
    if (parsed.extractedPinyin && !pinyin) {
      pinyin = parsed.extractedPinyin;
    }
    if (parsed.extractedVuk && !vuk) {
      vuk = parsed.extractedVuk;
    }
    if (parsed.foundLabels) {
      parsed.sections.forEach(pushUnique);
    } else {
      pushUnique({
        lang: fallbackLang,
        label: fallbackLang === 'sr' ? 'HR / SR' : fallbackLang === 'en' ? 'English' : 'Note',
        text,
      });
    }
  };

  if (sameBody) {
    // Previously saved with identical serbian & translation — parse once, zero duplication!
    const fallbackLang: QuoteSectionLang = looksLikeSerboCroatian(cleanedSerbian) ? 'sr' : 'en';
    ingestField(cleanedSerbian, fallbackLang);
  } else {
    if (cleanedSerbian) {
      ingestField(cleanedSerbian, 'sr');
    }
    if (cleanedTranslation) {
      ingestField(cleanedTranslation, 'en');
    }
  }

  // Consistent reading order: Serbo-Croatian first, then English, then Notes/Rhyme
  const orderRank: Record<QuoteSectionLang, number> = { sr: 0, en: 1, note: 2 };
  collected.sort((a, b) => orderRank[a.lang] - orderRank[b.lang]);

  return {
    hanziQuote: hanziQuote || (quoteInfo.quote || '').trim(),
    pinyin,
    vuk,
    sections: collected,
    kind: quoteInfo.kind,
  };
}

/**
 * Splits note/explanation text into tokens so inline Hanzi and parenthesized Pinyin
 * can be highlighted in distinct bold colors for faster scanning.
 */
export function splitInlineRichTokens(text: string): HighlightToken[] {
  if (!text) return [];
  const regex = /([\u4e00-\u9fff]+|\([A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü\s,'-]+\))/g;
  const tokens: HighlightToken[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }
    const val = match[0];
    if (HANZI_RE.test(val)) {
      tokens.push({ type: 'hanzi', value: val });
    } else if (/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(val)) {
      tokens.push({ type: 'pinyin', value: val });
    } else {
      tokens.push({ type: 'text', value: val });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return tokens;
}
