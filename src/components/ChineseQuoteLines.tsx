import React from 'react';
import { cn } from '../lib/utils';
import type { ChineseQuoteResult } from '../data/chineseVocabData';
import {
  formatChineseQuoteForDisplay,
  splitInlineRichTokens,
} from '../utils/chineseQuoteFormatter';

interface ChineseQuoteLinesProps {
  quoteInfo: Pick<ChineseQuoteResult, 'quote' | 'pinyin' | 'serbian' | 'translation' | 'kind'>;
  highlightChar?: string;
  isDarkMode: boolean;
  compact?: boolean;
  showQuoteIcon?: boolean;
}

export const ChineseQuoteLines: React.FC<ChineseQuoteLinesProps> = ({
  quoteInfo,
  highlightChar,
  isDarkMode,
  compact = false,
  showQuoteIcon = false,
}) => {
  const formatted = formatChineseQuoteForDisplay(quoteInfo);
  const itemHanziSet = new Set(
    [...(highlightChar || '')].filter((ch) => /[\u4e00-\u9fff]/.test(ch))
  );

  return (
    <div className={cn(compact ? 'space-y-1.5' : 'space-y-2', 'min-w-0')}>
      {/* Hanzi Proverb / Idiom */}
      <p
        className={cn(
          compact ? 'text-[13.5px]' : 'text-[14.5px]',
          'font-extrabold tracking-wide font-serif leading-relaxed',
          isDarkMode ? 'text-white' : 'text-zinc-950'
        )}
      >
        {showQuoteIcon && <span className="mr-1.5">💡</span>}
        {[...formatted.hanziQuote].map((ch, idx) =>
          itemHanziSet.has(ch) ? (
            <span
              key={idx}
              className={cn(
                'underline decoration-2 underline-offset-4 font-black',
                isDarkMode
                  ? 'text-rose-400 decoration-rose-400/75'
                  : 'text-rose-600 decoration-rose-500/75'
              )}
            >
              {ch}
            </span>
          ) : (
            <React.Fragment key={idx}>{ch}</React.Fragment>
          )
        )}
      </p>

      {/* Pinyin (Always Bold Amber, Extracted Automatically if Embedded) */}
      {formatted.pinyin && (
        <p
          className={cn(
            'text-[11.5px] font-mono font-bold leading-snug tracking-tight',
            isDarkMode ? 'text-amber-300' : 'text-amber-800'
          )}
        >
          {formatted.pinyin}
        </p>
      )}

      {/* Optional Vuk Phonetic if Present in Custom Note */}
      {formatted.vuk && (
        <p
          className={cn(
            'text-[11px] font-mono font-bold leading-snug',
            isDarkMode ? 'text-teal-300' : 'text-teal-800'
          )}
        >
          Vuk: "{formatted.vuk}"
        </p>
      )}

      {/* Distinct Color-Coded, Deduplicated Sections: Serbo-Croatian (Emerald), English (Sky Blue), Notes (Violet) */}
      {formatted.sections.length > 0 && (
        <div className="space-y-1.5 pt-0.5">
          {formatted.sections.map((sec, idx) => {
            if (sec.lang === 'sr') {
              return (
                <p
                  key={`sr-${idx}`}
                  className={cn(
                    'text-[12px] font-bold leading-relaxed',
                    isDarkMode ? 'text-emerald-300' : 'text-emerald-800'
                  )}
                >
                  <span
                    className={cn(
                      'inline-block mr-1.5 font-mono text-[10px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded align-middle',
                      isDarkMode
                        ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/35'
                        : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                    )}
                  >
                    🇭🇷 HR/SR
                  </span>
                  <span className="align-middle">{sec.text}</span>
                </p>
              );
            }

            if (sec.lang === 'en') {
              const badgeLabel =
                sec.label.toLowerCase().includes('literal') ? '🇬🇧 Literal' : '🇬🇧 EN';
              return (
                <p
                  key={`en-${idx}`}
                  className={cn(
                    'text-[12px] font-bold leading-relaxed',
                    isDarkMode ? 'text-sky-300' : 'text-sky-800'
                  )}
                >
                  <span
                    className={cn(
                      'inline-block mr-1.5 font-mono text-[10px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded align-middle',
                      isDarkMode
                        ? 'bg-sky-500/20 text-sky-200 border border-sky-400/35'
                        : 'bg-sky-100 text-sky-900 border border-sky-300'
                    )}
                  >
                    {badgeLabel}
                  </span>
                  <span className="align-middle">{sec.text}</span>
                </p>
              );
            }

            // Cultural / Rhyme & Rhythm Note with bold inline Hanzi & Pinyin highlights
            const tokens = splitInlineRichTokens(sec.text);
            return (
              <p
                key={`note-${idx}`}
                className={cn(
                  'text-[11.5px] font-semibold leading-relaxed',
                  isDarkMode ? 'text-violet-200' : 'text-violet-900'
                )}
              >
                <span
                  className={cn(
                    'inline-block mr-1.5 font-mono text-[10px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded align-middle',
                    isDarkMode
                      ? 'bg-violet-500/20 text-violet-200 border border-violet-400/35'
                      : 'bg-violet-100 text-violet-900 border border-violet-300'
                  )}
                >
                  🎵 {sec.label}
                </span>
                <span className="align-middle">
                  {tokens.map((tok, tIdx) => {
                    if (tok.type === 'hanzi') {
                      return (
                        <strong
                          key={tIdx}
                          className={cn(
                            'font-serif font-black',
                            isDarkMode ? 'text-rose-300' : 'text-rose-700'
                          )}
                        >
                          {tok.value}
                        </strong>
                      );
                    }
                    if (tok.type === 'pinyin') {
                      return (
                        <strong
                          key={tIdx}
                          className={cn(
                            'font-mono font-bold',
                            isDarkMode ? 'text-amber-300' : 'text-amber-800'
                          )}
                        >
                          {tok.value}
                        </strong>
                      );
                    }
                    return <React.Fragment key={tIdx}>{tok.value}</React.Fragment>;
                  })}
                </span>
              </p>
            );
          })}
        </div>
      )}
    </div>
  );
};
