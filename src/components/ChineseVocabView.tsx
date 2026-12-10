import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Volume2, 
  Trophy, 
  BookOpen, 
  Gamepad2, 
  CheckCircle, 
  XCircle, 
  Search, 
  Copy, 
  Check,
  Zap,
  LayoutGrid,
  Wand2,
  Pencil,
  X,
  Save,
  RotateCcw,
  Sparkles,
  GripVertical,
  Trash2,
  RefreshCw,
  MoveLeft,
  MoveRight,
  Plus,
  Layers,
  Sliders,
  ChevronDown,
  Bot,
  Send,
  Loader2,
  BookmarkPlus,
  History,
  Languages,
  Share2
} from 'lucide-react';
import { cn } from '../lib/utils';
import { db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { User } from 'firebase/auth';
import { CHINESE_VOCAB_EXPANDED, VocabItem, getChineseQuoteForItem, type ChineseQuoteResult } from '../data/chineseVocabData';
import { ChineseFlashcardsGame } from './ChineseFlashcardsGame';
import { ChineseDictExplorerModal } from './ChineseDictExplorerModal';
import { buildLinguisticChineseTranslation } from '../lib/chineseTranslatorEngine';
import { ChineseRealLifeExamples } from './ChineseRealLifeExamples';
import { ChineseAiTutorAlice } from './ChineseAiTutorAlice';
import { ChineseQuoteLines } from './ChineseQuoteLines';
import { formatChineseQuoteForDisplay } from '../utils/chineseQuoteFormatter';
import {
  readLocalLanguageProgress,
  syncLanguageProgressOnLogin,
  persistLanguageProgress,
} from '../lib/rpgHeroSystem';

export type { VocabItem };

export interface QuizOptionItem {
  vocabId: string;
  char: string;
  pinyin: string;
  vuk: string;
  translation: string;
  english: string;
  emoji: string;
  categoryLabel?: string;
  radical?: string;
  isCorrect: boolean;
}

export interface QuizQuestionItem {
  vocab: VocabItem;
  options: QuizOptionItem[];
  correctIndex: number;
  questionType: 'meaning' | 'character' | 'listen' | 'pinyin';
}

export interface AiConfigWordItemChinese {
  chinese: string;
  chineseTraditional?: string;
  pinyin: string;
  vuk: string;
  english: string;
  serbian: string;
  emoji: string;
  category?: string;
}

export interface AiConfiguredChineseResult {
  chineseWithEmojis: string;
  chinese: string;
  chineseTraditional?: string;
  pinyin: string;
  vukPhonetic: string;
  serbian: string;
  english: string;
  emojis: string[];
  words: AiConfigWordItemChinese[];
  grammarNote?: string;
  source?: 'claude' | 'gemini' | 'ai' | 'offline-dictionary' | 'offline-dictionary-fallback';
  model?: string;
}


export interface ChineseSolidarityQuote {
  id: string;
  category: 'solidarity' | 'strength' | 'peace' | 'short';
  categoryLabel: string;
  categoryEmoji: string;
  english: string;
  chinese: string;
  chineseTraditional: string;
  chineseWithEmojis: string;
  pinyin: string;
  vukPhonetic: string;
  serbian: string;
  emojis: string[];
  words: AiConfigWordItemChinese[];
  grammarNote: string;
}

export const CHINESE_SOLIDARITY_QUOTES: ChineseSolidarityQuote[] = [
  // 1. General Solidarity & Letting Them Know They Aren't Alone
  {
    id: 'zh-sol-1',
    category: 'solidarity',
    categoryLabel: 'Solidarnost & Prijateljstvo',
    categoryEmoji: '🤝',
    english: "Just a reminder that you have friends all over the world. We see you, we care about you, and you are never alone.",
    chinese: "只愿提醒你，世界各地都有你的朋友。我们看见你，我们在乎你，你从来不是孤单一人。",
    chineseTraditional: "只願提醒你，世界各地都有你的朋友。我們看見你，我們在乎你，你從來不是孤單一人。",
    chineseWithEmojis: "只愿提醒你，世界各地都有你的朋友。我们看见你，我们在乎你，你从来不是孤单一人。🌍🤝❤️",
    pinyin: "Zhǐ yuàn tíxǐng nǐ, shìjiè gèdì dōu yǒu nǐ de péngyǒu. Wǒmen kànjiàn nǐ, wǒmen zàihu nǐ, nǐ cónglái bùshì gūdān yīrén.",
    vukPhonetic: "Dži jüan tihing ni, ši-đie ge-di dou jou ni de peng-jou. Vo-men kan-đien ni, vo-men caj-hu ni, ni cong-laj bu-ši gu-dan ji-žen.",
    serbian: "Samo podsetnik da imaš prijatelje širom sveta. Vidimo te, brinemo o tebi, i nikada nisi sam.",
    emojis: ["🌍", "🤝", "❤️"],
    words: [
      { chinese: "提醒", pinyin: "tíxǐng", vuk: "ti-hing", english: "remind", serbian: "podsetnik", emoji: "📝", category: "verb" },
      { chinese: "朋友", pinyin: "péngyǒu", vuk: "peng-jou", english: "friends", serbian: "prijatelji", emoji: "🤝", category: "noun" },
      { chinese: "世界各地", pinyin: "shìjiè gèdì", vuk: "ši-đie ge-di", english: "all over the world", serbian: "širom sveta", emoji: "🌍", category: "noun" },
      { chinese: "在乎", pinyin: "zàihu", vuk: "caj-hu", english: "care about", serbian: "brinemo o", emoji: "❤️", category: "verb" },
      { chinese: "孤单", pinyin: "gūdān", vuk: "gu-dan", english: "alone", serbian: "sam", emoji: "👤", category: "adjective" }
    ],
    grammarNote: "Fraza 'cónglái bùshì' (从来不是) znači 'nikada nisi bio' i unosi snažan ton utehe i poverenja."
  },
  {
    id: 'zh-sol-2',
    category: 'solidarity',
    categoryLabel: 'Solidarnost & Prijateljstvo',
    categoryEmoji: '🌐',
    english: "No matter the distance, please know we stand with you in unwavering solidarity and love.",
    chinese: "无论相隔多远，请知道我们以坚定不移的团结与爱同你站在一起。",
    chineseTraditional: "無論相隔多遠，請知道我們以堅定不移的團結與愛同你站在一apply。",
    chineseWithEmojis: "无论相隔多远，请知道我们以坚定不移的团结与爱同你站在一起。🌐💪💖",
    pinyin: "Wúlùn xiānggé duō yuǎn, qǐng zhīdào wǒmen yǐ jiāndìng bùyí de tuánjié yǔ ài tóng nǐ zhàn zài yīqǐ.",
    vukPhonetic: "Vu-lun sjang-ge duo jüan, ćing dži-dao vo-men ji đjen-ding bu-ji de tuan-đie jü aj tung ni džan caj ji-ći.",
    serbian: "Bez obzira na udaljenost, molimo te znaj da stojimo uz tebe u nepokolebljivoj solidarnosti i ljubavi.",
    emojis: ["🌐", "💪", "💖"],
    words: [
      { chinese: "无论", pinyin: "wúlùn", vuk: "vu-lun", english: "no matter", serbian: "bez obzira", emoji: "🌐", category: "particle" },
      { chinese: "相隔", pinyin: "xiānggé", vuk: "sjang-ge", english: "distance / separated", serbian: "udaljenost", emoji: "📏", category: "verb" },
      { chinese: "坚定不移", pinyin: "jiāndìng bùyí", vuk: "đjen-ding bu-ji", english: "unwavering", serbian: "nepokolebljiv", emoji: "🏔️", category: "chengyu" },
      { chinese: "团结", pinyin: "tuánjié", vuk: "tuan-đie", english: "solidarity", serbian: "solidarnost", emoji: "💪", category: "noun" },
      { chinese: "爱", pinyin: "ài", vuk: "aj", english: "love", serbian: "ljubav", emoji: "💖", category: "noun" }
    ],
    grammarNote: "Čuveni kineski idiom (成语) 'jiāndìng bùyí' (坚定不移) označava nepokolebljivost koja se ne može poljuljati."
  },
  {
    id: 'zh-sol-3',
    category: 'solidarity',
    categoryLabel: 'Solidarnost & Prijateljstvo',
    categoryEmoji: '👨‍👩‍👧‍👦',
    english: "Thinking of you and your family today. People around the globe are holding you in their hearts.",
    chinese: "今天牵挂着你与你的家人。全世界的人都把你们装在心中。",
    chineseTraditional: "今天牽掛著你與你的家人。全世界的人都把你們裝在心中。",
    chineseWithEmojis: "今天牵挂着你与你的家人。全世界的人都把你们装在心中。👨‍👩‍👧‍👦🌎🕊️",
    pinyin: "Jīntiān qiānguà zhe nǐ yǔ nǐ de jiārén. Quán shìjiè de rén dōu bǎ nǐmen zhuāng zài xīnzhōng.",
    vukPhonetic: "Đin-tjen ćjen-gua dže ni jü ni de đja-žen. Ćüan ši-đie de žen dou ba ni-men džuang caj sin-džung.",
    serbian: "Mislimo na tebe i tvoju porodicu danas. Ljudi širom sveta vas drže u svojim srcima.",
    emojis: ["👨‍👩‍👧‍👦", "🌎", "🕊️"],
    words: [
      { chinese: "今天", pinyin: "jīntiān", vuk: "đin-tjen", english: "today", serbian: "danas", emoji: "📅", category: "noun" },
      { chinese: "牵挂", pinyin: "qiānguà", vuk: "ćjen-gua", english: "hold in heart / care", serbian: "brinuti / misliti na", emoji: "💭", category: "verb" },
      { chinese: "家人", pinyin: "jiārén", vuk: "đja-žen", english: "family", serbian: "porodica", emoji: "👨‍👩‍👧‍👦", category: "noun" },
      { chinese: "全世界", pinyin: "quán shìjiè", vuk: "ćüan ši-đie", english: "whole world", serbian: "ceo svet", emoji: "🌎", category: "noun" },
      { chinese: "心中", pinyin: "xīnzhōng", vuk: "sin-džung", english: "in hearts", serbian: "u srcu", emoji: "❤️", category: "noun" }
    ],
    grammarNote: "Rečca 'zhe' (着) označava trajno stanje brige i posvećenosti u kineskom jeziku."
  },
  {
    id: 'zh-sol-4',
    category: 'solidarity',
    categoryLabel: 'Solidarnost & Prijateljstvo',
    categoryEmoji: '🫂',
    english: "You don't have to carry the heavy days alone. We are sending you so much support and warmth from afar.",
    chinese: "你不必独自承受沉重艰难的日子。我们从远方为你送去无数的支持与温暖。",
    chineseTraditional: "你不必獨自承受沉重艱難的日子。我們從遠方為你送去無數的支持與溫暖。",
    chineseWithEmojis: "你不必独自承受沉重艰难的日子。我们从远方为你送去无数的支持与温暖。🫂☀️🛡️",
    pinyin: "Nǐ bùbì dúzì chéngshòu chénzhòng jiānnán de rìzi. Wǒmen cóng yuǎnfāng wèi nǐ sòng qù wúshù de zhīchí yǔ wēnnuǎn.",
    vukPhonetic: "Ni bu-bi du-ci čeng-šou čen-džung đjen-nan de ži-ci. Vo-men cung jüan-fang vej ni sung ćü vu-šu de dži-či jü ven-nuan.",
    serbian: "Ne moraš sam nositi teške dane. Šaljemo ti toliko podrške i topline iz daljine.",
    emojis: ["🫂", "☀️", "🛡️"],
    words: [
      { chinese: "不必", pinyin: "bùbì", vuk: "bu-bi", english: "need not", serbian: "ne moraš", emoji: "🛡️", category: "adverb" },
      { chinese: "独自", pinyin: "dúzì", vuk: "du-ci", english: "alone", serbian: "sam", emoji: "👤", category: "adverb" },
      { chinese: "承受", pinyin: "chéngshòu", vuk: "čeng-šou", english: "bear / endure", serbian: "nositi / podnositi", emoji: "⚖️", category: "verb" },
      { chinese: "远方", pinyin: "yuǎnfāng", vuk: "jüan-fang", english: "afar / distant", serbian: "iz daljine", emoji: "🌄", category: "noun" },
      { chinese: "温暖", pinyin: "wēnnuǎn", vuk: "ven-nuan", english: "warmth", serbian: "toplina", emoji: "☀️", category: "noun" }
    ],
    grammarNote: "Struktura 'wèi nǐ sòng qù' (为你送去) označava radnju usmerenu na dobrobit primaoca."
  },

  // 2. Acknowledging Their Strength & Resilience
  {
    id: 'zh-sol-5',
    category: 'strength',
    categoryLabel: 'Snaga & Nesalomivost',
    categoryEmoji: '🦁',
    english: "The strength and resilience of the Israeli people never cease to inspire me. Sending you so much love and support.",
    chinese: "非凡的坚韧与力量总能深深启发人心。为你送去满满的爱与支持。",
    chineseTraditional: "非凡的堅韌與力量總能深深啟發人心。為你送去滿滿的愛與支持。",
    chineseWithEmojis: "非凡的坚韧与力量总能深深启发人心。为你送去满满的爱与支持。🦁✨💪",
    pinyin: "Fēifán de jiānrèn yǔ lìliàng zǒng néng shēnshēn qǐfā rénxīn. Wèi nǐ sòng qù mǎnmǎn de ài yǔ zhīchí.",
    vukPhonetic: "Fej-fan de đjen-žen jü li-ljang cung neng šen-šen ći-fa žen-sin. Vej ni sung ćü man-man de aj jü dži-či.",
    serbian: "Neverovatna snaga i otpornost uvek iznova inspirišu. Šaljem vam pregršt ljubavi i podrške.",
    emojis: ["🦁", "✨", "💪"],
    words: [
      { chinese: "坚韧", pinyin: "jiānrèn", vuk: "đjen-žen", english: "resilience", serbian: "otpornost", emoji: "🦁", category: "noun" },
      { chinese: "力量", pinyin: "lìliàng", vuk: "li-ljang", english: "strength", serbian: "snaga", emoji: "💪", category: "noun" },
      { chinese: "启发", pinyin: "qǐfā", vuk: "ći-fa", english: "inspire", serbian: "inspiracija", emoji: "✨", category: "verb" },
      { chinese: "支持", pinyin: "zhīchí", vuk: "dži-či", english: "support", serbian: "podrška", emoji: "🤝", category: "noun" }
    ],
    grammarNote: "Reč 'jiānrèn' (坚韧) je filozofski ideal nesalomive fleksibilnosti bambusa na jakom vetru."
  },
  {
    id: 'zh-sol-6',
    category: 'strength',
    categoryLabel: 'Snaga & Nesalomivost',
    categoryEmoji: '🛡️',
    english: "Your courage in difficult times is incredible, but you shouldn't have to be strong all the time. We are standing right here with you.",
    chinese: "在逆境中的勇气令人钦佩，但你不必时刻都保持坚强。我们就站在这里与你同行。",
    chineseTraditional: "在逆境中的勇氣令人欽佩，但你不必時刻都保持堅強。我們就站在這裡與你同行。",
    chineseWithEmojis: "在逆境中的勇气令人钦佩，但你不必时刻都保持坚强。我们就站在这里与你同行。🛡️🤍🤝",
    pinyin: "Zài nìjìng zhōng de yǒngqì lìng rén qīnpèi, dàn nǐ bùbì shíkè dōu bǎochí jiānqiáng. Wǒmen jiù zhàn zài zhèlǐ yǔ nǐ tóngxíng.",
    vukPhonetic: "Caj ni-đing džung de jung-ći ling žen ćin-pej, dan ni bu-bi ši-ke dou bao-či đjen-ćjang. Vo-men đju džan caj dže-li jü ni tung-sing.",
    serbian: "Tvoja hrabrost u teškim trenucima je neverovatna, ali ne moraš stalno biti jak. Stojimo upravo ovde uz tebe.",
    emojis: ["🛡️", "🤍", "🤝"],
    words: [
      { chinese: "逆境", pinyin: "nìjìng", vuk: "ni-đing", english: "adversity", serbian: "nedaća / teška vremena", emoji: "🧗", category: "noun" },
      { chinese: "勇气", pinyin: "yǒngqì", vuk: "jung-ći", english: "courage", serbian: "hrabrost", emoji: "🦁", category: "noun" },
      { chinese: "坚强", pinyin: "jiānqiáng", vuk: "đjen-ćjang", english: "strong", serbian: "snažan / čvrst", emoji: "💪", category: "adjective" },
      { chinese: "同行", pinyin: "tóngxíng", vuk: "tung-sing", english: "walk together", serbian: "koračati zajedno", emoji: "🤝", category: "verb" }
    ],
    grammarNote: "Reč 'nìjìng' (逆境) označava plovidbu protiv surove struje — suprotno od lagodnih vremena."
  },
  {
    id: 'zh-sol-7',
    category: 'strength',
    categoryLabel: 'Snaga & Nesalomivost',
    categoryEmoji: '🔥',
    english: "Through every challenge, your spirit shines bright. Sending you strength and a reminder that the world is cheering you on.",
    chinese: "历经每一次挑战，你的精神都璀璨闪耀。为你传递力量，全世界都在为你喝彩。",
    chineseTraditional: "歷經每一次挑戰，你的精神都璀璨閃耀。為你傳遞力量，全世界都在為你喝彩。",
    chineseWithEmojis: "历经每一次挑战，你的精神都璀璨闪耀。为你传递力量，全世界都在为你喝彩。✨🔥🌟",
    pinyin: "Lìjīng měi yī cì tiǎozhàn, nǐ de jīngshén dōu cuǐcàn shǎnyào. Wèi nǐ chuándì lìliàng, quán shìjiè dōu zài wèi nǐ hècǎi.",
    vukPhonetic: "Li-đing mej ji ci tjao-džan, ni de đing-šen dou cuej-can šan-jao. Vej ni čuan-di li-ljang, ćüan ši-đie dou caj vej ni he-caj.",
    serbian: "Kroz svaki izazov, tvoj duh blista. Šaljem ti snagu i podsetnik da te ceo svet bodri.",
    emojis: ["✨", "🔥", "🌟"],
    words: [
      { chinese: "挑战", pinyin: "tiǎozhàn", vuk: "tjao-džan", english: "challenge", serbian: "izazov", emoji: "🧗", category: "noun" },
      { chinese: "精神", pinyin: "jīngshén", vuk: "đing-šen", english: "spirit", serbian: "duh", emoji: "✨", category: "noun" },
      { chinese: "闪耀", pinyin: "shǎnyào", vuk: "šan-jao", english: "shine bright", serbian: "blistati", emoji: "🌟", category: "verb" },
      { chinese: "喝彩", pinyin: "hècǎi", vuk: "he-caj", english: "cheer on", serbian: "bodriti / aplaudirati", emoji: "👏", category: "verb" }
    ],
    grammarNote: "Predivni izraz 'cuǐcàn shǎnyào' (璀璨闪耀) označava sjaj dragog kamenja koji prkosi noći."
  },

  // 3. Focusing on Peace, Safety, & Hope
  {
    id: 'zh-sol-8',
    category: 'peace',
    categoryLabel: 'Mir & Nada',
    categoryEmoji: '🕊️',
    english: "Praying for peace, safety, and brighter days ahead for you and all of Israel.",
    chinese: "祈愿平安、康宁与更明朗美好的日子降临在你身边。",
    chineseTraditional: "祈願平安、康寧與更明朗美好的日子降臨在你身邊。",
    chineseWithEmojis: "祈愿平安、康宁与更明朗美好的日子降临在你身边。🕊️🙏☀️",
    pinyin: "Qíyuàn píng'ān, kāngníng yǔ gèng mínglǎng měihǎo de rìzi jiànglín zài nǐ shēnbiān.",
    vukPhonetic: "Ći-jüan ping-an, kang-ning jü geng ming-lang mej-hao de ži-ci đjang-lin caj ni šen-bjien.",
    serbian: "Molimo se za mir, sigurnost i vedrije dane pred vama.",
    emojis: ["🕊️", "🙏", "☀️"],
    words: [
      { chinese: "祈愿", pinyin: "qíyuàn", vuk: "ći-jüan", english: "pray / wish", serbian: "moliti se / želeti", emoji: "🙏", category: "verb" },
      { chinese: "平安", pinyin: "píng'ān", vuk: "ping-an", english: "peace & safety", serbian: "mir i sigurnost", emoji: "🕊️", category: "noun" },
      { chinese: "康宁", pinyin: "kāngníng", vuk: "kang-ning", english: "health & serenity", serbian: "blagostanje i spokoj", emoji: "🌿", category: "noun" },
      { chinese: "明朗", pinyin: "mínglǎng", vuk: "ming-lang", english: "bright / sunny", serbian: "vedar / svetao", emoji: "☀️", category: "adjective" }
    ],
    grammarNote: "Kineski pojam 'píng'ān' (平安) obuhvata mir spolja i spokoj iznutra."
  },
  {
    id: 'zh-sol-9',
    category: 'peace',
    categoryLabel: 'Mir & Nada',
    categoryEmoji: '🌿',
    english: "Wishing you and your loved ones quiet, peaceful days. We are keeping you in our thoughts always.",
    chinese: "愿你与挚爱之人享有静谧安宁的时光。你们永远在我们心中。",
    chineseTraditional: "願你與摯愛之人享有靜謐安寧的時光。你們永遠在我們心中。",
    chineseWithEmojis: "愿你与挚爱之人享有静谧安宁的时光。你们永远在我们心中。🌿🕯️🤍",
    pinyin: "Yuàn nǐ yǔ zhì'ài zhī rén xiǎngyǒu jìngmì ānníng de shíguāng. Nǐmen yǒngyuǎn zài wǒmen xīnzhōng.",
    vukPhonetic: "Jüan ni jü dži-aj dži žen sjang-jou đing-mi an-ning de ši-guang. Ni-men jung-jüan caj vo-men sin-džung.",
    serbian: "Želim tebi i tvojim najmilijima mirne i tihe dane. Uvek ste u našim mislima.",
    emojis: ["🌿", "🕯️", "🤍"],
    words: [
      { chinese: "挚爱", pinyin: "zhì'ài", vuk: "dži-aj", english: "beloved", serbian: "najdraži", emoji: "💖", category: "noun" },
      { chinese: "静谧", pinyin: "jìngmì", vuk: "đing-mi", english: "quiet / tranquil", serbian: "tih i miran", emoji: "🤫", category: "adjective" },
      { chinese: "安宁", pinyin: "ānníng", vuk: "an-ning", english: "serene / peaceful", serbian: "spokojan", emoji: "🌿", category: "noun" },
      { chinese: "时光", pinyin: "shíguāng", vuk: "ši-guang", english: "time / days", serbian: "vreme / dani", emoji: "⏳", category: "noun" }
    ],
    grammarNote: "Književna reč 'zhì'ài zhī rén' (挚爱之人) označava najdraže, najbliže ljude vašeg srca."
  },
  {
    id: 'zh-sol-10',
    category: 'peace',
    categoryLabel: 'Mir & Nada',
    categoryEmoji: '🌍',
    english: "May safety and peace surround you soon. Until then, know that there is a global community wishing you well.",
    chinese: "愿平安与安宁早日环绕着你。请知道全球社区都在为你真诚祝福。",
    chineseTraditional: "願平安與安寧早日環繞著你。請知道全球社區都在為你真誠祝福。",
    chineseWithEmojis: "愿平安与安宁早日环绕着你。请知道全球社区都在为你真诚祝福。🕊️🛡️🌍",
    pinyin: "Yuàn píng'ān yǔ ānníng zǎorì huánrào zhe nǐ. Qǐng zhīdào quánqiú shèqū dōu zài wèi nǐ zhēnchéng zhùfú.",
    vukPhonetic: "Jüan ping-an jü an-ning zao-ži huan-rao dže ni. Ćing dži-dao ćüan-ćju še-ćü dou caj vej ni džen-čeng džu-fu.",
    serbian: "Neka te mir i bezbednost uskoro obgrle. Do tada, znaj da postoji globalna zajednica koja ti želi samo dobro.",
    emojis: ["🕊️", "🛡️", "🌍"],
    words: [
      { chinese: "早日", pinyin: "zǎorì", vuk: "zao-ži", english: "soon / early date", serbian: "uskoro", emoji: "🌅", category: "adverb" },
      { chinese: "环绕", pinyin: "huánrào", vuk: "huan-rao", english: "surround / embrace", serbian: "okružiti / obgrliti", emoji: "🛡️", category: "verb" },
      { chinese: "全球", pinyin: "quánqiú", vuk: "ćüan-ćju", english: "global", serbian: "globalni", emoji: "🌍", category: "adjective" },
      { chinese: "祝福", pinyin: "zhùfú", vuk: "džu-fu", english: "blessings", serbian: "blagoslovi", emoji: "✨", category: "noun" }
    ],
    grammarNote: "Glagol 'huánrào' (环绕) opisuje zaštitnički krug bezbednosti i mira oko čoveka."
  },
  {
    id: 'zh-sol-11',
    category: 'peace',
    categoryLabel: 'Mir & Nada',
    categoryEmoji: '🌱',
    english: "Holding on to hope for a peaceful future, and holding you in my heart until we get there.",
    chinese: "抱持对和平未来的坚定希望，并在抵达那一天前将你珍藏于心。",
    chineseTraditional: "抱持對和平未來的堅定希望，並在抵達那一天前將你珍藏於心。",
    chineseWithEmojis: "抱持对和平未来的坚定希望，并在抵达那一天前将你珍藏于心。🌱💖🕊️",
    pinyin: "Bàochí duì hépíng wèilái de jiāndìng xīwàng, bìng zài dǐdá nà yītiān qián jiāng nǐ zhēncáng yú xīn.",
    vukPhonetic: "Bao-či duej he-ping vej-laj de đjen-ding si-vang, bing caj di-da na ji-tjen ćjen đjang ni džen-cang jü sin.",
    serbian: "Držim se nade u mirnu budućnost i nosim te u srcu dok tamo ne stignemo.",
    emojis: ["🌱", "💖", "🕊️"],
    words: [
      { chinese: "抱持", pinyin: "bàochí", vuk: "bao-či", english: "hold onto / cherish", serbian: "držati se nade", emoji: "🤝", category: "verb" },
      { chinese: "未来", pinyin: "wèilái", vuk: "vej-laj", english: "future", serbian: "budućnost", emoji: "🌱", category: "noun" },
      { chinese: "希望", pinyin: "xīwàng", vuk: "si-vang", english: "hope", serbian: "nada", emoji: "🌟", category: "noun" },
      { chinese: "珍藏", pinyin: "zhēncáng", vuk: "džen-cang", english: "treasure in heart", serbian: "čuvati kao dragocenost", emoji: "💎", category: "verb" }
    ],
    grammarNote: "Reč 'zhēncáng' (珍藏) znači čuvati nešto u duši kao najveće dragoceno blago."
  },

  // 4. Short & Heartfelt
  {
    id: 'zh-sol-12',
    category: 'short',
    categoryLabel: 'Kratke & Iskrene Poruke',
    categoryEmoji: '✨',
    english: "Sending love, light, and unwavering support your way.",
    chinese: "向你送去爱、光明与坚定不移的支持。",
    chineseTraditional: "向你送去愛、光明與堅定不移的支持。",
    chineseWithEmojis: "向你送去爱、光明与坚定不移的支持。✨💖🕯️",
    pinyin: "Xiàng nǐ sòng qù ài, guāngmíng yǔ jiāndìng bùyí de zhīchí.",
    vukPhonetic: "Sjang ni sung ćü aj, guang-ming jü đjen-ding bu-ji de dži-či.",
    serbian: "Šaljem ti ljubav, svetlost i nepokolebljivu podršku.",
    emojis: ["✨", "💖", "🕯️"],
    words: [
      { chinese: "光明", pinyin: "guāngmíng", vuk: "guang-ming", english: "light", serbian: "svetlost", emoji: "🕯️", category: "noun" },
      { chinese: "支持", pinyin: "zhīchí", vuk: "dži-či", english: "support", serbian: "podrška", emoji: "🤝", category: "noun" }
    ],
    grammarNote: "Reč 'guāngmíng' (光明) se u istočnoj filozofiji koristi kao simbol nade i vrline."
  },
  {
    id: 'zh-sol-13',
    category: 'short',
    categoryLabel: 'Kratke & Iskrene Poruke',
    categoryEmoji: '💙',
    english: "You are always in our thoughts. We stand with you.",
    chinese: "你永远在我们的思念之中。我们与你坚定站在一起。",
    chineseTraditional: "你永遠在我們的思念之中。我們與你堅定站在一apply。",
    chineseWithEmojis: "你永远在我们的思念之中。我们与你坚定站在一起。🤝💭💙",
    pinyin: "Nǐ yǒngyuǎn zài wǒmen de sīniàn zhī zhōng. Wǒmen yǔ nǐ jiāndìng zhàn zài yīqǐ.",
    vukPhonetic: "Ni jung-jüan caj vo-men de si-njen dži džung. Vo-men jü ni đjen-ding džan caj ji-ći.",
    serbian: "Uvek si u našim mislima. Stojimo uz tebe.",
    emojis: ["🤝", "💭", "💙"],
    words: [
      { chinese: "永远", pinyin: "yǒngyuǎn", vuk: "jung-jüan", english: "always / forever", serbian: "uvek", emoji: "⏳", category: "adverb" },
      { chinese: "思念", pinyin: "sīniàn", vuk: "si-njen", english: "thoughts", serbian: "misli / sećanje", emoji: "💭", category: "noun" },
      { chinese: "站在一起", pinyin: "zhàn zài yīqǐ", vuk: "džan caj ji-ći", english: "stand together", serbian: "stajati zajedno", emoji: "🤝", category: "expression" }
    ],
    grammarNote: "Izraz 'zhàn zài yīqǐ' (站在一起) izražava nepodeljeno savezništvo i solidarnost."
  },
  {
    id: 'zh-sol-14',
    category: 'short',
    categoryLabel: 'Kratke & Iskrene Poruke',
    categoryEmoji: '❤️',
    english: "Holding you in my heart. Stay safe and know you are loved.",
    chinese: "将你珍藏在心底。请保持平安，切知你被深深关爱着。",
    chineseTraditional: "將你珍藏在心底。請保持平安，切知你被深深關愛著。",
    chineseWithEmojis: "将你珍藏在心底。请保持平安，切知你被深深关爱着。❤️🛡️✨",
    pinyin: "Jiāng nǐ zhēncáng zài xīndǐ. Qǐng bǎochí píng'ān, qiè zhī nǐ bèi shēnshēn guān'ài zhe.",
    vukPhonetic: "Đjang ni džen-cang caj sin-di. Ćing bao-či ping-an, ćie dži ni bej šen-šen guan-aj dže.",
    serbian: "Nosim te u srcu. Čuvaj se i znaj da si voljen.",
    emojis: ["❤️", "🛡️", "✨"],
    words: [
      { chinese: "心底", pinyin: "xīndǐ", vuk: "sin-di", english: "bottom of heart", serbian: "dno srca", emoji: "💖", category: "noun" },
      { chinese: "保持", pinyin: "bǎochí", vuk: "bao-či", english: "maintain / stay", serbian: "ostati / sačuvati", emoji: "🛡️", category: "verb" },
      { chinese: "平安", pinyin: "píng'ān", vuk: "ping-an", english: "safe / peace", serbian: "bezbedan", emoji: "🕊️", category: "noun" },
      { chinese: "关爱", pinyin: "guān'ài", vuk: "guan-aj", english: "cared for", serbian: "voljen", emoji: "❤️", category: "verb" }
    ],
    grammarNote: "Kombinacija 'xīndǐ' (心底) označava najdublju i najčistiju iskrenost."
  },
  {
    id: 'zh-sol-15',
    category: 'short',
    categoryLabel: 'Kratke & Iskrene Poruke',
    categoryEmoji: '🫂',
    english: "Sending a virtual hug across the miles. We are with you.",
    chinese: "跨越千山万水为你送上一个温暖的拥抱。我们与你同在。",
    chineseTraditional: "跨越千山萬水為你送上一個溫暖的擁抱。我們與你同在。",
    chineseWithEmojis: "跨越千山万水为你送上一个温暖的拥抱。我们与你同在。🫂💙🌍",
    pinyin: "Kuàyuè qiān shān wàn shuǐ wèi nǐ sòng shàng yīgè wēnnuǎn de yōngbào. Wǒmen yǔ nǐ tóng zài.",
    vukPhonetic: "Kua-jüe ćjen šan van šuej vej ni sung šang ji-ge ven-nuan de jung-bao. Vo-men jü ni tung caj.",
    serbian: "Šaljemo virtuelni zagrljaj preko hiljadu milja. Sa tobom smo.",
    emojis: ["🫂", "💙", "🌍"],
    words: [
      { chinese: "跨越", pinyin: "kuàyuè", vuk: "kua-jüe", english: "cross over", serbian: "preći preko", emoji: "🌉", category: "verb" },
      { chinese: "千山万水", pinyin: "qiān shān wàn shuǐ", vuk: "ćjen šan van šuej", english: "thousands of miles", serbian: "preko svih daljina", emoji: "⛰️", category: "chengyu" },
      { chinese: "拥抱", pinyin: "yōngbào", vuk: "jung-bao", english: "hug", serbian: "zagrljaj", emoji: "🫂", category: "noun" },
      { chinese: "同在", pinyin: "tóng zài", vuk: "tung caj", english: "with you", serbian: "sa tobom", emoji: "🤝", category: "expression" }
    ],
    grammarNote: "Poezija 'qiān shān wàn shuǐ' (千山万水) je bezvremeni izraz za prevazilaženje geografske distance."
  }
];

export const CHINESE_AI_PRESET_SENTENCES = [
  { en: "Just a reminder that you have friends all over the world. You are never alone.", emojis: "🌍🤝❤️" },
  { en: "No matter the distance, we stand with you in unwavering solidarity and love.", emojis: "🌐💪💖" },
  { en: "The strength and resilience of the Israeli people never cease to inspire me.", emojis: "🦁✨💪" },
  { en: "Praying for peace, safety, and brighter days ahead for you.", emojis: "🕊️🙏☀️" },
  { en: "You are always in our thoughts. We stand with you.", emojis: "🤝💭💙" },
  { en: "Sending a virtual hug across the miles. We are with you.", emojis: "🫂💙🌍" },
  { en: "Peace and wisdom are true strength.", emojis: "🕊️🧠✨" },
  { en: "Good morning, wishing you a wonderful and peaceful day!", emojis: "☀️🌅☕" },
  { en: "I love peace, truth and freedom.", emojis: "❤️🕊️⚖️" },
  { en: "Never give up, keep going forward with courage!", emojis: "🚀💪🔥" }
];

export interface ChinesePinyinItem {
  id: string;
  pinyin: string;
  name: string;
  vuk: string;
  english: string;
  exampleChar: string;
  examplePinyin: string;
  exampleSr: string;
  exampleEn: string;
}

export interface ChineseRadicalItem {
  id: string;
  char: string;
  pinyin: string;
  vuk: string;
  nameSr: string;
  meaningSr: string;
  meaningEn: string;
  strokes: number;
  exampleWord: string;
}

export const CHINESE_PINYIN_INITIALS: ChinesePinyinItem[] = [
  { id: 'zh-p-1', pinyin: 'b', name: 'B (Inicijal)', vuk: 'B (nerasprsnuto B, meko B ako u BA)', english: 'Unaspirated P (sounds like B in Boy)', exampleChar: '爸爸', examplePinyin: 'bàba', exampleSr: 'Otac', exampleEn: 'Father' },
  { id: 'zh-p-2', pinyin: 'p', name: 'P (Inicijal)', vuk: 'P (rasprsnuto P sa vazduhom jako P)', english: 'Aspirated P (strong puff of air)', exampleChar: '朋友', examplePinyin: 'péngyou', exampleSr: 'Prijatelj', exampleEn: 'Friend' },
  { id: 'zh-p-3', pinyin: 'm', name: 'M (Inicijal)', vuk: 'M (nosno M kao u MAMA)', english: 'M (as in Mother)', exampleChar: '妈妈', examplePinyin: 'māma', exampleSr: 'Majka', exampleEn: 'Mother' },
  { id: 'zh-p-4', pinyin: 'f', name: 'F (Inicijal)', vuk: 'F (zubno F kao u FOKA)', english: 'F (as in Fish)', exampleChar: '风', examplePinyin: 'fēng', exampleSr: 'Vetar', exampleEn: 'Wind' },
  { id: 'zh-p-5', pinyin: 'd', name: 'D (Inicijal)', vuk: 'D (nerasprsnuto D kao u DEDA)', english: 'Unaspirated T (sounds like D in Door)', exampleChar: '大', examplePinyin: 'dà', exampleSr: 'Veliko', exampleEn: 'Big' },
  { id: 'zh-p-6', pinyin: 't', name: 'T (Inicijal)', vuk: 'T (rasprsnuto T sa vazduhom)', english: 'Aspirated T (strong puff of air)', exampleChar: '天', examplePinyin: 'tiān', exampleSr: 'Nebo / Dan', exampleEn: 'Sky / Day' },
  { id: 'zh-p-7', pinyin: 'n', name: 'N (Inicijal)', vuk: 'N (nosno N kao u NOS)', english: 'N (as in Night)', exampleChar: '你', examplePinyin: 'nǐ', exampleSr: 'Ti', exampleEn: 'You' },
  { id: 'zh-p-8', pinyin: 'l', name: 'L (Inicijal)', vuk: 'L (jasno L kao u LALA)', english: 'L (as in Love)', exampleChar: '龙', examplePinyin: 'lóng', exampleSr: 'Zmaj', exampleEn: 'Dragon' },
  { id: 'zh-p-9', pinyin: 'g', name: 'G (Inicijal)', vuk: 'G (nerasprsnuto K, kao tvrdo G u GRAD)', english: 'Unaspirated K (sounds like G in Go)', exampleChar: '高', examplePinyin: 'gāo', exampleSr: 'Visoko', exampleEn: 'High' },
  { id: 'zh-p-10', pinyin: 'k', name: 'K (Inicijal)', vuk: 'K (rasprsnuto K sa hukanjem)', english: 'Aspirated K (strong puff of air)', exampleChar: '开', examplePinyin: 'kāi', exampleSr: 'Otvoriti', exampleEn: 'Open' },
  { id: 'zh-p-11', pinyin: 'h', name: 'H (Inicijal)', vuk: 'H (grleno H kao u HLEB)', english: 'H (as in House)', exampleChar: '好', examplePinyin: 'hǎo', exampleSr: 'Dobro', exampleEn: 'Good' },
  { id: 'zh-p-12', pinyin: 'j', name: 'J (Inicijal)', vuk: 'Đ (meko sliveno Đ/Ć kao u ĐORĐE)', english: 'Soft J/Gy (like J in Jeep)', exampleChar: '家', examplePinyin: 'jiā', exampleSr: 'Dom / Porodica', exampleEn: 'Home / Family' },
  { id: 'zh-p-13', pinyin: 'q', name: 'Q (Inicijal)', vuk: 'Ć (meko rasprsnuto Ć sa vazduhom)', english: 'Aspirated Ch/Ts (like Ch in Cheap)', exampleChar: '七', examplePinyin: 'qī', exampleSr: 'Sedam', exampleEn: 'Seven' },
  { id: 'zh-p-14', pinyin: 'x', name: 'X (Inicijal)', vuk: 'Ś / Š (meko šuštavo Š/Ś)', english: 'Soft Sh (like Hs or Sh in Sheep)', exampleChar: '心', examplePinyin: 'xīn', exampleSr: 'Srce / Um', exampleEn: 'Heart' },
  { id: 'zh-p-15', pinyin: 'zh', name: 'ZH (Inicijal)', vuk: 'DŽ (tvrdo retrofleksno DŽ kao u DŽUNGLE)', english: 'Retroflex Dzh (like J in Jam)', exampleChar: '中', examplePinyin: 'zhōng', exampleSr: 'Centar / Kina', exampleEn: 'Middle / China' },
  { id: 'zh-p-16', pinyin: 'ch', name: 'CH (Inicijal)', vuk: 'Č (tvrdo retrofleksno Č sa vazduhom)', english: 'Retroflex Ch (like Ch in Church)', exampleChar: '茶', examplePinyin: 'chá', exampleSr: 'Čaj', exampleEn: 'Tea' },
  { id: 'zh-p-17', pinyin: 'sh', name: 'SH (Inicijal)', vuk: 'Š (tvrdo retrofleksno Š ako u ŠUMA)', english: 'Retroflex Sh (like Sh in Shoe)', exampleChar: '水', examplePinyin: 'shuǐ', exampleSr: 'Voda', exampleEn: 'Water' },
  { id: 'zh-p-18', pinyin: 'r', name: 'R (Inicijal)', vuk: 'Ž / R (retrofleksno meko Ž/R)', english: 'Retroflex R (like R in Rain or Zh in Vision)', exampleChar: '人', examplePinyin: 'rén', exampleSr: 'Čovek', exampleEn: 'Person' },
  { id: 'zh-p-19', pinyin: 'z', name: 'Z (Inicijal)', vuk: 'DZ / C (sliveno nerasprsnuto DZ kao u C)', english: 'Unaspirated Ts (like Dz in Kids)', exampleChar: '走', examplePinyin: 'zǒu', exampleSr: 'Hodati', exampleEn: 'Walk' },
  { id: 'zh-p-20', pinyin: 'c', name: 'C (Inicijal)', vuk: 'C (rasprsnuto C sa vazduhom kao u CAR)', english: 'Aspirated Ts (like Ts in Cats)', exampleChar: '草', examplePinyin: 'cǎo', exampleSr: 'Trava', exampleEn: 'Grass' },
  { id: 'zh-p-21', pinyin: 's', name: 'S (Inicijal)', vuk: 'S (tvrdo S kao u SUNCE)', english: 'S (as in Sun)', exampleChar: '三', examplePinyin: 'sān', exampleSr: 'Tri', exampleEn: 'Three' }
];

export const CHINESE_ESSENTIAL_RADICALS: ChineseRadicalItem[] = [
  { id: 'zh-r-1', char: '亻 / 人', pinyin: 'Rén', vuk: 'Ren', nameSr: 'Radikal Čovek', meaningSr: 'Ono što se odnosi na ljude, radnje i ljudske osobine', meaningEn: 'Person / Human', strokes: 2, exampleWord: '你 (nǐ - Ti), 他 (tā - On)' },
  { id: 'zh-r-2', char: '氵 / 水', pinyin: 'Shuǐ', vuk: 'Šui', nameSr: 'Radikal Voda', meaningSr: 'Tečnosti, reke, jezera, čišćenje i pranje', meaningEn: 'Water / Fluid', strokes: 3, exampleWord: '河 (hé - Reka), 洗 (xǐ - Prati)' },
  { id: 'zh-r-3', char: '木', pinyin: 'Mù', vuk: 'Mu', nameSr: 'Radikal Drvo', meaningSr: 'Drveće, šuma, drveni predmeti i priroda', meaningEn: 'Wood / Tree', strokes: 4, exampleWord: '林 (lín - Šuma), 桌 (zhuō - Sto)' },
  { id: 'zh-r-4', char: '灬 / 火', pinyin: 'Huǒ', vuk: 'Huo', nameSr: 'Radikal Vatra', meaningSr: 'Toplota, vatra, kuvanje i energija', meaningEn: 'Fire / Heat', strokes: 4, exampleWord: '热 (rè - Vruće), 煮 (zhǔ - Kuvati)' },
  { id: 'zh-r-5', char: '讠 / 言', pinyin: 'Yán', vuk: 'Jan', nameSr: 'Radikal Govor', meaningSr: 'Reči, jezik, komunikacija i učenje', meaningEn: 'Speech / Language', strokes: 2, exampleWord: '话 (huà - Govor), 语 (yǔ - Jezik)' },
  { id: 'zh-r-6', char: '忄 / 心', pinyin: 'Xīn', vuk: 'Sin', nameSr: 'Radikal Srce/Um', meaningSr: 'Emocije, misli, osećanja i stoic temperament', meaningEn: 'Heart / Mind', strokes: 3, exampleWord: '情 (qíng - Osećanje), 想 (xiǎng - Misliti)' },
  { id: 'zh-r-7', char: '辶 / 走', pinyin: 'Zǒu', vuk: 'Zou', nameSr: 'Radikal Kretanje', meaningSr: 'Hodanje, putovanje, kretanje i razdaljine', meaningEn: 'Movement / Walking', strokes: 3, exampleWord: '道 (dào - Put/Tao), 进 (jìn - Ući)' },
  { id: 'zh-r-8', char: '口', pinyin: 'Kǒu', vuk: 'Kou', nameSr: 'Radikal Usta', meaningSr: 'Jelo, piće, govor, otvorene strukture', meaningEn: 'Mouth / Opening', strokes: 3, exampleWord: '吃 (chī - Jesti), 喝 (hē - Piti)' },
  { id: 'zh-r-9', char: '日', pinyin: 'Rì', vuk: 'Ri', nameSr: 'Radikal Sunce/Dan', meaningSr: 'Svetlost, vreme, dani, vremenski periodi', meaningEn: 'Sun / Day / Time', strokes: 4, exampleWord: '明 (míng - Jasno/Svetlo), 时 (shí - Vreme)' },
  { id: 'zh-r-10', char: '女', pinyin: 'Nǚ', vuk: 'Nv', nameSr: 'Radikal Žensko', meaningSr: 'Žene, roditeljski odnosi, lepota', meaningEn: 'Woman / Female', strokes: 3, exampleWord: '好 (hǎo - Dobro), 妈 (mā - Majka)' }
];

interface ChineseVocabViewProps {
  isDarkMode: boolean;
  isGirlyMode: boolean;
  user: User | null;
}

const VOCAB_DATA: VocabItem[] = CHINESE_VOCAB_EXPANDED;

const CONFIGURATOR_SUBJECTS = [
  // Personal Pronouns
  { char: '我', pinyin: 'Wǒ', vuk: 'Vo', translationSr: 'Ja', translationEn: 'I' },
  { char: '你', pinyin: 'Nǐ', vuk: 'Ni', translationSr: 'Ti', translationEn: 'You' },
  { char: '他', pinyin: 'Tā', vuk: 'Ta', translationSr: 'On', translationEn: 'He' },
  { char: '她', pinyin: 'Tā', vuk: 'Ta', translationSr: 'Ona', translationEn: 'She' },
  { char: '它', pinyin: 'Tā', vuk: 'Ta', translationSr: 'Ono / To', translationEn: 'It' },
  { char: '我们', pinyin: 'Wǒmen', vuk: 'Vo men', translationSr: 'Mi', translationEn: 'We' },
  { char: '你们', pinyin: 'Nǐmen', vuk: 'Ni men', translationSr: 'Vi', translationEn: 'You (plural)' },
  { char: '他们', pinyin: 'Tāmen', vuk: 'Ta men', translationSr: 'Oni', translationEn: 'They (masc)' },
  { char: '她们', pinyin: 'Tāmen', vuk: 'Ta men', translationSr: 'One', translationEn: 'They (fem)' },
  { char: '它们', pinyin: 'Tāmen', vuk: 'Ta men', translationSr: 'Ona / Ti', translationEn: 'They (inanimate)' },
  { char: '大家', pinyin: 'Dàjiā', vuk: 'Da đia', translationSr: 'Svi', translationEn: 'Everyone' },
  { char: '自己', pinyin: 'Zìjǐ', vuk: 'Dzi đji', translationSr: 'Sebe', translationEn: 'Self / Oneself' },

  // Demonstrative Pronouns (This, That, These, Those)
  { char: '这', pinyin: 'Zhè', vuk: 'Dže', translationSr: 'Ovo / Ovaj', translationEn: 'This' },
  { char: '这个', pinyin: 'Zhège', vuk: 'Dže ge', translationSr: 'Ovo / Ovaj', translationEn: 'This (one)' },
  { char: '那', pinyin: 'Nà', vuk: 'Na', translationSr: 'Ono / Onaj', translationEn: 'That' },
  { char: '那个', pinyin: 'Nàge', vuk: 'Na ge', translationSr: 'Ono / Onaj', translationEn: 'That (one)' },
  { char: '这些', pinyin: 'Zhèxiē', vuk: 'Dže sje', translationSr: 'Ovi / Ove / Ova', translationEn: 'These' },
  { char: '那些', pinyin: 'Nàxiē', vuk: 'Na sje', translationSr: 'Oni / One / Ona', translationEn: 'Those' },

  // Interrogative & Indefinite Pronouns
  { char: '什么', pinyin: 'Shénme', vuk: 'Šen me', translationSr: 'Šta', translationEn: 'What' },
  { char: '谁', pinyin: 'Shéi', vuk: 'Šei', translationSr: 'Ko', translationEn: 'Who' },
  { char: '哪个', pinyin: 'Nǎge', vuk: 'Na ge', translationSr: 'Koji', translationEn: 'Which' },
  { char: '哪里', pinyin: 'Nǎlǐ', vuk: 'Na li', translationSr: 'Gde', translationEn: 'Where' },
  { char: '有人', pinyin: 'Yǒurén', vuk: 'Jo ren', translationSr: 'Neko', translationEn: 'Someone' },
  { char: '一切', pinyin: 'Yīqiè', vuk: 'I ćje', translationSr: 'Sve', translationEn: 'Everything' },
];

export interface DndWordItem {
  id: string;
  char: string;
  pinyin: string;
  vuk: string;
  sr: string;
  en: string;
  type: 'pronoun' | 'verb' | 'noun' | 'adjective' | 'connector';
}

export const DND_CHINESE_WORDS: DndWordItem[] = (() => {
  const list: DndWordItem[] = [];
  const seen = new Set<string>();

  const add = (item: DndWordItem) => {
    if (!seen.has(item.char)) {
      seen.add(item.char);
      list.push(item);
    }
  };

  // 1. Core Pronouns / Subjects
  CONFIGURATOR_SUBJECTS.forEach((sub, idx) => {
    add({
      id: `cn-p-${idx}`,
      char: sub.char,
      pinyin: sub.pinyin,
      vuk: sub.vuk,
      sr: sub.translationSr,
      en: sub.translationEn,
      type: 'pronoun'
    });
  });

  // 2. Connectors
  [
    { id: 'cn-c1', char: '的', pinyin: 'de', vuk: 'de', sr: '(prisvojna rečca)', en: "of / 's", type: 'connector' as const },
    { id: 'cn-c2', char: '和', pinyin: 'hé', vuk: 'he', sr: 'i / sa', en: 'and / with', type: 'connector' as const },
    { id: 'cn-c3', char: '很', pinyin: 'hěn', vuk: 'hen', sr: 'veoma / jako', en: 'very', type: 'connector' as const },
    { id: 'cn-c4', char: '也', pinyin: 'yě', vuk: 'je', sr: 'takođe', en: 'also', type: 'connector' as const },
    { id: 'cn-c5', char: '在', pinyin: 'zài', vuk: 'dzai', sr: 'u / na', en: 'at / in', type: 'connector' as const },
    { id: 'cn-c6', char: '不', pinyin: 'bù', vuk: 'bu', sr: 'ne / nije', en: 'not / no', type: 'connector' as const },
  ].forEach(add);

  // 3. Populate ALL items from VOCAB_DATA into classified categories
  const pronChars = new Set([
    '我', '你', '他', '她', '它', '我们', '他们', '你们', '她们', '它们', '大家', '自己',
    '这', '这个', '那', '那个', 'these', '那些', '这些', '什么', '谁', '哪个', '哪里', '有人', '一切'
  ]);
  const connChars = new Set(['的', '和', '很', '也', '在', '不']);

  const isVerb = (i: VocabItem) => i.category === 'glagoli' || i.english.toLowerCase().startsWith('to ') || ['思考', '学', '喜欢', '爱', '创造', '寻找', '听', '看', '写', '燃烧', '呼唤', '飞翔', '照亮', '改变', '坚持', '走', '跑', '笑', '哭', '说', '想', '做', '有', '去', '买', '卖', '读', '坐', '站', '睡', '懂', '问', '答', '开', '关'].includes(i.char);
  const isAdj = (i: VocabItem) => ['酷', '有趣', '美', '棒', '好', '平静', '寂静', '光明', '黑夜', '永远', '奇迹', '深处'].includes(i.char) || i.english.toLowerCase().includes('beautiful') || i.english.toLowerCase().includes('good') || i.english.toLowerCase().includes('bright') || i.english.toLowerCase().includes('calm') || i.translation.toLowerCase().includes('lepo') || i.translation.toLowerCase().includes('dobr') || i.translation.toLowerCase().includes('spokojn');

  for (const item of VOCAB_DATA) {
    let t: DndWordItem['type'] = 'noun';
    if (pronChars.has(item.char)) t = 'pronoun';
    else if (connChars.has(item.char)) t = 'connector';
    else if (isVerb(item)) t = 'verb';
    else if (isAdj(item)) t = 'adjective';

    add({
      id: `cn-db-${item.id}`,
      char: item.char,
      pinyin: item.pinyin,
      vuk: item.vuk,
      sr: item.translation,
      en: item.english,
      type: t
    });
  }

  return list;
})();

export const CONFIGURATOR_VERBS = (() => {
  const conjugated = [
    { char: '看', pinyin: 'kàn', vuk: 'kan', sr: { '我': 'gledam', '你': 'gledaš', '他们': 'gledaju' }, en: 'look at' },
    { char: '学', pinyin: 'xué', vuk: 'sjue', sr: { '我': 'učim', '你': 'učiš', '他们': 'uče' }, en: 'study' },
    { char: '喜欢', pinyin: 'xǐhuan', vuk: 'si huan', sr: { '我': 'volim', '你': 'voliš', 'they': 'vole' }, en: 'like' },
    { char: '思考', pinyin: 'sīkǎo', vuk: 'si kao', sr: { '我': 'promišljam o', '你': 'promišljaš o', 'they': 'promišljaju o' }, en: 'ponder' },
    { char: '听', pinyin: 'tīng', vuk: 'ting', sr: { '我': 'slušam', '你': 'slušaš', 'they': 'slušaju' }, en: 'listen to' },
    { char: '创造', pinyin: 'chuàngzào', vuk: 'čuang dzao', sr: { '我': 'stvaram', '你': 'stvaraš', 'they': 'stvaraju' }, en: 'create' },
    { char: '坚持', pinyin: 'jiānchí', vuk: 'đjien či', sr: { '我': 'istrajavam u', '权': 'istrajavaš u', 'they': 'istrajavaju u' }, en: 'persist in' },
    { char: '爱', pinyin: 'ài', vuk: 'ai', sr: { '我': 'volim', '你': 'voliš', 'they': 'vole' }, en: 'love' },
    { char: '寻找', pinyin: 'xúnzhǎo', vuk: 'sun džao', sr: { '我': 'tražim', '你': 'tražiš', 'they': 'traže' }, en: 'seek' },
    { char: '写', pinyin: 'xiě', vuk: 'sje', sr: { '我': 'pišem', '你': 'pišeš', 'they': 'pišu' }, en: 'write' },
  ];

  const seen = new Set<string>(conjugated.map(v => v.char));
  const result: { char: string; pinyin: string; vuk: string; sr: any; en: string }[] = [...conjugated];

  for (const item of DND_CHINESE_WORDS) {
    if (item.type === 'verb' && !seen.has(item.char)) {
      seen.add(item.char);
      result.push({
        char: item.char,
        pinyin: item.pinyin,
        vuk: item.vuk,
        sr: item.sr,
        en: item.en
      });
    }
  }

  return result;
})();

export const CONFIGURATOR_NOUNS = (() => {
  const result: { char: string; pinyin: string; vuk: string; sr: string; en: string }[] = [];
  const seen = new Set<string>();

  for (const item of DND_CHINESE_WORDS) {
    if (item.type === 'noun' && !seen.has(item.char)) {
      seen.add(item.char);
      result.push({
        char: item.char,
        pinyin: item.pinyin,
        vuk: item.vuk,
        sr: item.sr,
        en: item.en
      });
    }
  }

  return result;
})();

export const CONFIGURATOR_ADJECTIVES = (() => {
  const result: { char: string; pinyin: string; vuk: string; sr: string; en: string }[] = [];
  const seen = new Set<string>();

  for (const item of DND_CHINESE_WORDS) {
    if (item.type === 'adjective' && !seen.has(item.char)) {
      seen.add(item.char);
      result.push({
        char: item.char,
        pinyin: item.pinyin,
        vuk: item.vuk,
        sr: item.sr,
        en: item.en
      });
    }
  }

  return result;
})();

const SOCIAL_MEDIA_PRESETS = [
  {
    char: '干得好，兄弟！',
    pinyin: 'Gānde hǎo, xiōngdì!',
    vuk: 'Gan de hao, siong di!',
    sr: 'Bravo brate! / Odlično urađeno brate!',
    en: 'Bravo brother! / Well done brother!',
    badge: '👏 Bravo'
  },
  {
    char: '干得好，姐妹！',
    pinyin: 'Gānde hǎo, jiěmèi!',
    vuk: 'Gan de hao, đjie mei!',
    sr: 'Bravo sestro! / Odlično urađeno sestro!',
    en: 'Bravo sister! / Well done sister!',
    badge: '👑 Sestro'
  },
  {
    char: '勇往直前！',
    pinyin: 'Yǒngwǎng zhíqián!',
    vuk: 'Jong vang dž’ ćjien!',
    sr: 'Samo naprijed! / Hrabro napred!',
    en: 'Forward always! / Keep going!',
    badge: '🚀 Naprijed'
  },
  {
    char: '永不言弃！',
    pinyin: 'Yǒng bù yán qì!',
    vuk: 'Jong bu jen ćji!',
    sr: 'Nema predaje! / Nikada ne odustaj!',
    en: 'Never surrender! / No giving up!',
    badge: '💪 Nema predaje'
  },
  {
    char: '传奇！',
    pinyin: 'Chuánqí!',
    vuk: 'Čuan ćji!',
    sr: 'Legendo!',
    en: 'Legend!',
    badge: '🏆 Legendo'
  },
  {
    char: '佩服！',
    pinyin: 'Pèifú!',
    vuk: 'Pei fu!',
    sr: 'Respekt! / Poštovanje!',
    en: 'Respect!',
    badge: '🫡 Respekt'
  },
  {
    char: '我喜欢这个！',
    pinyin: 'Wǒ xǐhuan zhège!',
    vuk: 'Vo si huan dže ge!',
    sr: 'Ovo mi se sviđa!',
    en: 'I like this!',
    badge: '❤️ Popularno'
  },
  {
    char: '这个很酷！',
    pinyin: 'Zhège hěn kù!',
    vuk: 'Dže ge hen ku!',
    sr: 'Ovo je super kul!',
    en: 'This is cool!',
    tag: 'Trending',
    badge: '🔥 Kul'
  },
  {
    char: '这个很有趣！',
    pinyin: 'Zhège hěn yǒuqù!',
    vuk: 'Dže ge hen jo ćjü!',
    sr: 'Ovo je veoma zabavno!',
    en: 'This is fun!',
    badge: '🎉 Zabavno'
  },
  {
    char: '太棒了！',
    pinyin: 'Tài bàng le!',
    vuk: 'Tai bang le!',
    sr: 'Fantastično! / Prelepo!',
    en: 'This is awesome!',
    badge: '🌟 Top'
  },
  {
    char: '追求智慧与和平。',
    pinyin: 'Zhuīqiú zhìhuì yǔ hépíng.',
    vuk: 'Džui ćjiu dži hui ju he ping.',
    sr: 'Težim mudrosti i miru.',
    en: 'Seeking wisdom and peace.',
    badge: '📜 Stoički'
  },
  {
    char: '加油！',
    pinyin: 'Jiāyóu!',
    vuk: 'Đjia jou!',
    sr: 'Idemo napred! / Snaga!',
    en: 'Keep going! / Let\'s go!',
    badge: '⚡ Motivacija'
  }
];

export const ChineseVocabView: React.FC<ChineseVocabViewProps> = ({ isDarkMode, isGirlyMode, user }) => {
  const [activeTab, setActiveTab] = useState<'learn' | 'canvas' | 'weaver' | 'quiz' | 'flashcards' | 'alphabet' | 'real-life' | 'tutor'>('learn');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Chinese Alphabet (Pinyin & Radicals) State
  const [pinyinFilter, setPinyinFilter] = useState<'all' | 'initials' | 'radicals' | 'tones'>('all');
  const [pinyinSearch, setPinyinSearch] = useState('');

  // Admin authorization for editing wise quotes and pronunciations (Petar)
  const isAdmin = user ? (user.email === 'petar.dekanovic@gmail.com' || user.email?.toLowerCase().includes('petar')) : true;

  // Custom quote & pronunciation overrides state
  const [customQuotes, setCustomQuotes] = useState<Record<string, ChineseQuoteResult>>(() => {
    try {
      const saved = localStorage.getItem('wisefit_chinese_custom_quotes');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [customPronunciations, setCustomPronunciations] = useState<Record<string, { pinyin?: string; vuk?: string; translation?: string; english?: string }>>(() => {
    try {
      const saved = localStorage.getItem('wisefit_chinese_custom_pronunciations');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Edit Modal State
  const [editingItem, setEditingItem] = useState<VocabItem | null>(null);
  const [editQuoteText, setEditQuoteText] = useState('');
  const [editQuotePinyin, setEditQuotePinyin] = useState('');
  const [editQuoteSerbian, setEditQuoteSerbian] = useState('');
  const [editQuoteTranslation, setEditQuoteTranslation] = useState('');
  const [editPinyin, setEditPinyin] = useState('');
  const [editVuk, setEditVuk] = useState('');
  const [editTranslation, setEditTranslation] = useState('');
  const [editEnglish, setEditEnglish] = useState('');

  const getItemQuote = (item: VocabItem): ChineseQuoteResult => {
    if (customQuotes[item.id]) return customQuotes[item.id];
    if (customQuotes[item.char]) return customQuotes[item.char];
    return getChineseQuoteForItem(item);
  };

  const getItemPinyin = (item: VocabItem) => {
    const ov = customPronunciations[item.id] || customPronunciations[item.char];
    return ov?.pinyin || item.pinyin;
  };

  const getItemVuk = (item: VocabItem) => {
    const ov = customPronunciations[item.id] || customPronunciations[item.char];
    return ov?.vuk || item.vuk;
  };

  const getItemTranslation = (item: VocabItem) => {
    const ov = customPronunciations[item.id] || customPronunciations[item.char];
    return ov?.translation || item.translation;
  };

  const getItemEnglish = (item: VocabItem) => {
    const ov = customPronunciations[item.id] || customPronunciations[item.char];
    return ov?.english || item.english;
  };

  const openEditModal = (item: VocabItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const qInfo = getItemQuote(item);
    const formatted = formatChineseQuoteForDisplay(qInfo);
    const srText = formatted.sections
      .filter((s) => s.lang === 'sr')
      .map((s) => s.text)
      .join(' ');
    const enAndNotes = formatted.sections
      .filter((s) => s.lang !== 'sr')
      .map((s) => (s.lang === 'note' ? `${s.label}: ${s.text}` : s.text))
      .join(' ');
    setEditingItem(item);
    setEditQuoteText(formatted.hanziQuote || qInfo.quote || '');
    setEditQuotePinyin(formatted.pinyin || qInfo.pinyin || '');
    setEditQuoteSerbian(srText);
    setEditQuoteTranslation(enAndNotes);
    setEditPinyin(getItemPinyin(item));
    setEditVuk(getItemVuk(item));
    setEditTranslation(getItemTranslation(item));
    setEditEnglish(getItemEnglish(item));
  };

  const handleSaveEdit = () => {
    if (!editingItem) return;

    const cleanSr = editQuoteSerbian.trim();
    const cleanEn = editQuoteTranslation.trim();
    const quoteEntry: ChineseQuoteResult = {
      quote: editQuoteText.trim(),
      pinyin: editQuotePinyin.trim() || undefined,
      serbian: cleanSr || undefined,
      translation: cleanEn || '',
      kind: getItemQuote(editingItem).kind,
    };
    const newQuotes = {
      ...customQuotes,
      [editingItem.id]: quoteEntry,
      [editingItem.char]: quoteEntry,
    };
    setCustomQuotes(newQuotes);
    try {
      localStorage.setItem('wisefit_chinese_custom_quotes', JSON.stringify(newQuotes));
    } catch {}

    const pronEntry = {
      pinyin: editPinyin,
      vuk: editVuk,
      translation: editTranslation,
      english: editEnglish,
    };
    const newPronunciations = {
      ...customPronunciations,
      [editingItem.id]: pronEntry,
      [editingItem.char]: pronEntry,
    };
    setCustomPronunciations(newPronunciations);
    try {
      localStorage.setItem('wisefit_chinese_custom_pronunciations', JSON.stringify(newPronunciations));
    } catch {}

    setSavedCustomWords(prev => {
      let changed = false;
      const updated = prev.map(w => {
        if (w.id === editingItem.id || w.char === editingItem.char) {
          changed = true;
          return {
            ...w,
            pinyin: editPinyin || w.pinyin,
            vuk: editVuk || w.vuk,
            translation: editTranslation || w.translation,
            english: editEnglish || w.english,
          };
        }
        return w;
      });
      if (changed) {
        try {
          localStorage.setItem('wisefit_chinese_custom_words', JSON.stringify(updated));
        } catch {}
        return updated;
      }
      return prev;
    });

    setEditingItem(null);
  };

  const handleResetEdit = () => {
    if (!editingItem) return;
    const newQuotes = { ...customQuotes };
    delete newQuotes[editingItem.id];
    delete newQuotes[editingItem.char];
    setCustomQuotes(newQuotes);
    try {
      localStorage.setItem('wisefit_chinese_custom_quotes', JSON.stringify(newQuotes));
    } catch {}

    const newPronunciations = { ...customPronunciations };
    delete newPronunciations[editingItem.id];
    delete newPronunciations[editingItem.char];
    setCustomPronunciations(newPronunciations);
    try {
      localStorage.setItem('wisefit_chinese_custom_pronunciations', JSON.stringify(newPronunciations));
    } catch {}

    setEditingItem(null);
  };

  // 3-Step Word Configurator State (I / You / They -> Verb -> Noun/Adjective OR Social Presets)
  const [cfgSubIdx, setCfgSubIdx] = useState(0);
  const [dndStageWords, setDndStageWords] = useState<DndWordItem[]>([]);
  const [dndFilter, setDndFilter] = useState<'all' | 'pronoun' | 'verb' | 'noun' | 'adjective' | 'connector'>('all');
  const [configTabMode, setConfigTabMode] = useState<'ai' | 'dnd' | 'dropdown'>('ai');

  // AI Sentence Configurator & Translator State
  const [aiInputSentence, setAiInputSentence] = useState('');
  const [aiEngine, setAiEngine] = useState<'auto' | 'claude' | 'gemini' | 'offline'>('auto');
  const [isAiTranslating, setIsAiTranslating] = useState(false);
  const [aiTranslationResult, setAiTranslationResult] = useState<AiConfiguredChineseResult | null>(null);
  const [aiTranslationError, setAiTranslationError] = useState<string | null>(null);
  const [aiCopiedResult, setAiCopiedResult] = useState(false);
  const [copiedWordIdx, setCopiedWordIdx] = useState<number | null>(null);
  const [savedWordAnim, setSavedWordAnim] = useState<{ idx: number; status: 'saved' | 'exists'; char: string } | null>(null);
  const [justSavedAllAi, setJustSavedAllAi] = useState(false);
  const [selectedSolidarityCategory, setSelectedSolidarityCategory] = useState<'all' | 'solidarity' | 'strength' | 'peace' | 'short'>('all');

  // Custom User Saved Words from AI Configurator
  const [savedCustomWords, setSavedCustomWords] = useState<VocabItem[]>(() => {
    try {
      const stored = localStorage.getItem('wisefit_chinese_custom_words');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const fullVocabList = useMemo(() => {
    return [...savedCustomWords, ...VOCAB_DATA].map(item => {
      const ov = customPronunciations[item.id] || customPronunciations[item.char];
      if (!ov) return item;
      return {
        ...item,
        pinyin: ov.pinyin || item.pinyin,
        vuk: ov.vuk || item.vuk,
        translation: ov.translation || item.translation,
        english: ov.english || item.english,
      };
    });
  }, [savedCustomWords, customPronunciations]);

  // CC-CEDICT 125,000+ Dictionary Explorer & 3rd Party API State
  const [isDictExplorerOpen, setIsDictExplorerOpen] = useState(false);
  const [dictExplorerInitialQuery, setDictExplorerInitialQuery] = useState('');
  const [dictToast, setDictToast] = useState<string | null>(null);

  const existingCharactersSet = useMemo(() => {
    return new Set(fullVocabList.map(v => v.char));
  }, [fullVocabList]);

  const handleWordAddedFromDict = (newWord: VocabItem) => {
    if (existingCharactersSet.has(newWord.char)) {
      setDictToast(`Reč "${newWord.char}" (${newWord.pinyin}) je već u vašem rečniku (${fullVocabList.length} reči) ✓`);
      setTimeout(() => setDictToast(null), 2800);
      return;
    }
    const normalizedWord: VocabItem = {
      ...newWord,
      id: newWord.id || `zh-saved-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      category: 'custom',
      categoryLabel: newWord.categoryLabel || 'Sačuvano u Rečnik',
    };
    const nextTotal = fullVocabList.length + 1;
    setSavedCustomWords(prev => {
      const existing = new Set(prev.map(p => p.char));
      if (existing.has(normalizedWord.char)) return prev;
      const updated = [normalizedWord, ...prev];
      try {
        localStorage.setItem('wisefit_chinese_custom_words', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
    setDictToast(`Reč "${normalizedWord.char}" (${normalizedWord.pinyin}) sačuvana u Rečnik! (Ukupno: ${nextTotal} reči) 🎴✨`);
    setTimeout(() => setDictToast(null), 3500);
  };

  const handleTranslateWithAi = async (overrideSentence?: string, overrideEngine?: 'auto' | 'claude' | 'gemini' | 'offline') => {
    const textToTranslate = (overrideSentence !== undefined ? overrideSentence : aiInputSentence).trim();
    if (!textToTranslate) {
      setAiTranslationError('Molimo unesite englesku rečenicu ili reč za prevod.');
      return;
    }

    const currentEngine = overrideEngine || aiEngine;
    setIsAiTranslating(true);
    setAiTranslationError(null);

    try {
      const resp = await fetch('/api/ai/chinese-configurator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sentence: textToTranslate,
          style: 'conversational, stoic & thoughtful',
          engine: currentEngine
        })
      });

      if (!resp.ok) {
        const errData = await resp.json().catch(() => ({}));
        throw new Error(errData.error || `Greška servera: ${resp.status}`);
      }

      const resJson = await resp.json();
      if (resJson.success && resJson.data) {
        setAiTranslationResult({
          ...resJson.data,
          source: resJson.source,
          model: resJson.model
        });
      } else {
        throw new Error('Nevažeći format odgovora od AI servisa.');
      }
    } catch (err: any) {
      console.warn('AI Chinese Configurator Error:', err);
      // Resilient Fallback: check matching solidarity quote or use high-precision linguistic engine
      const matchQuote = CHINESE_SOLIDARITY_QUOTES.find(q => 
        q.english.toLowerCase() === textToTranslate.toLowerCase()
      );
      if (matchQuote) {
        setAiTranslationResult({
          chineseWithEmojis: matchQuote.chineseWithEmojis,
          chinese: matchQuote.chinese,
          chineseTraditional: matchQuote.chineseTraditional,
          pinyin: matchQuote.pinyin,
          vukPhonetic: matchQuote.vukPhonetic,
          serbian: matchQuote.serbian,
          english: matchQuote.english,
          emojis: matchQuote.emojis,
          words: matchQuote.words,
          grammarNote: matchQuote.grammarNote,
          source: 'offline-dictionary'
        });
      } else {
        const localResult = buildLinguisticChineseTranslation(textToTranslate);
        setAiTranslationResult({
          ...(localResult as any),
          source: 'offline-dictionary-fallback',
          model: 'local-lexicon'
        });
      }
    } finally {
      setIsAiTranslating(false);
    }
  };

  const handleCopyAiResult = (text: string) => {
    navigator.clipboard.writeText(text);
    setAiCopiedResult(true);
    setTimeout(() => setAiCopiedResult(false), 2000);
  };

  const handleSaveAllAiWords = () => {
    if (!aiTranslationResult || (!aiTranslationResult.chinese && (!aiTranslationResult.words || aiTranslationResult.words.length === 0))) return;

    const stripEdgePunct = (str: string) =>
      str
        .replace(/^[\s.,!?;:，。！？；：、"'“”‘’()（）【】\[\]-]+|[\s.,!?;:，。！？；：、"'“”‘’()（）【】\[\]-]+$/g, '')
        .trim();

    const stripAllPunct = (str: string) =>
      str.replace(/[\s.,!?;:，。！？；：、"'“”‘’()（）【】\[\]-]/g, '');

    const combinedChar = stripEdgePunct(aiTranslationResult.chinese || '');
    const combinedClean = stripAllPunct(combinedChar);
    const primaryEmoji =
      (Array.isArray(aiTranslationResult.emojis) && aiTranslationResult.emojis[0]) ||
      aiTranslationResult.words?.find(w => w.emoji)?.emoji ||
      '✨';

    const nowTs = Date.now();
    const combinedItem: VocabItem | null = combinedChar
      ? {
          id: `zh-ai-full-${nowTs}`,
          char: combinedChar,
          pinyin: aiTranslationResult.pinyin || '',
          vuk: aiTranslationResult.vukPhonetic || '',
          english: aiTranslationResult.english || combinedChar,
          translation: aiTranslationResult.serbian || aiTranslationResult.english || combinedChar,
          emoji: primaryEmoji,
          category: 'custom',
          categoryLabel: 'AI Sklop & Generisano',
          tags: ['ai-configurator', 'custom-word', 'combined'],
          level: 1,
          quote: {
            text: aiTranslationResult.chinese,
            pinyin: aiTranslationResult.pinyin,
            translation: aiTranslationResult.serbian,
            author: 'WiseFit AI Configurator'
          }
        }
      : null;

    // Filter meaningful word breakdown tokens
    const rawWords = (aiTranslationResult.words || []).filter(w => {
      const clean = stripEdgePunct(w.chinese || '');
      return clean.length > 0 && /[\u4e00-\u9fffA-Za-z0-9]/.test(clean);
    });

    const englishTokens = (aiTranslationResult.english || '')
      .trim()
      .split(/\s+/)
      .filter(t => /[A-Za-z0-9\u00C0-\u024F\u0400-\u04FF\u4e00-\u9fff]/.test(t));
    const serbianTokens = (aiTranslationResult.serbian || '')
      .trim()
      .split(/\s+/)
      .filter(t => /[A-Za-z0-9\u00C0-\u024F\u0400-\u04FF\u4e00-\u9fff]/.test(t));

    const hasSentencePunctuation = /[，。！？；、,!?;]/.test(aiTranslationResult.chinese || '');
    const allBreakdownAreSingleChars =
      rawWords.length > 1 && rawWords.every(w => [...stripAllPunct(w.chinese || '')].length === 1);

    // Single word / single concept (e.g., "pineapple" -> 菠萝, "envy" -> 嫉妒, "ice cream" -> 冰淇淋):
    // save ONLY the combined word as ONE entry instead of splitting it into separate characters.
    const isSingleWordBreakdown =
      !hasSentencePunctuation &&
      (
        englishTokens.length <= 1 ||
        (serbianTokens.length <= 1 && allBreakdownAreSingleChars && [...combinedClean].length <= 4)
      );

    // Multi-word phrase / sentence (e.g., "I love eating pineapple" -> 我喜欢吃菠萝):
    // save the combined phrase PLUS divide and save its separate constituent words.
    const isMultiWordPhrase = !isSingleWordBreakdown && rawWords.length > 1;

    const candidateItems: VocabItem[] = [];
    if (combinedItem) {
      candidateItems.push(combinedItem);
    }

    if (isMultiWordPhrase) {
      rawWords.forEach((w, idx) => {
        const cleanWordChar = stripEdgePunct(w.chinese || '');
        if (!cleanWordChar || cleanWordChar === combinedChar) return;
        candidateItems.push({
          id: `zh-ai-${nowTs}-${idx}`,
          char: cleanWordChar,
          pinyin: w.pinyin,
          vuk: w.vuk,
          english: w.english,
          translation: w.serbian,
          emoji: w.emoji || '✨',
          category: 'custom',
          categoryLabel: 'AI Sklop & Generisano',
          tags: ['ai-configurator', 'custom-word', w.category || 'expression'],
          level: 1,
          quote: {
            text: aiTranslationResult.chinese,
            pinyin: aiTranslationResult.pinyin,
            translation: aiTranslationResult.serbian,
            author: 'WiseFit AI Configurator'
          }
        });
      });
    }

    // Filter out duplicates against existing dictionary AND within the same batch
    const existingChars = new Set([...VOCAB_DATA.map(v => v.char), ...savedCustomWords.map(v => v.char)]);
    const seenInBatch = new Set<string>();
    const toAdd = candidateItems.filter(item => {
      if (existingChars.has(item.char) || seenInBatch.has(item.char)) return false;
      seenInBatch.add(item.char);
      return true;
    });

    if (toAdd.length === 0) {
      setJustSavedAllAi(true);
      setTimeout(() => setJustSavedAllAi(false), 2000);
      setDictToast(
        isMultiWordPhrase
          ? 'Ova fraza i sve njene reči se već nalaze u vašem rečniku ✓'
          : `Reč "${combinedChar}" se već nalazi u vašem rečniku ✓`
      );
      setTimeout(() => setDictToast(null), 2600);
      return;
    }

    const updated = [...toAdd, ...savedCustomWords];
    setSavedCustomWords(updated);
    localStorage.setItem('wisefit_chinese_custom_words', JSON.stringify(updated));
    setJustSavedAllAi(true);
    setTimeout(() => setJustSavedAllAi(false), 2400);

    const combinedWasAdded = combinedItem ? toAdd.some(item => item.char === combinedItem.char) : false;
    const extraWordsCount = combinedWasAdded ? toAdd.length - 1 : toAdd.length;

    if (combinedItem && combinedWasAdded && extraWordsCount > 0) {
      setDictToast(
        `Sačuvana fraza "${combinedItem.char}" + ${extraWordsCount} ${extraWordsCount === 1 ? 'pojedinačna reč' : 'pojedinačnih reči'} u rečnik! 🎴✨`
      );
    } else if (combinedItem && combinedWasAdded) {
      setDictToast(
        `Sačuvana reč "${combinedItem.char}" (${combinedItem.translation}) u vaš rečnik i flashcards! 🎴✨`
      );
    } else {
      setDictToast(`Uspešno dodato ${toAdd.length} novih reči u vaš rečnik i flashcards igru! 🎴✨`);
    }
    setTimeout(() => setDictToast(null), 3400);
  };

  const handleSaveSingleAiWord = (word: AiConfigWordItemChinese, idx?: number) => {
    const existingChars = new Set([...VOCAB_DATA.map(v => v.char), ...savedCustomWords.map(v => v.char)]);
    if (existingChars.has(word.chinese)) {
      if (idx !== undefined) {
        setSavedWordAnim({ idx, status: 'exists', char: word.chinese });
        setTimeout(() => setSavedWordAnim(prev => (prev?.idx === idx ? null : prev)), 2200);
      }
      setDictToast(`Reč "${word.chinese}" (${word.serbian}) je već u vašem rečniku ✓`);
      setTimeout(() => setDictToast(null), 2600);
      return;
    }

    const newItem: VocabItem = {
      id: `zh-ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      char: word.chinese,
      pinyin: word.pinyin,
      vuk: word.vuk,
      english: word.english,
      translation: word.serbian,
      emoji: word.emoji || '✨',
      category: 'custom',
      categoryLabel: 'AI Sklop & Generisano',
      tags: ['ai-configurator', 'custom-word', word.category || 'expression'],
      level: 1,
      quote: {
        text: `${word.chinese} (${word.pinyin})`,
        pinyin: word.pinyin,
        translation: word.serbian,
        author: 'WiseFit AI Configurator'
      }
    };

    const updated = [newItem, ...savedCustomWords];
    setSavedCustomWords(updated);
    localStorage.setItem('wisefit_chinese_custom_words', JSON.stringify(updated));
    if (idx !== undefined) {
      setSavedWordAnim({ idx, status: 'saved', char: word.chinese });
      setTimeout(() => setSavedWordAnim(prev => (prev?.idx === idx ? null : prev)), 2400);
    }
    setDictToast(`Reč "${word.chinese}" (${word.serbian}) je sačuvana u rečnik! 🌟`);
    setTimeout(() => setDictToast(null), 3000);
  };

  const handleCopySingleWord = (word: AiConfigWordItemChinese, idx: number) => {
    const textToCopy = `${word.chinese} [${word.pinyin}]${word.vuk ? ` (${word.vuk})` : ''} — ${word.serbian} / ${word.english} ${word.emoji || ''}`.trim();
    navigator.clipboard.writeText(textToCopy);
    setCopiedWordIdx(idx);
    setTimeout(() => setCopiedWordIdx(null), 2000);
  };

  const handleDndAddWord = (item: DndWordItem) => {
    setDndStageWords(prev => [...prev, item]);
  };

  const handleDndRemoveWord = (index: number) => {
    setDndStageWords(prev => prev.filter((_, i) => i !== index));
  };

  const handleDndMoveWord = (index: number, direction: 'left' | 'right') => {
    setDndStageWords(prev => {
      const next = [...prev];
      const targetIdx = direction === 'left' ? index - 1 : index + 1;
      if (targetIdx < 0 || targetIdx >= next.length) return prev;
      const temp = next[index];
      next[index] = next[targetIdx];
      next[targetIdx] = temp;
      return next;
    });
  };

  const handleDndRandomize = () => {
    const pronouns = DND_CHINESE_WORDS.filter(w => w.type === 'pronoun');
    const verbs = DND_CHINESE_WORDS.filter(w => w.type === 'verb');
    const nouns = DND_CHINESE_WORDS.filter(w => w.type === 'noun');
    const adjs = DND_CHINESE_WORDS.filter(w => w.type === 'adjective');

    const randSub = pronouns[Math.floor(Math.random() * pronouns.length)];
    const randVerb = verbs[Math.floor(Math.random() * verbs.length)];
    const isNoun = Math.random() > 0.5;
    const randEnd = isNoun 
      ? nouns[Math.floor(Math.random() * nouns.length)] 
      : adjs[Math.floor(Math.random() * adjs.length)];

    setDndStageWords([randSub, randVerb, randEnd]);
  }; // '我'
  const [cfgVerbIdx, setCfgVerbIdx] = useState(3); // '思考'
  const [cfgEndingType, setCfgEndingType] = useState<'noun' | 'adjective'>('noun');
  const [cfgNounIdx, setCfgNounIdx] = useState(0); // '智慧'
  const [cfgAdjIdx, setCfgAdjIdx] = useState(0); // '酷'
  const [selectedSocialPresetIdx, setSelectedSocialPresetIdx] = useState<number | null>(null);
  const [copiedConfigSentence, setCopiedConfigSentence] = useState(false);

  const handleCopyConfigText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedConfigSentence(true);
    setTimeout(() => setCopiedConfigSentence(false), 2000);
  };

  // Weaver
  const [selectedWeaverItems, setSelectedWeaverItems] = useState<VocabItem[]>([]);
  const [wovenSentence, setWovenSentence] = useState<{ chinese: string; pinyin: string; vuk: string; serbian: string } | null>(null);

  // Quiz
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizCategory, setQuizCategory] = useState<string>('170_core');
  const [quizDifficulty, setQuizDifficulty] = useState<'standard' | 'difficult'>('standard');
  const [quizQuestionCount, setQuizQuestionCount] = useState<number>(30);
  const [quizShowHint, setQuizShowHint] = useState(false);
  const [roundQuestions, setRoundQuestions] = useState<QuizQuestionItem[]>([]);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState<number>(() => readLocalLanguageProgress('chinese', user?.uid).highScore);
  const [quizComplete, setQuizComplete] = useState(false);
  const [quizStreak, setQuizStreak] = useState(0);
  const [quizScorePopup, setQuizScorePopup] = useState<{ id: number; text: string } | null>(null);
  const [quizCopiedWordId, setQuizCopiedWordId] = useState<string | null>(null);

  // Persistence (hydrate immediately from local cache so hero bar never flashes 0%)
  const [masteredIds, setMasteredIds] = useState<string[]>(() => readLocalLanguageProgress('chinese', user?.uid).masteredIds);
  const masteredIdsRef = useRef<string[]>(masteredIds);
  const highScoreRef = useRef<number>(highScore);
  useEffect(() => {
    masteredIdsRef.current = masteredIds;
  }, [masteredIds]);
  useEffect(() => {
    highScoreRef.current = highScore;
  }, [highScore]);
  const [isPronouncing, setIsPronouncing] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const playSound = (type: 'correct' | 'wrong' | 'complete') => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      if (type === 'correct') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      } else if (type === 'wrong') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, ctx.currentTime);
        osc.frequency.setValueAtTime(110, ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      } else if (type === 'complete') {
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);
          gain.gain.setValueAtTime(0.08, ctx.currentTime + idx * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.08 + 0.25);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(ctx.currentTime + idx * 0.08);
          osc.stop(ctx.currentTime + idx * 0.08 + 0.25);
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Warm up voices on desktop browsers
  useEffect(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      const handleVoicesChanged = () => {
        window.speechSynthesis.getVoices();
      };
      window.speechSynthesis.onvoiceschanged = handleVoicesChanged;
      return () => {
        window.speechSynthesis.onvoiceschanged = null;
      };
    }
  }, []);

  const speakChineseAudioFallback = (text: string, id?: string) => {
    if (id) setIsPronouncing(id);
    const proxyUrl = `/api/tts-proxy?text=${encodeURIComponent(text)}&lang=zh-CN`;
    const fallbackDirectUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=zh-CN&client=tw-ob&q=${encodeURIComponent(text)}`;

    let hasEnded = false;
    const cleanup = () => {
      if (!hasEnded) {
        hasEnded = true;
        if (id) setIsPronouncing(null);
      }
    };

    const audio = new Audio();
    audio.src = proxyUrl;
    audio.onended = cleanup;
    audio.onerror = () => {
      console.warn("Proxy audio error, attempting direct Google Translate stream fallback...");
      const backupAudio = new Audio(fallbackDirectUrl);
      backupAudio.onended = cleanup;
      backupAudio.onerror = cleanup;
      backupAudio.play().catch(() => cleanup());
    };

    audio.play().catch(err => {
      console.warn("Proxy audio play failed, trying direct fallback:", err);
      const backupAudio = new Audio(fallbackDirectUrl);
      backupAudio.onended = cleanup;
      backupAudio.onerror = cleanup;
      backupAudio.play().catch(() => cleanup());
    });

    setTimeout(cleanup, 3000);
  };

  const speakChinese = (text: string, id?: string) => {
    if (id) setIsPronouncing(id);
    if (!('speechSynthesis' in window)) {
      speakChineseAudioFallback(text, id);
      return;
    }

    try {
      window.speechSynthesis.cancel();
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }

      const voices = window.speechSynthesis.getVoices();
      const zhVoice = voices.find(v => 
        v.lang.toLowerCase().startsWith('zh') || 
        v.name.toLowerCase().includes('chinese') ||
        v.name.toLowerCase().includes('huihui') ||
        v.name.toLowerCase().includes('mandarin')
      );

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'zh-CN';
      utterance.rate = 0.85;

      if (zhVoice) {
        utterance.voice = zhVoice;
      }

      let speakingFinished = false;
      const finishSpeaking = () => {
        if (!speakingFinished) {
          speakingFinished = true;
          if (id) setIsPronouncing(null);
        }
      };

      utterance.onend = finishSpeaking;
      utterance.onerror = (e) => {
        console.warn("SpeechSynthesis error, falling back to audio:", e);
        if (!speakingFinished) {
          speakingFinished = true;
          speakChineseAudioFallback(text, id);
        }
      };

      window.speechSynthesis.speak(utterance);

      setTimeout(() => {
        if (!speakingFinished) {
          finishSpeaking();
        }
      }, 3500);
    } catch (err) {
      console.warn("SpeechSynthesis failed:", err);
      speakChineseAudioFallback(text, id);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const loadProgress = async () => {
      if (user?.uid) {
        const localCached = readLocalLanguageProgress('chinese', user.uid);
        if (!cancelled && (localCached.masteredIds.length > masteredIdsRef.current.length || localCached.highScore > highScoreRef.current)) {
          const preMerged = Array.from(new Set([...masteredIdsRef.current, ...localCached.masteredIds]));
          const preScore = Math.max(highScoreRef.current, localCached.highScore);
          masteredIdsRef.current = preMerged;
          highScoreRef.current = preScore;
          setMasteredIds(preMerged);
          setHighScore(preScore);
        }
        const synced = await syncLanguageProgressOnLogin('chinese', user.uid);
        if (!cancelled) {
          const finalMastered = Array.from(new Set([...masteredIdsRef.current, ...synced.masteredIds]));
          const finalScore = Math.max(highScoreRef.current, synced.highScore);
          masteredIdsRef.current = finalMastered;
          highScoreRef.current = finalScore;
          setMasteredIds(finalMastered);
          setHighScore(finalScore);
        }
      } else {
        const local = readLocalLanguageProgress('chinese');
        if (!cancelled) {
          masteredIdsRef.current = local.masteredIds;
          highScoreRef.current = local.highScore;
          setMasteredIds(local.masteredIds);
          setHighScore(local.highScore);
        }
      }
    };
    loadProgress();
    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  const saveProgress = async (newMastered: string[], newHighScore: number) => {
    const deduped = Array.from(new Set(newMastered));
    const nextHigh = Math.max(highScoreRef.current, newHighScore);
    masteredIdsRef.current = deduped;
    highScoreRef.current = nextHigh;
    setMasteredIds(deduped);
    setHighScore(nextHigh);

    await persistLanguageProgress('chinese', deduped, nextHigh, user?.uid);
  };

  const filteredVocab = useMemo(() => {
    return fullVocabList.filter(item => {
      const matchesCategory = selectedCategory === 'all' || 
        (selectedCategory === 'custom' ? item.tags?.includes('custom-word') : item.category === selectedCategory);
      const q = searchQuery.toLowerCase();
      const matchesSearch = searchQuery === '' || 
        item.char.toLowerCase().includes(q) ||
        item.pinyin.toLowerCase().includes(q) ||
        item.vuk.toLowerCase().includes(q) ||
        item.translation.toLowerCase().includes(q) ||
        item.english.toLowerCase().includes(q) ||
        (item.radical && item.radical.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [fullVocabList, selectedCategory, searchQuery]);

  const toggleMastered = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const current = masteredIdsRef.current;
    let updated: string[];
    if (current.includes(id)) {
      updated = current.filter(mid => mid !== id);
    } else {
      updated = [...current, id];
      playSound('correct');
    }
    saveProgress(updated, highScoreRef.current);
  };

  const handleCopy = (item: VocabItem, e: React.MouseEvent) => {
    e.stopPropagation();
    const quoteInfo = getItemQuote(item);
    const pinyinText = getItemPinyin(item);
    const vukText = getItemVuk(item);
    const translationText = getItemTranslation(item);
    const englishText = getItemEnglish(item);
    const quoteMeaning = quoteInfo?.serbian || quoteInfo?.translation || '';

    const quoteSection = quoteInfo && quoteInfo.quote
      ? `\n\n📜 Izreka / Mudrost:\n${quoteInfo.quote}${quoteMeaning ? `\n"${quoteMeaning}"` : ''}` 
      : '';
    const textToCopy = `${item.emoji} ${item.char} [Pinyin: ${pinyinText}] (Vuk: "${vukText}")\n🇭🇷 Značenje: ${translationText}\n🇬🇧 English: ${englishText}${item.radical ? `\n🏮 Radikal: ${item.radical}` : ''}${quoteSection}\n\n✨ WiseFit Sanctuary Chinese #WiseFit #Hanzi`;

    const onCopied = () => {
      setCopiedId(item.id);
      playSound('correct');
      setTimeout(() => setCopiedId(null), 2000);
    };

    const fallbackCopy = () => {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = textToCopy;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        onCopied();
      } catch {}
    };

    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(textToCopy).then(onCopied).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  };

  const handleCopyQuizSocial = (vocab: VocabItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const pinyinText = getItemPinyin(vocab);
    const vukText = getItemVuk(vocab);
    const translationText = getItemTranslation(vocab);
    const englishText = getItemEnglish(vocab);
    const quoteInfo = getItemQuote(vocab);

    const quoteStr = quoteInfo ? `\n📜 Mudrost: ${quoteInfo.quote} ("${quoteInfo.translation}")` : '';
    const shareText = `🏮 Kineski Hanzi Kviz Izazov @ WiseFit:\n` +
      `${vocab.emoji} Znak: ${vocab.char}\n` +
      `🗣️ Pinyin: ${pinyinText} • Vuk: "${vukText}"\n` +
      `🇭🇷 Značenje: ${translationText}\n` +
      `🇬🇧 English: ${englishText}` +
      (vocab.radical ? `\n🏮 Radikal: ${vocab.radical}` : '') +
      quoteStr +
      `\n\n🎯 Možeš li prepoznati sve karaktere i njihovo značenje? Testiraj se na WiseFit!\n#WiseFit #LearnChinese #Hanzi #LanguageLearning #Kineski`;

    navigator.clipboard.writeText(shareText).then(() => {
      setQuizCopiedWordId(vocab.id);
      playSound('correct');
      setTimeout(() => setQuizCopiedWordId(null), 2500);
    });
  };

  const generateQuizRound = () => {
    setQuizStreak(0);
    setQuizScorePopup(null);
    setQuizCopiedWordId(null);
    setQuizShowHint(false);

    if (quizCategory === 'alphabet') {
      const pinyinAsVocab: VocabItem[] = [
        ...CHINESE_PINYIN_INITIALS.map(item => ({
          id: item.id,
          char: item.pinyin,
          pinyin: item.name,
          vuk: item.vuk,
          translation: `Vuk izgovor: "${item.vuk}" (Primer: ${item.exampleChar} ${item.exampleSr})`,
          english: `Pinyin ${item.pinyin.toUpperCase()} (${item.english})`,
          category: 'alphabet' as const,
          categoryLabel: 'Pinyin Glas',
          emoji: '🔤',
          radical: item.pinyin
        })),
        ...CHINESE_ESSENTIAL_RADICALS.map(item => ({
          id: item.id,
          char: item.char,
          pinyin: item.pinyin,
          vuk: item.vuk,
          translation: `${item.nameSr}: ${item.meaningSr}`,
          english: `Radical ${item.pinyin} (${item.meaningEn})`,
          category: 'alphabet' as const,
          categoryLabel: 'Korenski Radikal',
          emoji: '🧱',
          radical: item.pinyin
        }))
      ];

      const shuffled = [...pinyinAsVocab].sort(() => Math.random() - 0.5);
      const selected = shuffled.slice(0, Math.min(quizQuestionCount, shuffled.length));

      const questionsList: QuizQuestionItem[] = selected.map(vocab => {
        const types: ('meaning' | 'character' | 'listen' | 'pinyin')[] = ['meaning', 'character', 'listen', 'pinyin'];
        const questionType = types[Math.floor(Math.random() * types.length)];
        const wrongOthers = pinyinAsVocab.filter(p => p.id !== vocab.id).sort(() => Math.random() - 0.5).slice(0, 3);

        const correctOpt: QuizOptionItem = {
          vocabId: vocab.id,
          char: vocab.char,
          pinyin: vocab.pinyin,
          vuk: vocab.vuk,
          translation: vocab.translation,
          english: vocab.english,
          emoji: vocab.emoji,
          categoryLabel: vocab.categoryLabel,
          radical: vocab.radical,
          isCorrect: true
        };

        const wrongOpts: QuizOptionItem[] = wrongOthers.map(w => ({
          vocabId: w.id,
          char: w.char,
          pinyin: w.pinyin,
          vuk: w.vuk,
          translation: w.translation,
          english: w.english,
          emoji: w.emoji,
          categoryLabel: w.categoryLabel,
          radical: w.radical,
          isCorrect: false
        }));

        const allOptions = [correctOpt, ...wrongOpts].sort(() => Math.random() - 0.5);
        const correctIndex = allOptions.findIndex(o => o.isCorrect);

        return { vocab, options: allOptions, correctIndex, questionType };
      });

      setRoundQuestions(questionsList);
      setQuestionIdx(0);
      setSelectedAnswer(null);
      setIsAnswered(false);
      setLives(3);
      setScore(0);
      setQuizComplete(false);
      setQuizStarted(true);
      if (questionsList[0].questionType === 'listen') {
        setTimeout(() => speakChinese(questionsList[0].vocab.char, `quiz-${questionsList[0].vocab.id}`), 600);
      }
      return;
    }

    // Standard vocabulary pools (including 170 Core, 70 Basic, 100 Verbs, All 600+)
    let pool = [...fullVocabList];
    if (quizCategory === '170_core') {
      pool = fullVocabList.filter(v => 
        v.category === 'basic_70' || 
        v.category === 'glagoli' || 
        v.id.startsWith('c_basic_') || 
        v.id.startsWith('c_verb_')
      );
      if (pool.length < 10) pool = [...fullVocabList];
    } else if (quizCategory === 'basic_70') {
      pool = fullVocabList.filter(v => v.category === 'basic_70' || v.id.startsWith('c_basic_'));
      if (pool.length < 5) pool = [...fullVocabList];
    } else if (quizCategory === 'glagoli') {
      pool = fullVocabList.filter(v => v.category === 'glagoli' || v.id.startsWith('c_verb_'));
      if (pool.length < 5) pool = [...fullVocabList];
    } else if (quizCategory !== 'all') {
      pool = fullVocabList.filter(v => (v.category as string) === quizCategory || (quizCategory === 'imenice' && ((v.category as string) === 'imenice' || !['glagoli', 'pridevi'].includes(v.category as string))));
      if (pool.length < 5) pool = [...fullVocabList];
    }

    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, Math.min(quizQuestionCount, shuffled.length));
    
    const questionsList: QuizQuestionItem[] = selected.map(vocab => {
      let questionType: 'meaning' | 'character' | 'listen' | 'pinyin' = 'listen';
      if (quizDifficulty !== 'difficult') {
        const types: ('meaning' | 'character' | 'listen' | 'pinyin')[] = ['meaning', 'character', 'listen', 'pinyin'];
        questionType = types[Math.floor(Math.random() * types.length)];
      }

      let wrongShuffled: VocabItem[] = [];
      if (quizDifficulty === 'difficult') {
        const otherVocabs = fullVocabList.filter(v => v.id !== vocab.id && v.char !== vocab.char && v.emoji && v.emoji !== vocab.emoji);
        const uniqueEmojis: VocabItem[] = [];
        const seenEmojis = new Set<string>([vocab.emoji]);
        for (const cand of otherVocabs.sort(() => Math.random() - 0.5)) {
          if (!seenEmojis.has(cand.emoji)) {
            seenEmojis.add(cand.emoji);
            uniqueEmojis.push(cand);
            if (uniqueEmojis.length >= 3) break;
          }
        }
        wrongShuffled = uniqueEmojis;
      } else {
        const otherVocabs = fullVocabList.filter(v => v.id !== vocab.id && v.char !== vocab.char);
        wrongShuffled = otherVocabs.sort(() => Math.random() - 0.5).slice(0, 3);
      }
      
      const correctOpt: QuizOptionItem = {
        vocabId: vocab.id,
        char: vocab.char,
        pinyin: getItemPinyin(vocab),
        vuk: getItemVuk(vocab),
        translation: getItemTranslation(vocab),
        english: getItemEnglish(vocab),
        emoji: vocab.emoji || '✨',
        categoryLabel: vocab.categoryLabel,
        radical: vocab.radical,
        isCorrect: true
      };

      const wrongOpts: QuizOptionItem[] = wrongShuffled.map(w => ({
        vocabId: w.id,
        char: w.char,
        pinyin: getItemPinyin(w),
        vuk: getItemVuk(w),
        translation: getItemTranslation(w),
        english: getItemEnglish(w),
        emoji: w.emoji || '✨',
        categoryLabel: w.categoryLabel,
        radical: w.radical,
        isCorrect: false
      }));

      const allOptions = [correctOpt, ...wrongOpts].sort(() => Math.random() - 0.5);
      const correctIndex = allOptions.findIndex(o => o.isCorrect);

      return { vocab, options: allOptions, correctIndex, questionType };
    });

    setRoundQuestions(questionsList);
    setQuestionIdx(0);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setLives(3);
    setScore(0);
    setQuizComplete(false);
    setQuizStarted(true);
    
    if (quizDifficulty === 'difficult' || questionsList[0].questionType === 'listen') {
      setTimeout(() => speakChinese(questionsList[0].vocab.char, `quiz-${questionsList[0].vocab.id}`), 600);
    }
  };

  const handleAnswerSubmit = (optionIndex: number) => {
    if (isAnswered) return;
    setSelectedAnswer(optionIndex);
    setIsAnswered(true);
    
    const currentQ = roundQuestions[questionIdx];
    const isCorrect = optionIndex === currentQ.correctIndex;
    
    // Automatically play native speech audio so user learns pronunciation instantly!
    speakChinese(currentQ.vocab.char, `quiz-${currentQ.vocab.id}`);

    if (isCorrect) {
      playSound('correct');
      const nextStreak = quizStreak + 1;
      setQuizStreak(nextStreak);
      const bonus = nextStreak >= 3 ? Math.min(nextStreak * 2, 20) : 0;
      const basePts = quizDifficulty === 'difficult' ? 15 : 10;
      const ptsAdded = basePts + bonus;
      setScore(prev => prev + ptsAdded);

      setQuizScorePopup({
        id: Date.now(),
        text: bonus > 0 ? `+${ptsAdded} XP (🔥 ${nextStreak}x Niz!)` : `+${ptsAdded} XP`
      });
      setTimeout(() => setQuizScorePopup(null), 1800);

      if (!masteredIds.includes(currentQ.vocab.id)) {
        saveProgress([...masteredIds, currentQ.vocab.id], Math.max(highScore, score + ptsAdded));
      }
    } else {
      playSound('wrong');
      setQuizStreak(0);
      setLives(prev => Math.max(0, prev - 1));
    }
  };

  const handleNextQuestion = () => {
    if (lives <= 0) {
      setQuizComplete(true);
      playSound('complete');
      return;
    }

    if (questionIdx < roundQuestions.length - 1) {
      const nextIdx = questionIdx + 1;
      setQuestionIdx(nextIdx);
      setSelectedAnswer(null);
      setIsAnswered(false);
      setQuizShowHint(false);
      if (quizDifficulty === 'difficult' || roundQuestions[nextIdx].questionType === 'listen') {
        setTimeout(() => speakChinese(roundQuestions[nextIdx].vocab.char), 400);
      }
    } else {
      setQuizComplete(true);
      playSound('complete');
    }
  };

  // Keyboard shortcut listener for Quiz
  useEffect(() => {
    if (activeTab !== 'quiz' || !quizStarted || quizComplete) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) return;

      if (!isAnswered) {
        if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') {
          const idx = parseInt(e.key, 10) - 1;
          if (idx >= 0 && idx < (roundQuestions[questionIdx]?.options.length || 0)) {
            handleAnswerSubmit(idx);
          }
        }
      } else {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
          e.preventDefault();
          handleNextQuestion();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, quizStarted, quizComplete, isAnswered, questionIdx, roundQuestions, quizStreak, score]);

  const handleToggleWeaverSelect = (item: VocabItem) => {
    if (selectedWeaverItems.find(i => i.id === item.id)) {
      setSelectedWeaverItems(prev => prev.filter(i => i.id !== item.id));
    } else {
      if (selectedWeaverItems.length >= 3) return;
      setSelectedWeaverItems(prev => [...prev, item]);
    }
  };

  const weaveSentence = () => {
    if (selectedWeaverItems.length === 0) return;
    const wordsZh = selectedWeaverItems.map(i => i.char).join('');
    const wordsPy = selectedWeaverItems.map(i => i.pinyin).join(' ');
    const wordsVuk = selectedWeaverItems.map(i => i.vuk).join(' ');
    const wordsSer = selectedWeaverItems.map(i => i.translation.split('/')[0].trim()).join(', ');

    setWovenSentence({
      chinese: `在我的心中，我思考${wordsZh}`,
      pinyin: `Zài wǒ de xīn zhōng, wǒ sī kǎo ${wordsPy}`,
      vuk: `dzai vo de sin džong, vo si kao ${wordsVuk}`,
      serbian: `U mom srcu, promišljam o ${wordsSer} — putu do unutrašnjeg mira.`
    });
    speakChinese(`在我的心中，我思考${wordsZh}`);
  };

  const getRankInfo = (count: number) => {
    if (count >= 110) return { name: 'Kineski Mudrac (Shengren 圣人)', desc: 'Potpuno majstorstvo nad 135 visokonaponskih hanzi karaktera', icon: '👑' };
    if (count >= 70) return { name: 'Učenik Dao-a (Dashi 大师)', desc: 'Preko 70 usvojenih reči i stoik filozofskih pojmova', icon: '☯️' };
    if (count >= 35) return { name: 'Istraživač Hanzi-ja (Xuezhe 学者)', desc: 'Solidna baza svakodnevnog i poetičnog kineskog', icon: '🏮' };
    return { name: 'Početnik (Xinren 新人)', desc: 'Krenuli ste stazom usvajanja drevnih karaktera', icon: '🌱' };
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-6 border-zinc-200/80 dark:border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-500/10 text-red-500 border border-red-500/20">
              🇨🇳 135 Odabranih Hanzi Karaktera
            </span>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/10 text-amber-500 border border-amber-500/20">
              Pinyin & Vuk Transliteracija
            </span>
          </div>
          <h2 className={cn(
            "text-2xl md:text-3xl font-black tracking-tight mt-2 flex items-center gap-2",
            isGirlyMode ? "text-pink-950" : isDarkMode ? "text-zinc-50" : "text-zinc-900"
          )}>
            Kineski Hanzi Rečnik & Stoic Filosofija (中文)
          </h2>
          <p className="text-xs md:text-sm font-medium text-zinc-400 mt-1">
            Naučite ključne reči, glagole i mudrosti uz Vuk Karadžić izgovor, pinyin i vizuelne radikale.
          </p>
        </div>

        {/* View Mode Nav */}
        <div className="flex items-center gap-2 flex-wrap max-w-full">
          <div className={cn(
            "p-1.5 rounded-2xl border grid grid-cols-2 sm:grid-cols-3 md:flex md:flex-wrap items-center gap-1.5 w-full sm:w-auto",
            isDarkMode ? "bg-zinc-900 border-zinc-800" : "bg-zinc-100 border-zinc-200"
          )}>
            <button
              type="button"
              onClick={() => setActiveTab('learn')}
              className={cn(
                "px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 w-full md:w-auto text-center",
                activeTab === 'learn'
                  ? isGirlyMode ? "bg-pink-500 text-white" : "bg-red-600 text-white"
                  : isDarkMode ? "text-zinc-400 hover:text-zinc-200" : "text-zinc-600"
              )}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" /> <span className="truncate">Rečnik</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('canvas')}
              className={cn(
                "px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 w-full md:w-auto text-center",
                activeTab === 'canvas'
                  ? isGirlyMode ? "bg-pink-500 text-white" : "bg-red-600 text-white"
                  : isDarkMode ? "text-zinc-400 hover:text-zinc-200" : "text-zinc-600"
              )}
            >
              <LayoutGrid className="w-3.5 h-3.5 shrink-0" /> <span className="truncate">Canvas</span>
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('weaver'); setConfigTabMode('ai'); }}
              className={cn(
                "px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 w-full md:w-auto text-center",
                activeTab === 'weaver'
                  ? isGirlyMode ? "bg-pink-500 text-white shadow-lg shadow-pink-500/20" : "bg-amber-600 text-white shadow-lg shadow-amber-600/20"
                  : isDarkMode ? "text-zinc-400 hover:text-zinc-200" : "text-zinc-600"
              )}
            >
              <Bot className="w-3.5 h-3.5 text-amber-300 animate-pulse shrink-0" /> <span className="truncate">🤖 AI Prevod</span>
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('quiz'); generateQuizRound(); }}
              className={cn(
                "px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 w-full md:w-auto text-center",
                activeTab === 'quiz'
                  ? isGirlyMode ? "bg-pink-500 text-white" : "bg-red-600 text-white"
                  : isDarkMode ? "text-zinc-400 hover:text-zinc-200" : "text-zinc-600"
              )}
            >
              <Gamepad2 className="w-3.5 h-3.5 shrink-0" /> <span className="truncate">Kviz</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('flashcards')}
              className={cn(
                "px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 w-full md:w-auto text-center",
                activeTab === 'flashcards'
                  ? isGirlyMode ? "bg-pink-500 text-white shadow-lg shadow-pink-500/20" : "bg-red-600 text-white shadow-lg shadow-red-600/20"
                  : isDarkMode ? "text-zinc-400 hover:text-zinc-200" : "text-zinc-600"
              )}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse shrink-0" /> <span className="truncate">Flashcards 🎴</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('alphabet')}
              className={cn(
                "px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 w-full md:w-auto text-center",
                activeTab === 'alphabet'
                  ? isGirlyMode ? "bg-pink-500 text-white" : "bg-red-600 text-white"
                  : isDarkMode ? "text-zinc-400 hover:text-zinc-200" : "text-zinc-600"
              )}
            >
              <span className="shrink-0">🔤</span> <span className="truncate">Radikali</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('real-life')}
              className={cn(
                "px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 w-full md:w-auto text-center",
                activeTab === 'real-life'
                  ? isGirlyMode ? "bg-pink-500 text-white shadow-lg shadow-pink-500/20" : "bg-rose-600 text-white shadow-lg shadow-rose-600/20"
                  : isDarkMode ? "text-zinc-400 hover:text-zinc-200" : "text-zinc-600"
              )}
            >
              <Sparkles className="w-3.5 h-3.5 text-rose-400 animate-pulse shrink-0" /> <span className="truncate font-black">Real Life Primeri</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('tutor')}
              className={cn(
                "px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 w-full md:w-auto text-center relative",
                activeTab === 'tutor'
                  ? isGirlyMode ? "bg-pink-500 text-white shadow-lg shadow-pink-500/25 ring-2 ring-pink-400" : "bg-amber-600 text-white shadow-lg shadow-amber-600/25 ring-2 ring-amber-400"
                  : isDarkMode ? "text-amber-400 hover:text-amber-300 hover:bg-zinc-800/80" : "text-amber-700 hover:bg-amber-100/80"
              )}
            >
              <div className="w-4 h-4 rounded-full overflow-hidden border border-white/50 shrink-0">
                <img src="/assets/aistudio/image_9f8b00ad.png" alt="Alice" className="w-full h-full object-cover" />
              </div>
              <span className="truncate font-black">AI Tutor Alice 👩🏻‍🏫</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping absolute -top-0.5 -right-0.5" />
            </button>
          </div>

          <div className={cn(
            "px-3 py-2 sm:py-1.5 rounded-xl flex items-center gap-2 border font-mono text-xs font-black shrink-0",
            isDarkMode ? "bg-zinc-900 border-zinc-800 text-red-400" : "bg-red-50 border-red-100 text-red-700"
          )}>
            <Trophy className="w-4 h-4 text-red-500 fill-red-500 animate-pulse shrink-0" />
            <span>{masteredIds.length}/{fullVocabList.length}</span>
          </div>
        </div>

        {/* QUICK AI FEATURES BANNER */}
        <div className={cn(
          "p-3.5 rounded-2xl border flex items-center justify-between gap-3 flex-wrap shadow-md",
          isDarkMode ? "bg-gradient-to-r from-red-950/60 via-amber-950/40 to-zinc-900 border-amber-500/40" : "bg-gradient-to-r from-red-50 via-amber-50 to-orange-50 border-amber-200"
        )}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-amber-500 shrink-0 shadow">
              <img src="/assets/aistudio/image_9f8b00ad.png" alt="Alice" className="w-full h-full object-cover" />
            </div>
            <div className="text-xs">
              <div className="flex items-center gap-2">
                <span className="font-black text-amber-400 dark:text-amber-300">Upoznajte Alice (爱丽丝老师) — Tvoj AI Mentor za Kineski!</span>
                <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">Novo</span>
              </div>
              <p className="text-[11px] text-zinc-400">
                Pita te pitanja, nudi gotove rečenice sa prevodom, i svaku reč možeš kliknuti za izgovor i značenje.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => setActiveTab('tutor')}
              className={cn(
                "flex-1 sm:flex-initial px-3.5 py-2 rounded-xl text-xs font-black transition-all shadow-md flex items-center justify-center gap-1.5 shrink-0",
                isGirlyMode ? "bg-pink-600 hover:bg-pink-500 text-white shadow-pink-500/20" : "bg-amber-600 hover:bg-amber-500 text-white shadow-amber-500/20"
              )}
            >
              <span>👩🏻‍🏫 Razgovaraj sa Alice</span>
            </button>
            <button
              onClick={() => setActiveTab('real-life')}
              className="flex-1 sm:flex-initial px-3 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white transition-all shadow-md flex items-center justify-center gap-1.5 shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-rose-200 shrink-0" />
              <span>Real Life Primeri 🖼️</span>
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {/* REČNIK / DICTIONARY VIEW */}
        {activeTab === 'learn' && (
          <motion.div key="learn-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
            {/* Rank Banner */}
            <div className={cn(
              "p-5 rounded-3xl border flex flex-col md:flex-row items-center justify-between gap-4",
              isDarkMode ? "bg-gradient-to-r from-red-950/40 via-zinc-900 to-zinc-950 border-red-500/20" : "bg-gradient-to-r from-red-50 via-white to-red-50/50 border-red-100"
            )}>
              <div className="flex items-center gap-3">
                <span className="text-3xl">{getRankInfo(masteredIds.length).icon}</span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black uppercase text-red-500 font-mono">Čin Hanzi Akademije:</span>
                    <span className="text-sm font-black tracking-tight">{getRankInfo(masteredIds.length).name}</span>
                  </div>
                  <p className="text-xs text-zinc-400">{getRankInfo(masteredIds.length).desc}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right font-mono text-xs font-bold text-red-500">
                  Savladano {Math.round((masteredIds.length / VOCAB_DATA.length) * 100)}% hanzi karaktera
                </div>
                <button
                  onClick={() => setActiveTab('flashcards')}
                  className={cn(
                    "px-3.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md transition-all active:scale-95 text-white",
                    isGirlyMode ? "bg-pink-500 hover:bg-pink-400" : "bg-red-600 hover:bg-red-500 shadow-red-600/20"
                  )}
                >
                  <Layers className="w-3.5 h-3.5" /> Flashcards Igra 🎴
                </button>
              </div>
            </div>

            {/* Filter controls */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 w-full md:w-auto">
                <div className="relative flex-1 md:w-72">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="text"
                    placeholder="Pretraži karaktere, pinyin, radikal ili prevod..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={cn(
                      "w-full pl-10 pr-4 py-2 rounded-xl text-xs font-medium border outline-none transition-all",
                      isDarkMode ? "bg-zinc-900 border-zinc-800 text-zinc-100 focus:border-red-500" : "bg-white border-zinc-200 text-zinc-900 focus:border-red-500"
                    )}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setDictExplorerInitialQuery(searchQuery || '');
                    setIsDictExplorerOpen(true);
                  }}
                  className={cn(
                    "px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 shrink-0 border shadow-md cursor-pointer active:scale-95 text-white whitespace-nowrap",
                    isGirlyMode
                      ? "bg-pink-500 hover:bg-pink-400 border-pink-400"
                      : "bg-red-600 hover:bg-red-500 border-red-500 shadow-red-600/20"
                  )}
                  title="Otvori bazu od 125,369 CC-CEDICT reči i pretraži bilo koji pojam"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>+ CC-CEDICT (125k)</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1">
                {[
                  { id: 'all', label: `Sve (${fullVocabList.length})` },
                  { id: 'basic_70', label: '🌱 70 Osnovnih' },
                  { id: 'glagoli', label: '⚡ 100 Glagola' },
                  ...(savedCustomWords.length > 0 ? [{ id: 'custom', label: `🤖 Sačuvano (${savedCustomWords.length})` }] : []),
                  { id: 'strofa_1', label: ' Strofa 1' },
                  { id: 'refren', label: ' Refren' },
                  { id: 'svakodnevno', label: ' Svakodnevno' },
                  { id: 'zdravlje', label: ' Zdravlje' },
                  { id: 'posao_tehnologija', label: ' Posao & Tehnologija' },
                  { id: 'hrana', label: ' Hrana' },
                  { id: 'vreme_brojevi', label: ' Vreme & Brojevi' },
                  { id: 'emocije', label: ' Emocije' },
                  { id: 'filozofija', label: ' Filozofija Stoik' }
                ].map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={cn(
                      "px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border",
                      selectedCategory === cat.id
                        ? "bg-red-600 text-white border-red-600 shadow-sm"
                        : isDarkMode ? "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200" : "bg-white border-zinc-200 text-zinc-600"
                    )}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredVocab.length === 0 && (
              <div className={cn(
                "p-8 rounded-3xl border text-center space-y-4 my-4",
                isDarkMode ? "bg-zinc-900/60 border-zinc-800" : "bg-zinc-50 border-zinc-200"
              )}>
                <BookOpen className="w-10 h-10 text-zinc-500 mx-auto" />
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-white">Nema pronađenih reči za "{searchQuery}" u trenutnom prikazu</h4>
                  <p className="text-xs text-zinc-400 max-w-md mx-auto">
                    Pretražite kompletnu integrisanu bazu od 125,369 CC-CEDICT unosa i jednim klikom dodajte pojam u svoj rečnik i kviz.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDictExplorerInitialQuery(searchQuery);
                    setIsDictExplorerOpen(true);
                  }}
                  className={cn(
                    "px-5 py-2.5 rounded-xl text-xs font-bold text-white transition-all inline-flex items-center gap-2 shadow-lg cursor-pointer active:scale-95",
                    isGirlyMode ? "bg-pink-500 hover:bg-pink-400" : "bg-red-600 hover:bg-red-500 shadow-red-600/30"
                  )}
                >
                  <Search className="w-4 h-4" />
                  <span>Pretraži "{searchQuery}" u CC-CEDICT (125,369 Reči) 🚀</span>
                </button>
              </div>
            )}

            {/* Grid of Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-5">
              {filteredVocab.map(item => {
                const isMastered = masteredIds.includes(item.id);
                const isSpeaking = isPronouncing === item.id;

                return (
                  <div
                    key={item.id}
                    className={cn(
                      "p-5 rounded-3xl border transition-all duration-200 flex flex-col justify-between relative overflow-hidden group hover:scale-[1.01] shadow-sm",
                      isMastered 
                        ? (isDarkMode ? "bg-emerald-950/30 border-emerald-500/40" : "bg-emerald-50/90 border-emerald-200")
                        : (isDarkMode ? "bg-zinc-900/90 border-zinc-800/90 hover:border-red-500/50 shadow-md" : "bg-white border-zinc-200/90 hover:border-red-300 hover:shadow-md")
                    )}
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-3xl filter drop-shadow-sm select-none">{item.emoji || '✨'}</span>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className={cn(
                              "text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md font-mono border",
                              isDarkMode ? "bg-zinc-800/90 text-zinc-300 border-zinc-700" : "bg-zinc-100 text-zinc-700 border-zinc-200"
                            )}>
                              {item.categoryLabel}
                            </span>
                            {item.radical && (
                              <span className={cn(
                                "text-[10px] font-bold font-mono px-2 py-0.5 rounded-md border",
                                isDarkMode
                                  ? "text-red-300 bg-red-500/15 border-red-500/30"
                                  : "text-red-700 bg-red-50 border-red-200"
                              )}>
                                Radikal: {item.radical}
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          onClick={(e) => toggleMastered(item.id, e)}
                          className={cn(
                            "p-2 rounded-xl border transition-all flex-shrink-0",
                            isMastered 
                              ? "bg-emerald-500 text-white border-emerald-500 shadow-sm" 
                              : isDarkMode ? "bg-zinc-800 text-zinc-400 border-zinc-700 hover:text-zinc-200" : "bg-zinc-100 text-zinc-500 border-zinc-200 hover:text-zinc-800"
                          )}
                          title={isMastered ? "Savladano" : "Označi kao savladano"}
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="space-y-1.5 pt-1">
                        <div className="flex items-baseline justify-between gap-2 flex-wrap">
                          <h3 className={cn(
                            "text-4xl font-serif font-black tracking-wide",
                            isDarkMode ? "text-red-400" : "text-red-600"
                          )}>
                            {item.char}
                          </h3>
                          <span className={cn(
                            "text-xs font-mono font-extrabold px-2.5 py-1 rounded-lg border",
                            isDarkMode
                              ? "text-amber-300 bg-amber-500/15 border-amber-400/35"
                              : "text-amber-900 bg-amber-100/90 border-amber-300"
                          )}>
                            Pinyin: {getItemPinyin(item)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-1.5 font-mono text-xs pt-0.5">
                          <div className="flex items-center gap-1.5">
                            <span className={cn(
                              "font-bold px-1.5 py-0.5 rounded border",
                              isDarkMode
                                ? "text-emerald-300 bg-emerald-500/15 border-emerald-400/35"
                                : "text-emerald-800 bg-emerald-50 border-emerald-200"
                            )}>Vuk:</span>
                            <span className={cn("font-black text-sm", isDarkMode ? "text-zinc-100" : "text-zinc-900")}>
                              "{getItemVuk(item)}"
                            </span>
                          </div>
                          {isAdmin && (
                            <button
                              onClick={(e) => openEditModal(item, e)}
                              className={cn(
                                "px-2 py-0.5 rounded text-[10px] font-bold transition-all flex items-center gap-1 border",
                                isDarkMode
                                  ? "bg-amber-500/15 text-amber-200 hover:bg-amber-500/25 border-amber-400/35"
                                  : "bg-amber-100 text-amber-900 hover:bg-amber-200 border-amber-300"
                              )}
                              title="Uredi izgovor / izreku (Petar / Admin)"
                            >
                              <Pencil className="w-3 h-3" /> Uredi
                            </button>
                          )}
                        </div>
                      </div>

                      <div className={cn(
                        "border-t pt-3 space-y-1.5",
                        isDarkMode ? "border-zinc-800" : "border-zinc-200"
                      )}>
                        <p className={cn("text-[15px] font-extrabold leading-snug", isDarkMode ? "text-emerald-300" : "text-emerald-800")}>
                          🇭🇷 {getItemTranslation(item)}
                        </p>
                        <p className={cn("text-[13px] font-bold leading-snug", isDarkMode ? "text-sky-300" : "text-sky-700")}>
                          🇬🇧 {getItemEnglish(item)}
                        </p>
                        {(() => {
                          const quoteInfo = getItemQuote(item);
                          const formattedQuote = formatChineseQuoteForDisplay(quoteInfo);
                          const quoteAudioId = `quote-${item.id}`;
                          const isSpeakingQuote = isPronouncing === quoteAudioId;
                          const badgeColors =
                            quoteInfo.kind === '成语'
                              ? isDarkMode
                                ? 'bg-rose-500/20 text-rose-300 border-rose-400/40'
                                : 'bg-rose-100 text-rose-800 border-rose-300'
                              : quoteInfo.kind === '谚语'
                                ? isDarkMode
                                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                                  : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                : isDarkMode
                                  ? 'bg-violet-500/20 text-violet-300 border-violet-400/40'
                                  : 'bg-violet-100 text-violet-800 border-violet-300';
                          const accentBorder =
                            quoteInfo.kind === '成语'
                              ? isDarkMode ? 'border-l-rose-400 border-rose-400/30' : 'border-l-rose-500 border-rose-200'
                              : quoteInfo.kind === '谚语'
                                ? isDarkMode ? 'border-l-emerald-400 border-emerald-400/30' : 'border-l-emerald-500 border-emerald-200'
                                : isDarkMode ? 'border-l-violet-400 border-violet-400/30' : 'border-l-violet-500 border-violet-200';

                          return (
                            <div className={cn(
                              "leading-snug border border-l-2 p-3.5 rounded-xl flex items-start justify-between gap-2.5 mt-2.5 transition-all",
                              isDarkMode
                                ? "bg-zinc-950/95 shadow-inner"
                                : "bg-amber-50/75 shadow-sm",
                              accentBorder
                            )}>
                              <div className="flex items-start gap-2 min-w-0 flex-1">
                                <span className="text-sm shrink-0 mt-0.5">💡</span>
                                <div className="space-y-1.5 min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className={cn(
                                      "text-[9px] font-mono font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded border",
                                      badgeColors
                                    )}>
                                      {quoteInfo.kind === '成语'
                                        ? '成语 Idiom'
                                        : quoteInfo.kind === '谚语'
                                          ? '谚语 Poslovica'
                                          : '古训 Mudrost'}
                                    </span>
                                  </div>
                                  <ChineseQuoteLines
                                    quoteInfo={quoteInfo}
                                    highlightChar={item.char}
                                    isDarkMode={isDarkMode}
                                  />
                                </div>
                              </div>
                              <div className="flex flex-col items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    speakChinese(formattedQuote.hanziQuote, quoteAudioId);
                                  }}
                                  className={cn(
                                    "p-1.5 rounded-lg transition-all shrink-0 cursor-pointer",
                                    isSpeakingQuote
                                      ? "bg-red-600 text-white animate-pulse"
                                      : isDarkMode
                                        ? "text-amber-300 hover:text-white hover:bg-amber-500/25"
                                        : "text-amber-800 hover:bg-amber-200/80"
                                  )}
                                  title="Poslušaj izgovor izreke / idioma"
                                >
                                  <Volume2 className="w-3.5 h-3.5" />
                                </button>
                                {isAdmin && (
                                  <button
                                    type="button"
                                    onClick={(e) => openEditModal(item, e)}
                                    className={cn(
                                      "p-1.5 rounded-lg transition-all shrink-0 cursor-pointer",
                                      isDarkMode
                                        ? "text-amber-300 hover:text-white hover:bg-amber-500/25"
                                        : "text-amber-800 hover:bg-amber-200/80"
                                    )}
                                    title="Uredi izreku i izgovor"
                                  >
                                    <Pencil className="w-3 h-3" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const sectionLines = formattedQuote.sections
                                      .map((s) => `${s.label}: ${s.text}`)
                                      .join('\n');
                                    const qText = `📜 Izreka: ${formattedQuote.hanziQuote}${formattedQuote.pinyin ? `\n${formattedQuote.pinyin}` : ''}${sectionLines ? `\n${sectionLines}` : ''}\n\n✨ WiseFit Sanctuary #WiseFit #ChineseQuote`;
                                    handleCopyConfigText(qText);
                                  }}
                                  className={cn(
                                    "p-1.5 rounded-lg transition-all shrink-0 cursor-pointer",
                                    isDarkMode
                                      ? "text-amber-300 hover:text-white hover:bg-amber-500/25"
                                      : "text-amber-800 hover:bg-amber-200/80"
                                  )}
                                  title="Kopiraj ovu izreku/mudrost"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    </div>

                    <div className={cn(
                      "flex items-center justify-between gap-2 mt-5 pt-3 border-t",
                      isDarkMode ? "border-zinc-800" : "border-zinc-200"
                    )}>
                      <button
                        onClick={() => speakChinese(item.char, item.id)}
                        className={cn(
                          "px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border",
                          isSpeaking 
                            ? "bg-red-600 text-white border-red-600 animate-pulse" 
                            : isDarkMode ? "bg-zinc-800/90 hover:bg-zinc-700 text-zinc-100 border-zinc-700" : "bg-zinc-100 hover:bg-zinc-200 text-zinc-800 border-zinc-200"
                        )}
                      >
                        <Volume2 className={cn("w-4 h-4", isDarkMode ? "text-red-400" : "text-red-500")} />
                        <span>Izgovor</span>
                      </button>

                      <button
                        onClick={(e) => handleCopy(item, e)}
                        className={cn(
                          "p-2 rounded-xl text-xs transition-all border",
                          copiedId === item.id ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500" : "bg-transparent border-transparent text-zinc-400 hover:text-zinc-200"
                        )}
                      >
                        {copiedId === item.id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* EMOJI VISUAL CANVAS VIEW */}
        {activeTab === 'canvas' && (
          <motion.div key="canvas-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
            <div className="p-4 rounded-2xl bg-gradient-to-r from-red-500/10 to-amber-500/10 border border-red-500/20 text-xs text-red-400 font-medium">
              🎨 <strong>Vizuelni Emodži Canvas:</strong> Brzo pamćenje karaktera uz visoko uočljive emodžije i radikale!
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {filteredVocab.map(item => (
                <div
                  key={`canvas-${item.id}`}
                  onClick={() => speakChinese(item.char, item.id)}
                  className={cn(
                    "p-4 rounded-2xl border text-center flex flex-col items-center justify-between cursor-pointer hover:scale-105 transition-all",
                    isDarkMode ? "bg-zinc-900/60 border-zinc-800 hover:border-red-500/50" : "bg-white border-zinc-200 shadow-sm hover:border-red-300"
                  )}
                >
                  <span className="text-4xl my-2 filter drop-shadow-sm select-none">{item.emoji || '✨'}</span>
                  <div className="space-y-0.5 w-full">
                    <p className="text-2xl font-serif font-black text-red-500">{item.char}</p>
                    <p className="text-[10px] font-mono font-bold text-amber-500">{item.pinyin}</p>
                    <p className="text-[10px] font-mono font-bold text-emerald-500">"{item.vuk}"</p>
                    <p className="text-[10px] font-medium text-zinc-400 truncate w-full">{item.translation}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* AI SENTENCE WEAVER / DRAG & DROP CREATIVE STUDIO */}
        {activeTab === 'weaver' && (
          <motion.div key="weaver-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
            
            {/* CREATIVITY TAGLINE BANNER */}
            <div className="p-4 md:p-5 rounded-3xl bg-gradient-to-r from-amber-600/20 via-orange-500/20 to-amber-700/20 border border-amber-500/40 text-center space-y-1.5 shadow-lg">
              <p className="text-xl md:text-2xl font-black font-serif text-amber-400 tracking-wide flex items-center justify-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400 animate-pulse" />
                Learn language by creativity, that's the idea.
                <Sparkles className="w-5 h-5 text-amber-400 animate-pulse" />
              </p>
              <p className="text-xs md:text-sm text-amber-200/90 font-medium italic">
                "Uči jezik kroz kreativnost, to je ideja." — Izaberite reči, prevucite ih i sklopite sopstvene rečenice!
              </p>
            </div>

            {/* CONFIGURATOR MODE SWITCHER TABS */}
            <div className="grid grid-cols-3 gap-1 sm:gap-2 p-1.5 rounded-2xl bg-zinc-900/80 border border-amber-500/30 max-w-xl mx-auto w-full">
              <button
                onClick={() => setConfigTabMode('ai')}
                className={cn(
                  "min-w-0 py-2.5 px-1 sm:px-3 rounded-xl text-[11px] sm:text-xs font-bold transition-all flex items-center justify-center gap-1 sm:gap-1.5 text-center",
                  configTabMode === 'ai'
                    ? "bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white shadow-md font-black ring-1 ring-amber-400/50"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-800"
                )}
              >
                <Bot className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300 animate-pulse shrink-0" />
                <span className="truncate">🤖 AI Prevod<span className="hidden sm:inline"> sa Emodžijima</span></span>
              </button>

              <button
                onClick={() => setConfigTabMode('dnd')}
                className={cn(
                  "min-w-0 py-2.5 px-1 sm:px-3 rounded-xl text-[11px] sm:text-xs font-bold transition-all flex items-center justify-center gap-1 sm:gap-1.5 text-center",
                  configTabMode === 'dnd'
                    ? "bg-amber-600 text-white shadow-md font-black"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-800"
                )}
              >
                <GripVertical className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span className="truncate">🎨 Drag & Drop<span className="hidden sm:inline"> Studio</span></span>
              </button>

              <button
                onClick={() => setConfigTabMode('dropdown')}
                className={cn(
                  "min-w-0 py-2.5 px-1 sm:px-3 rounded-xl text-[11px] sm:text-xs font-bold transition-all flex items-center justify-center gap-1 sm:gap-1.5 text-center",
                  configTabMode === 'dropdown'
                    ? "bg-amber-600 text-white shadow-md font-black"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-800"
                )}
              >
                <Sliders className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span className="truncate">⚡ Meni<span className="hidden sm:inline"> Izbor</span></span>
              </button>
            </div>

            {/* MODE 0: AI SENTENCE CONFIGURATOR & TRANSLATOR (WITH EMOJIS) */}
            {configTabMode === 'ai' && (
              <div className="space-y-6">
                {/* 1. TOP PROMINENT AI TRANSLATOR & INPUT FIELD (AT THE VERY TOP) */}
                <div className={cn(
                  "p-5 md:p-6 rounded-3xl border space-y-4 shadow-xl relative overflow-hidden",
                  isDarkMode 
                    ? "bg-gradient-to-br from-zinc-900 via-zinc-900/95 to-amber-950/25 border-amber-500/50 shadow-amber-500/5" 
                    : "bg-gradient-to-br from-white via-amber-50/50 to-orange-50/40 border-amber-300 shadow-amber-500/10"
                )}>
                  {/* Header with Title and Model/Engine Selector */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b pb-3.5 border-zinc-800/80">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-md shadow-amber-500/20">
                        <Bot className="w-5 h-5 text-white" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base md:text-lg font-black tracking-tight flex items-center gap-2 flex-wrap">
                          <span>AI Konfigurator & Prevodilac Kineskih Rečenica</span>
                          <span className="text-[10px] sm:text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 font-mono shrink-0">
                            普通话 + Emodžiji
                          </span>
                        </h3>
                        <p className="text-xs text-zinc-400 break-words">
                          Unesite reč ili rečenicu — AI prevodi na mandarinski uz pinyin sa tonovima, Vuk transkripciju, emodžije i analizu!
                        </p>
                      </div>
                    </div>

                    {/* AI Engine Selector Pills */}
                    <div className="flex items-center gap-1 p-1 rounded-2xl bg-zinc-950/70 border border-zinc-800 self-start md:self-auto overflow-x-auto max-w-full">
                      {[
                        { id: 'auto', label: '🤖 Auto (Pametan Izbor)', desc: 'Claude & Gemini hibrid' },
                        { id: 'claude', label: '⚡ Claude AI', desc: 'Anthropic Haiku & Sonnet' },
                        { id: 'gemini', label: '✨ Gemini AI', desc: 'Google Gemini Flash' },
                        { id: 'offline', label: '📖 Rečnik (Instant)', desc: 'Brzi lokalni lingvista' },
                      ].map((eng) => (
                        <button
                          key={eng.id}
                          type="button"
                          onClick={() => setAiEngine(eng.id as any)}
                          className={cn(
                            "px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-all whitespace-nowrap flex items-center gap-1",
                            aiEngine === eng.id
                              ? "bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-md scale-100"
                              : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60"
                          )}
                          title={eng.desc}
                        >
                          {eng.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* VISUALLY ELEVATED TEXT INPUT FIELD */}
                  <div className="space-y-3">
                    <div className="relative group">
                      <div className="absolute -inset-0.5 bg-gradient-to-r from-amber-500/30 via-orange-500/20 to-amber-500/30 rounded-2xl blur opacity-75 group-focus-within:opacity-100 transition duration-300 pointer-events-none" />
                      <textarea
                        value={aiInputSentence}
                        onChange={(e) => setAiInputSentence(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                            handleTranslateWithAi();
                          }
                        }}
                        placeholder="Unesite reč ili rečenicu na engleskom ili srpskom (npr. 'wind', 'The wind brings quiet wisdom', 'mir i mudrost')..."
                        rows={3}
                        className={cn(
                          "relative w-full p-4 rounded-2xl border text-sm sm:text-base font-medium transition-all outline-none resize-none pr-10",
                          isDarkMode 
                            ? "bg-zinc-950/90 border-amber-500/30 text-zinc-100 focus:border-amber-400 focus:ring-2 focus:ring-amber-500/20 placeholder:text-zinc-500" 
                            : "bg-white border-amber-300 text-zinc-900 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 shadow-inner placeholder:text-zinc-400"
                        )}
                      />
                      {aiInputSentence && (
                        <button
                          type="button"
                          onClick={() => setAiInputSentence('')}
                          className="absolute top-3.5 right-3.5 p-1.5 rounded-xl text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-all z-10"
                          title="Obriši tekst"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
                      <div className="flex items-center gap-2 text-[11px] text-zinc-400 font-mono">
                        <span className="hidden sm:inline">💡 Prečica: <kbd className="px-1.5 py-0.5 rounded bg-zinc-800 text-amber-300 font-bold border border-zinc-700">Ctrl/Cmd + Enter</kbd> za instant prevod</span>
                        <span className="text-zinc-500">|</span>
                        <span>{aiInputSentence.length} znakova</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleTranslateWithAi()}
                        disabled={isAiTranslating || !aiInputSentence.trim()}
                        className={cn(
                          "w-full sm:w-auto px-6 py-3 sm:py-2.5 rounded-2xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2 shadow-lg",
                          isAiTranslating || !aiInputSentence.trim()
                            ? "bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700"
                            : "bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white hover:brightness-110 shadow-amber-500/25 active:scale-95"
                        )}
                      >
                        {isAiTranslating ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                            <span>AI Prevodi i Analizira...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                            <span>✨ Prevedi na Kineski ({aiEngine === 'claude' ? 'Claude' : aiEngine === 'gemini' ? 'Gemini' : aiEngine === 'offline' ? 'Rečnik' : 'AI'})</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* QUICK INSPIRATION CHIPS ROW (Fast 1-click test right under input) */}
                  <div className="space-y-2 pt-2 border-t border-zinc-800/80 min-w-0">
                    <label className="text-[11px] font-mono font-bold uppercase text-amber-400/90 block leading-snug">
                      ⚡ Brzi Primeri za Test (kliknite za trenutni prevod sa emodžijima):
                    </label>
                    <div className="flex flex-wrap gap-1.5 w-full min-w-0">
                      {[
                        { en: "wind", label: "🌬️ wind (vetar)" },
                        { en: "The wind brings wisdom", label: "💨 The wind brings wisdom" },
                        { en: "water and river", label: "🌊 water & river" },
                        { en: "peace and wisdom", label: "🕊️ peace & wisdom" },
                        { en: "sun and light", label: "☀️ sun & light" },
                        { en: "true friendship", label: "🤝 true friendship" },
                        { en: "quiet mountain", label: "⛰️ quiet mountain" },
                        { en: "nature and patience", label: "🍃 nature & patience" },
                        { en: "joy and strength", label: "🦁 joy & strength" },
                      ].map((item, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setAiInputSentence(item.en);
                            handleTranslateWithAi(item.en);
                          }}
                          className={cn(
                            "max-w-full min-w-0 overflow-hidden px-2.5 py-1.5 rounded-xl text-xs transition-all border text-left flex items-center gap-1.5 cursor-pointer",
                            isDarkMode 
                              ? "bg-zinc-800/70 border-zinc-700/80 text-zinc-300 hover:bg-amber-950/40 hover:border-amber-500/50 hover:text-white" 
                              : "bg-white border-zinc-300 text-zinc-700 hover:bg-amber-50"
                          )}
                        >
                          <span className="font-medium truncate">{item.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Error message if any */}
                {aiTranslationError && (
                  <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-medium flex items-center gap-2">
                    <XCircle className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>{aiTranslationError}</span>
                  </div>
                )}

                {/* Translation Result Display Card */}
                {aiTranslationResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      "p-4 sm:p-6 rounded-3xl border space-y-5 sm:space-y-6 shadow-2xl relative overflow-hidden",
                      isDarkMode 
                        ? "bg-gradient-to-br from-zinc-950 via-zinc-900 to-amber-950/30 border-amber-500/50" 
                        : "bg-white border-amber-300"
                    )}
                  >
                    {/* Subtle decorative glow */}
                    <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

                    {/* Top Badges & Actions */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3.5 border-zinc-800/80">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[11px] font-mono font-bold uppercase bg-amber-500/20 text-amber-400 px-2.5 py-1 rounded-full border border-amber-500/30 flex items-center gap-1">
                          <span>🇨🇳</span> Kineski Prevod sa Emodžijima
                        </span>
                        {aiTranslationResult.source === 'claude' && (
                          <span className="text-[10px] font-mono text-purple-300 font-bold px-2 py-0.5 rounded-full bg-purple-500/20 border border-purple-500/40 flex items-center gap-1">
                            <span>⚡ Claude AI</span>
                            {aiTranslationResult.model && <span className="opacity-75">({aiTranslationResult.model})</span>}
                          </span>
                        )}
                        {aiTranslationResult.source === 'gemini' && (
                          <span className="text-[10px] font-mono text-cyan-300 font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-500/40 flex items-center gap-1">
                            <span>✨ Gemini AI</span>
                            {aiTranslationResult.model && <span className="opacity-75">({aiTranslationResult.model})</span>}
                          </span>
                        )}
                        {(aiTranslationResult.source === 'offline-dictionary' || aiTranslationResult.source === 'offline-dictionary-fallback') && (
                          <span className="text-[10px] font-mono text-emerald-300 font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center gap-1">
                            <span>📖 Lingvistički Rečnik (Instant)</span>
                          </span>
                        )}
                        <span className="text-[10px] font-mono text-zinc-400 px-2 py-0.5 rounded-full bg-zinc-800/80 border border-zinc-700">
                          普通话 (Mandarin)
                        </span>
                      </div>


                        {/* Mobile-Friendly Grid: 3 Equal Buttons on Mobile, Flex on Desktop */}
                        <div className="grid grid-cols-3 sm:flex sm:items-center gap-1.5 sm:gap-2 w-full sm:w-auto">
                          <button
                            type="button"
                            onClick={() => speakChinese(aiTranslationResult.chinese)}
                            className="min-w-0 px-2 sm:px-3 py-2.5 sm:py-1.5 rounded-xl text-xs font-bold bg-amber-600/20 hover:bg-amber-600 text-amber-300 hover:text-white border border-amber-500/30 transition-all flex items-center justify-center gap-1 sm:gap-1.5 text-center"
                            title="Poslušaj audio izgovor cele rečenice"
                          >
                            <Volume2 className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                            <span className="truncate">Slušaj</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleCopyAiResult(aiTranslationResult.chineseWithEmojis)}
                            className={cn(
                              "min-w-0 px-2 sm:px-3 py-2.5 sm:py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1 sm:gap-1.5 text-center",
                              aiCopiedResult
                                ? "bg-emerald-600 text-white border-emerald-500"
                                : isDarkMode ? "bg-zinc-800 border-zinc-700 text-zinc-300 hover:text-white" : "bg-zinc-100 border-zinc-300 text-zinc-700"
                            )}
                            title="Kopiraj kompletan odgovor sa emodžijima"
                          >
                            {aiCopiedResult ? <Check className="w-3.5 h-3.5 shrink-0 text-emerald-300" /> : <Copy className="w-3.5 h-3.5 shrink-0" />}
                            <span className="truncate">{aiCopiedResult ? 'Kopirano' : 'Kopiraj'}</span>
                          </button>

                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.92 }}
                            animate={justSavedAllAi ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                            onClick={handleSaveAllAiWords}
                            className={cn(
                              "min-w-0 px-2 sm:px-3 py-2.5 sm:py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1 sm:gap-1.5 text-center",
                              justSavedAllAi
                                ? "bg-emerald-500 text-white border-emerald-400 shadow-lg shadow-emerald-500/30"
                                : "bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-black border-amber-500/30"
                            )}
                            title="Sačuvaj kombinovanu reč/frazu (i pojedinačne reči ako fraza ima više reči) u rečnik i flashcards"
                          >
                            {justSavedAllAi ? (
                              <>
                                <Check className="w-3.5 h-3.5 shrink-0 stroke-[3]" />
                                <span className="truncate">Sačuvano!</span>
                              </>
                            ) : (
                              <>
                                <BookmarkPlus className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate">Sačuvaj</span>
                              </>
                            )}
                          </motion.button>
                        </div>
                      </div>

                      {/* BIG CHINESE DISPLAY WITH EMOJIS */}
                      <div className="text-center py-4 px-2 space-y-2">
                        <div className="text-2xl sm:text-3xl md:text-4xl font-black font-serif tracking-wide leading-relaxed text-amber-100 drop-shadow-sm select-all">
                          {aiTranslationResult.chineseWithEmojis}
                        </div>

                        {/* Pronunciation & Translations */}
                        <div className="max-w-xl mx-auto space-y-1.5 pt-2">
                          <p className="text-xs sm:text-sm font-mono font-bold text-amber-400">
                            🗣️ Pinyin: <span className="text-white font-serif">{aiTranslationResult.pinyin}</span>
                          </p>
                          {aiTranslationResult.vukPhonetic && (
                            <p className="text-xs font-mono text-zinc-400">
                              Vuk Transkripcija: <span className="text-zinc-300 italic">{aiTranslationResult.vukPhonetic}</span>
                            </p>
                          )}
                          <p className="text-xs sm:text-sm font-bold text-emerald-300">
                            🇭🇷 HR/SR: <span className="font-extrabold text-emerald-200">{aiTranslationResult.serbian}</span>
                          </p>
                          <p className="text-xs sm:text-sm font-bold text-sky-300">
                            🇬🇧 English: <span className="font-bold text-sky-200">{aiTranslationResult.english}</span>
                          </p>
                          {aiTranslationResult.chineseTraditional && aiTranslationResult.chineseTraditional !== aiTranslationResult.chinese && (
                            <p className="text-[11px] font-mono text-zinc-500">
                              🇹🇼 Tradicionalno pismo (繁體): <span className="text-zinc-400 font-serif">{aiTranslationResult.chineseTraditional}</span>
                            </p>
                          )}
                        </div>
                      </div>

                      {/* WORD BREAKDOWN GRID (Interactive Cards) */}
                      {aiTranslationResult.words && aiTranslationResult.words.length > 0 && (
                        <div className="space-y-3 border-t pt-4 border-zinc-800">
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                              <Layers className="w-3.5 h-3.5 text-amber-400" />
                              Konfiguracija Reč po Reč (Interaktivne Kartice sa Emodžijima):
                            </h4>
                            <span className="text-[10px] text-zinc-500 font-mono">
                              {aiTranslationResult.words.length} karaktera/reči
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                            {aiTranslationResult.words.map((w, idx) => (
                              <div
                                key={idx}
                                className={cn(
                                  "p-3 rounded-2xl border transition-all flex flex-col justify-between space-y-2 relative group",
                                  isDarkMode 
                                    ? "bg-zinc-900/90 border-zinc-800 hover:border-amber-500/50" 
                                    : "bg-zinc-50 border-zinc-200 hover:border-amber-400 shadow-sm"
                                )}
                              >
                                <div className="flex items-start justify-between gap-1.5">
                                  <span className="text-2xl p-1 rounded-xl bg-amber-500/10 border border-amber-500/20">
                                    {w.emoji || '✨'}
                                  </span>
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => speakChinese(w.chinese)}
                                      className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-amber-600/30 transition-all"
                                      title="Izgovori reč"
                                    >
                                      <Volume2 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleCopySingleWord(w, idx)}
                                      className={cn(
                                        "p-1.5 rounded-lg transition-all",
                                        copiedWordIdx === idx
                                          ? "text-emerald-300 bg-emerald-500/20"
                                          : "text-zinc-400 hover:text-white hover:bg-zinc-800"
                                      )}
                                      title="Kopiraj ovu reč u međuspremnik (clipboard)"
                                    >
                                      {copiedWordIdx === idx ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                                    </button>
                                    <div className="relative">
                                      <AnimatePresence>
                                        {savedWordAnim?.idx === idx && (
                                          <motion.span
                                            initial={{ opacity: 0, y: 4, scale: 0.7 }}
                                            animate={{ opacity: 1, y: -26, scale: 1 }}
                                            exit={{ opacity: 0, y: -34, scale: 0.85 }}
                                            transition={{ type: 'spring', stiffness: 450, damping: 22 }}
                                            className={cn(
                                              "absolute right-0 top-0 px-2 py-0.5 rounded-full text-[10px] font-black font-mono whitespace-nowrap shadow-lg pointer-events-none z-20 border",
                                              savedWordAnim.status === 'saved'
                                                ? "bg-emerald-500 text-white border-emerald-300"
                                                : "bg-amber-500 text-zinc-950 border-amber-300"
                                            )}
                                          >
                                            {savedWordAnim.status === 'saved' ? '+1 Sačuvano ✓' : 'Već u rečniku ✓'}
                                          </motion.span>
                                        )}
                                      </AnimatePresence>
                                      {savedWordAnim?.idx === idx && (
                                        <motion.span
                                          initial={{ scale: 0.8, opacity: 0.85 }}
                                          animate={{ scale: 2.1, opacity: 0 }}
                                          transition={{ duration: 0.55 }}
                                          className="absolute inset-0 rounded-lg bg-emerald-400 pointer-events-none"
                                        />
                                      )}
                                      <motion.button
                                        type="button"
                                        whileTap={{ scale: 0.82 }}
                                        animate={
                                          savedWordAnim?.idx === idx
                                            ? { scale: [1, 1.32, 0.96, 1], rotate: [0, 12, -8, 0] }
                                            : { scale: 1 }
                                        }
                                        transition={{ duration: 0.35 }}
                                        onClick={() => handleSaveSingleAiWord(w, idx)}
                                        className={cn(
                                          "relative p-1.5 rounded-lg transition-all cursor-pointer",
                                          savedWordAnim?.idx === idx
                                            ? "text-white bg-emerald-500 shadow-md shadow-emerald-500/40"
                                            : existingCharactersSet.has(w.chinese)
                                              ? "text-emerald-400 bg-emerald-500/15 hover:bg-emerald-500/25"
                                              : "text-zinc-400 hover:text-amber-300 hover:bg-amber-500/20"
                                        )}
                                        title={
                                          existingCharactersSet.has(w.chinese)
                                            ? "Sačuvano u rečniku i flashcards"
                                            : "Dodaj u moj rečnik i flashcards"
                                        }
                                      >
                                        {savedWordAnim?.idx === idx || existingCharactersSet.has(w.chinese) ? (
                                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                                        ) : (
                                          <Plus className="w-3.5 h-3.5" />
                                        )}
                                      </motion.button>
                                    </div>
                                  </div>
                                </div>

                                <div className="space-y-1">
                                  <div className="text-2xl font-black font-serif text-amber-200">
                                    {w.chinese}
                                  </div>
                                  <div className="text-[11px] font-mono text-amber-400 font-bold">
                                    {w.pinyin}
                                  </div>
                                  {w.vuk && (
                                    <div className="text-[10px] font-mono text-zinc-400">
                                      [{w.vuk}]
                                    </div>
                                  )}
                                  <div className="text-xs text-emerald-300 font-extrabold">
                                    🇭🇷 {w.serbian}
                                  </div>
                                  <div className="text-[11px] text-sky-300 font-bold">
                                    🇬🇧 {w.english}
                                  </div>
                                </div>

                                {w.category && (
                                  <div className="pt-1 border-t border-zinc-800 text-[9px] uppercase font-mono text-zinc-500">
                                    {w.category}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* GRAMMAR & CULTURE NOTE */}
                      {aiTranslationResult.grammarNote && (
                        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex items-start gap-2.5">
                          <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold font-mono uppercase text-amber-400 text-[10px] block">💡 Lingvistička Beleška:</span>
                            <p className="mt-0.5">{aiTranslationResult.grammarNote}</p>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}

                  {/* USER'S SAVED AI CUSTOM WORDS COUNTER */}
                  {savedCustomWords.length > 0 && (
                    <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between flex-wrap gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <BookmarkPlus className="w-4 h-4 text-amber-400" />
                        <span className="font-bold text-amber-300">
                          Imate {savedCustomWords.length} sačuvanih reči iz AI konfiguratora u vašoj riznici!
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('flashcards')}
                        className="px-3 py-1 rounded-lg text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white transition-all shadow-sm"
                      >
                        Igraj Flashcards sa ovim rečima 🎴
                      </button>
                    </div>
                  )}

                  {/* 3. SOLIDARITY & WISDOM ARCHIVE (Reference Library Below Result) */}
                  <div className={cn(
                    "p-5 md:p-6 rounded-3xl border space-y-4 shadow-lg relative overflow-hidden",
                    isDarkMode 
                      ? "bg-zinc-900/80 border-zinc-800" 
                      : "bg-white border-zinc-200"
                  )}>
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <label className="text-xs font-mono font-bold uppercase text-amber-400 flex items-center gap-1.5">
                          <span className="text-base">🌍</span>
                          <span>Preporučene Poruke Solidarnosti, Nadanja & Prijateljstva (Kliknite za prevod):</span>
                        </label>

                        {/* Category Filter Pills */}
                        <div className="flex flex-wrap gap-1 text-[10px] font-mono">
                          {[
                            { id: 'all', label: 'Sve (15)' },
                            { id: 'solidarity', label: '🤝 Solidarnost (4)' },
                            { id: 'strength', label: '🦁 Snaga & Otpornost (3)' },
                            { id: 'peace', label: '🕊️ Mir & Nada (4)' },
                            { id: 'short', label: '✨ Kratke & Tople (4)' },
                          ].map((cat) => (
                            <button
                              key={`sol-cat-${cat.id}`}
                              type="button"
                              onClick={() => setSelectedSolidarityCategory(cat.id as any)}
                              className={cn(
                                "px-2.5 py-1 rounded-lg border font-bold transition-all",
                                selectedSolidarityCategory === cat.id
                                  ? "bg-amber-600 text-white border-amber-500 shadow-sm"
                                  : "bg-zinc-800/60 border-zinc-700 text-zinc-400 hover:text-zinc-200"
                              )}
                            >
                              {cat.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Solidarity Quote Cards Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-64 overflow-y-auto p-1 custom-scrollbar">
                        {CHINESE_SOLIDARITY_QUOTES
                          .filter(q => selectedSolidarityCategory === 'all' || q.category === selectedSolidarityCategory)
                          .map((quote) => (
                            <div
                              key={quote.id}
                              onClick={() => {
                                setAiInputSentence(quote.english);
                                handleTranslateWithAi(quote.english);
                              }}
                              className={cn(
                                "p-3 rounded-2xl border text-left cursor-pointer transition-all hover:scale-[1.01] group relative flex flex-col justify-between space-y-2",
                                isDarkMode 
                                  ? "bg-zinc-800/80 border-zinc-700/80 hover:border-amber-500/70 hover:bg-zinc-800" 
                                  : "bg-white border-amber-200 hover:border-amber-400 shadow-sm"
                              )}
                            >
                              <div className="space-y-1">
                                <div className="flex items-center justify-between gap-1 text-[10px] font-mono text-amber-400">
                                  <span className="flex items-center gap-1 font-bold">
                                    <span>{quote.categoryEmoji}</span>
                                    <span>{quote.categoryLabel}</span>
                                  </span>
                                  <span className="text-zinc-500 group-hover:text-amber-300 transition-colors">
                                    Prevedi ⚡
                                  </span>
                                </div>
                                <p className="text-xs font-semibold text-zinc-200 line-clamp-2">
                                  "{quote.english}"
                                </p>
                              </div>

                              <div className="pt-1 border-t border-zinc-700/50 flex items-center justify-between text-[11px] text-zinc-400">
                                <span className="font-bold text-amber-300 font-serif truncate max-w-[170px]">
                                  {quote.chinese}
                                </span>
                                <div className="flex items-center gap-1 shrink-0">
                                  <span className="text-sm">{quote.emojis.slice(0, 2).join('')}</span>
                                </div>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>

                    {/* Additional Quick Preset Chips */}
                    <div className="space-y-1.5 pt-2 border-t border-zinc-800">
                      <label className="text-[11px] font-mono font-bold uppercase text-zinc-400 flex items-center gap-1">
                        <span>⚡ Dodatne Kratke Fraze (kliknite za trenutni prevod sa emodžijima):</span>
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {CHINESE_AI_PRESET_SENTENCES.map((preset, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setAiInputSentence(preset.en);
                              handleTranslateWithAi(preset.en);
                            }}
                            className={cn(
                              "px-2.5 py-1 rounded-xl text-xs transition-all border text-left flex items-center gap-1.5",
                              isDarkMode 
                                ? "bg-zinc-800/60 border-zinc-700 text-zinc-300 hover:bg-amber-950/40 hover:border-amber-500/50 hover:text-white" 
                                : "bg-white border-zinc-300 text-zinc-700 hover:bg-amber-50"
                            )}
                          >
                            <span>{preset.emojis}</span>
                            <span className="font-medium">{preset.en}</span>
                          </button>
                        ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* MODE 1: DRAG & DROP CREATIVE STUDIO */}
            {configTabMode === 'dnd' && (
              <div className="space-y-6">
                {/* WORD BANK PALETTE */}
                <div className={cn(
                  "p-5 rounded-3xl border space-y-4",
                  isDarkMode ? "bg-zinc-900/90 border-amber-500/40 shadow-xl" : "bg-white border-amber-300 shadow-md"
                )}>
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-amber-500" />
                      <h4 className="text-xs font-black uppercase tracking-wider text-amber-500 font-mono">
                        Banka Reči (Kliknite ili Prevucite u polje ispod)
                      </h4>
                    </div>

                    {/* Filter Pills */}
                    <div className="flex flex-wrap gap-1 text-[11px] font-mono">
                      {[
                        { id: 'all', label: 'Sve' },
                        { id: 'pronoun', label: '👤 Zamenice (I, You, They, We...)' },
                        { id: 'verb', label: '⚡ Glagoli' },
                        { id: 'noun', label: '📦 Imenice' },
                        { id: 'adjective', label: '✨ Pridevi' },
                        { id: 'connector', label: '🔗 Veznici' },
                      ].map(cat => (
                        <button
                          key={`cat-${cat.id}`}
                          onClick={() => setDndFilter(cat.id as any)}
                          className={cn(
                            "px-2.5 py-1 rounded-lg border font-bold transition-all",
                            dndFilter === cat.id
                              ? "bg-amber-600 text-white border-amber-500"
                              : "bg-zinc-800/60 border-zinc-700 text-zinc-400 hover:text-zinc-200"
                          )}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Word Cards Palette Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 max-h-60 overflow-y-auto p-1 custom-scrollbar">
                    {DND_CHINESE_WORDS
                      .filter(w => dndFilter === 'all' || w.type === dndFilter)
                      .map(item => (
                        <div
                          key={item.id}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData('text/plain', JSON.stringify(item));
                          }}
                          onClick={() => handleDndAddWord(item)}
                          className={cn(
                            "p-2.5 rounded-2xl border cursor-grab active:cursor-grabbing hover:scale-105 transition-all text-left group relative",
                            isDarkMode ? "bg-zinc-800/90 border-zinc-700 hover:border-amber-500/60 text-zinc-200" : "bg-amber-50/80 border-amber-200 hover:border-amber-400 text-zinc-800"
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400">
                              {item.type}
                            </span>
                            <GripVertical className="w-3.5 h-3.5 text-zinc-500 group-hover:text-amber-400 transition-colors" />
                          </div>
                          <p className="text-xl font-serif font-black text-amber-400 mt-1">{item.char}</p>
                          <p className="text-[10px] font-mono font-bold text-amber-200/80">{item.pinyin} ({item.vuk})</p>
                          <p className="text-[10px] font-medium text-zinc-400 truncate">{item.sr}</p>
                        </div>
                      ))}
                  </div>
                </div>

                {/* DROP ZONE CANVA / CONSTRUCTION STAGE */}
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    try {
                      const data = e.dataTransfer.getData('text/plain');
                      if (data) {
                        const parsed = JSON.parse(data) as DndWordItem;
                        handleDndAddWord(parsed);
                      }
                    } catch (err) {
                      console.error('Drop parse error', err);
                    }
                  }}
                  className={cn(
                    "p-6 rounded-3xl border-2 border-dashed space-y-5 transition-all min-h-[160px] flex flex-col justify-center",
                    dndStageWords.length > 0
                      ? isDarkMode ? "bg-zinc-900/90 border-amber-500/60" : "bg-amber-500/10 border-amber-400"
                      : isDarkMode ? "bg-zinc-900/40 border-zinc-700 hover:border-amber-500/40" : "bg-zinc-50 border-zinc-300 hover:border-amber-300"
                  )}
                >
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-xs font-mono font-black uppercase text-amber-500 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span>Polje za Sklapanje (Prevucite ili Kliknite reči):</span>
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleDndRandomize}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-500/20 border border-amber-500/30 text-amber-300 hover:bg-amber-500 hover:text-zinc-950 transition-all flex items-center gap-1.5"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>🎲 Nasumična Kreativna Rečenica</span>
                      </button>

                      {dndStageWords.length > 0 && (
                        <button
                          onClick={() => setDndStageWords([])}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold bg-red-500/20 border border-red-500/30 text-red-300 hover:bg-red-600 hover:text-white transition-all flex items-center gap-1.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Očisti</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Stage Draggable Word Pills */}
                  {dndStageWords.length === 0 ? (
                    <div className="py-8 text-center space-y-2">
                      <p className="text-sm font-medium text-zinc-400 italic">
                        "Learn language by creativity, that's the idea."
                      </p>
                      <p className="text-xs text-zinc-500">
                        Prevucite kartice iz banke iznad ili kliknite na njih da biste napravili svoju prvu rečenicu!
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2 p-2">
                      {dndStageWords.map((word, idx) => (
                        <motion.div
                          key={`stage-${word.id}-${idx}`}
                          layout
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.8, opacity: 0 }}
                          className="px-3.5 py-2.5 rounded-2xl bg-amber-600 text-white shadow-md flex items-center gap-2 border border-amber-400 group"
                        >
                          <div className="text-left">
                            <p className="text-lg font-serif font-black leading-none">{word.char}</p>
                            <p className="text-[9px] font-mono opacity-90">{word.pinyin} ({word.vuk})</p>
                          </div>

                          <div className="flex items-center gap-0.5 ml-1 opacity-80 group-hover:opacity-100">
                            {idx > 0 && (
                              <button
                                onClick={() => handleDndMoveWord(idx, 'left')}
                                className="p-1 hover:bg-amber-700 rounded text-amber-200"
                                title="Pomeri levo"
                              >
                                <MoveLeft className="w-3 h-3" />
                              </button>
                            )}
                            {idx < dndStageWords.length - 1 && (
                              <button
                                onClick={() => handleDndMoveWord(idx, 'right')}
                                className="p-1 hover:bg-amber-700 rounded text-amber-200"
                                title="Pomeri desno"
                              >
                                <MoveRight className="w-3 h-3" />
                              </button>
                            )}
                            <button
                              onClick={() => handleDndRemoveWord(idx)}
                              className="p-1 hover:bg-red-700 rounded text-red-200 ml-1"
                              title="Ukloni reč"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}

                  {/* ASSEMBLED OUTPUT ANALYSIS CARD */}
                  {dndStageWords.length > 0 && (() => {
                    const fullChar = dndStageWords.map(w => w.char).join(' ');
                    const fullPinyin = dndStageWords.map(w => w.pinyin).join(' ');
                    const fullVuk = dndStageWords.map(w => w.vuk).join(' ');
                    const fullSr = dndStageWords.map(w => w.sr).join(' ') + '.';
                    const fullEn = dndStageWords.map(w => w.en).join(' ') + '.';
                    const shareText = `${fullChar} (${fullPinyin}) - "${fullSr}" #WiseFit #Chinese #LanguageByCreativity`;

                    return (
                      <div className="p-4 rounded-2xl bg-amber-950/60 border border-amber-500/50 space-y-3 mt-2 text-left">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <span className="text-[10px] font-mono font-black text-amber-400 uppercase tracking-widest flex items-center gap-1">
                            <span>✨ Rezultat Vaše Stvorene Rečenice</span>
                          </span>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleCopyConfigText(shareText)}
                              className={cn(
                                "px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border",
                                copiedConfigSentence
                                  ? "bg-emerald-600 text-white border-emerald-500"
                                  : "bg-amber-600/30 text-amber-200 border-amber-500/40 hover:bg-amber-600 hover:text-white"
                              )}
                            >
                              {copiedConfigSentence ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                              <span>{copiedConfigSentence ? "Kopirano!" : "Kopiraj za Social Media"}</span>
                            </button>

                            <button
                              onClick={() => speakChinese(fullChar)}
                              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-500 text-zinc-950 hover:bg-amber-400 transition-all flex items-center gap-1.5 shadow-sm"
                            >
                              <Volume2 className="w-3.5 h-3.5" /> Izgovori Rečenicu
                            </button>
                          </div>
                        </div>

                        <p className="text-3xl font-serif font-black text-amber-300 tracking-wide">
                          {fullChar}
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono pt-1">
                          <p className="text-amber-400 font-bold">
                            Pinyin: <span className="text-white">{fullPinyin}</span>
                          </p>
                          <p className="text-emerald-400 font-bold">
                            Vuk Transliteracija: <span className="text-white">"{fullVuk}"</span>
                          </p>
                        </div>

                        <div className="border-t pt-2 border-amber-500/20 text-xs space-y-0.5 font-sans">
                          <p className="text-amber-200 font-semibold">🇭🇷 Značenje: {fullSr}</p>
                          <p className="text-amber-300/80 text-[11px] italic">🇬🇧 English: {fullEn}</p>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}

            {/* MODE 2: GUIDED DROPDOWN & SELECTOR MODE */}
            {configTabMode === 'dropdown' && (
              <div className={cn(
                "p-6 rounded-3xl border space-y-6",
                isDarkMode ? "bg-zinc-900/90 border-amber-500/40 shadow-xl" : "bg-gradient-to-br from-amber-50 to-orange-50 border-amber-300 shadow-md"
              )}>
                <div className="flex items-center justify-between flex-wrap gap-2 border-b pb-3 border-amber-500/20">
                  <div className="flex items-center gap-2">
                    <Wand2 className="w-5 h-5 text-amber-500 animate-pulse" />
                    <h3 className="text-base font-black tracking-tight">Vodeći Konfigurator Rečenica (Padajući Meniji)</h3>
                  </div>
                  <span className="text-[10px] font-mono font-extrabold uppercase bg-amber-500/20 text-amber-600 dark:text-amber-300 px-2.5 py-1 rounded-full border border-amber-500/30">
                    Sve Zamenice (I, You, They, We...)
                  </span>
                </div>

                {/* SOCIAL MEDIA QUICK PRESETS BAR */}
                <div className="space-y-2.5 bg-amber-500/10 dark:bg-amber-950/50 p-3.5 rounded-2xl border border-amber-500/20">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-700 dark:text-amber-300 font-mono flex items-center gap-1.5">
                      <span>📲 Popularni Social Media Izrazi (Jedan klik za Facebook):</span>
                    </span>
                    {selectedSocialPresetIdx !== null && (
                      <button
                        onClick={() => setSelectedSocialPresetIdx(null)}
                        className="text-[10px] font-bold text-amber-500 hover:underline"
                      >
                        Poništi Preset
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {SOCIAL_MEDIA_PRESETS.map((preset, idx) => (
                      <button
                        key={`sm-${idx}`}
                        onClick={() => setSelectedSocialPresetIdx(idx)}
                        className={cn(
                          "px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5",
                          selectedSocialPresetIdx === idx
                            ? "bg-amber-600 text-white border-amber-400 shadow-md scale-[1.02]"
                            : isDarkMode ? "bg-zinc-800/90 border-zinc-700 text-zinc-300 hover:border-amber-500/50" : "bg-white border-amber-200 text-zinc-800 hover:bg-amber-100/60"
                        )}
                      >
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-mono font-black">{preset.badge}</span>
                        <span className="font-serif font-black">{preset.char}</span>
                        <span className="text-[10px] opacity-75 font-normal">({preset.sr})</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* STEP 1: SUBJECT WITH DROPDOWN OR BUTTONS */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5 font-mono">
                      <span>1. Subjekat / Zamenica:</span>
                      <span className="text-[10px] font-normal opacity-80">(Ja, Ti, On, Ona, Mi, Oni)</span>
                    </label>

                    {/* Dropdown Selector for Subjects */}
                    <select
                      value={cfgSubIdx}
                      onChange={(e) => {
                        setCfgSubIdx(Number(e.target.value));
                        setSelectedSocialPresetIdx(null);
                      }}
                      className="text-xs font-bold bg-zinc-800 border border-amber-500/40 text-amber-300 px-3 py-1 rounded-xl"
                    >
                      {CONFIGURATOR_SUBJECTS.map((sub, idx) => (
                        <option key={`sub-opt-${idx}`} value={idx}>
                          {sub.char} [{sub.pinyin}] - {sub.translationSr} / {sub.translationEn}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                    {CONFIGURATOR_SUBJECTS.map((sub, idx) => (
                      <button
                        key={`sub-${idx}`}
                        onClick={() => { setCfgSubIdx(idx); setSelectedSocialPresetIdx(null); }}
                        className={cn(
                          "p-2.5 rounded-2xl border transition-all text-center",
                          selectedSocialPresetIdx === null && cfgSubIdx === idx
                            ? "bg-amber-600 text-white border-amber-500 shadow-md scale-[1.02]"
                            : isDarkMode ? "bg-zinc-800/80 border-zinc-700 text-zinc-300 hover:border-amber-500/50" : "bg-white border-amber-200 text-zinc-800 hover:bg-amber-100/50"
                        )}
                      >
                        <p className="text-lg font-serif font-black">{sub.char}</p>
                        <p className="text-[9px] font-mono opacity-90">{sub.pinyin}</p>
                        <p className="text-[10px] font-bold mt-0.5">{sub.translationSr}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* STEP 2: VERB WITH DROPDOWN */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5 font-mono">
                      <span>2. Glagol:</span>
                    </label>

                    <select
                      value={cfgVerbIdx}
                      onChange={(e) => {
                        setCfgVerbIdx(Number(e.target.value));
                        setSelectedSocialPresetIdx(null);
                      }}
                      className="text-xs font-bold bg-zinc-800 border border-amber-500/40 text-amber-300 px-3 py-1 rounded-xl"
                    >
                      {CONFIGURATOR_VERBS.map((v, idx) => (
                        <option key={`v-opt-${idx}`} value={idx}>
                          {v.char} [{v.pinyin}] - {v.en}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {CONFIGURATOR_VERBS.map((v, idx) => (
                      <button
                        key={`verb-${idx}`}
                        onClick={() => { setCfgVerbIdx(idx); setSelectedSocialPresetIdx(null); }}
                        className={cn(
                          "px-3 py-2 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5",
                          selectedSocialPresetIdx === null && cfgVerbIdx === idx
                            ? "bg-amber-600 text-white border-amber-500 shadow-sm"
                            : isDarkMode ? "bg-zinc-800/70 border-zinc-700 text-zinc-300 hover:border-amber-500/40" : "bg-white border-amber-200 text-zinc-700 hover:bg-amber-100/50"
                        )}
                      >
                        <span className="font-serif text-sm font-black">{v.char}</span>
                        <span className="text-[10px] opacity-80 font-mono">[{v.pinyin}]</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* STEP 3: NOUN OR ADJECTIVE */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <label className="text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5 font-mono">
                      <span>3. Kraj Rečenice (Imenica ili Pridev):</span>
                    </label>

                    <div className="flex bg-amber-500/20 p-0.5 rounded-lg border border-amber-500/30 font-mono text-[10px]">
                      <button
                        onClick={() => setCfgEndingType('noun')}
                        className={cn("px-2.5 py-1 rounded-md font-bold transition-all", cfgEndingType === 'noun' ? "bg-amber-600 text-white shadow" : "text-amber-400 hover:text-white")}
                      >
                        Imenice
                      </button>
                      <button
                        onClick={() => setCfgEndingType('adjective')}
                        className={cn("px-2.5 py-1 rounded-md font-bold transition-all", cfgEndingType === 'adjective' ? "bg-amber-600 text-white shadow" : "text-amber-400 hover:text-white")}
                      >
                        Pridevi ✨
                      </button>
                    </div>
                  </div>

                  {cfgEndingType === 'noun' ? (
                    <div className="flex flex-wrap gap-2">
                      {CONFIGURATOR_NOUNS.map((n, idx) => (
                        <button
                          key={`noun-${idx}`}
                          onClick={() => { setCfgNounIdx(idx); setSelectedSocialPresetIdx(null); }}
                          className={cn(
                            "px-3 py-2 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5",
                            selectedSocialPresetIdx === null && cfgNounIdx === idx
                              ? "bg-amber-600 text-white border-amber-500 shadow-sm"
                              : isDarkMode ? "bg-zinc-800/70 border-zinc-700 text-zinc-300 hover:border-amber-500/40" : "bg-white border-amber-200 text-zinc-700 hover:bg-amber-100/50"
                          )}
                        >
                          <span className="font-serif text-sm font-black">{n.char}</span>
                          <span className="text-[10px] opacity-80 font-mono">({n.sr})</span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {CONFIGURATOR_ADJECTIVES.map((adj, idx) => (
                        <button
                          key={`adj-${idx}`}
                          onClick={() => { setCfgAdjIdx(idx); setSelectedSocialPresetIdx(null); }}
                          className={cn(
                            "px-3 py-2 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5",
                            selectedSocialPresetIdx === null && cfgAdjIdx === idx
                              ? "bg-amber-600 text-white border-amber-500 shadow-sm"
                              : isDarkMode ? "bg-zinc-800/70 border-zinc-700 text-zinc-300 hover:border-amber-500/40" : "bg-white border-amber-200 text-amber-800 hover:bg-amber-100/50"
                          )}
                        >
                          <span className="font-serif text-sm font-black">{adj.char}</span>
                          <span className="text-[10px] opacity-80 font-mono">({adj.sr})</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* GENERATED CONFIGURATOR PREVIEW CARD */}
                {(() => {
                  let sentenceChar = '';
                  let sentencePinyin = '';
                  let sentenceVuk = '';
                  let sentenceSr = '';
                  let sentenceEn = '';

                  if (selectedSocialPresetIdx !== null) {
                    const preset = SOCIAL_MEDIA_PRESETS[selectedSocialPresetIdx];
                    sentenceChar = preset.char;
                    sentencePinyin = preset.pinyin;
                    sentenceVuk = preset.vuk;
                    sentenceSr = preset.sr;
                    sentenceEn = preset.en;
                  } else {
                    const sub = CONFIGURATOR_SUBJECTS[cfgSubIdx];
                    const verb = CONFIGURATOR_VERBS[cfgVerbIdx];
                    const verbSr = typeof verb.sr === 'string'
                      ? verb.sr
                      : ((verb.sr as any)[sub.char] || verb.sr['我'] || Object.values(verb.sr)[0] || 'radi');

                    if (cfgEndingType === 'noun') {
                      const noun = CONFIGURATOR_NOUNS[cfgNounIdx];
                      sentenceChar = `${sub.char} ${verb.char} ${noun.char}`;
                      sentencePinyin = `${sub.pinyin} ${verb.pinyin} ${noun.pinyin}`;
                      sentenceVuk = `${sub.vuk} ${verb.vuk} ${noun.vuk}`;
                      sentenceSr = `${sub.translationSr} ${verbSr} ${noun.sr}.`;
                      sentenceEn = `${sub.translationEn} ${verb.en} ${noun.en}.`;
                    } else {
                      const adj = CONFIGURATOR_ADJECTIVES[cfgAdjIdx];
                      sentenceChar = `${sub.char} ${verb.char} ${adj.char}`;
                      sentencePinyin = `${sub.pinyin} ${verb.pinyin} ${adj.pinyin}`;
                      sentenceVuk = `${sub.vuk} ${verb.vuk} ${adj.vuk}`;
                      sentenceSr = `${sub.translationSr} ${verbSr} ${adj.sr}.`;
                      sentenceEn = `${sub.translationEn} ${verb.en} ${adj.en}.`;
                    }
                  }

                  const socialShareText = `${sentenceChar} (${sentencePinyin}) - "${sentenceSr}" #WiseFit #Chinese #Stoic`;

                  return (
                    <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/50 space-y-3 mt-4 text-left">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <span className="text-[10px] font-mono font-black text-amber-400 uppercase tracking-widest flex items-center gap-1">
                          <span>✨ Sklopljena Kineska Rečenica</span>
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleCopyConfigText(socialShareText)}
                            className={cn(
                              "px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm border",
                              copiedConfigSentence
                                ? "bg-emerald-600 text-white border-emerald-500"
                                : "bg-amber-600/30 text-amber-200 border-amber-500/40 hover:bg-amber-600 hover:text-white"
                            )}
                          >
                            {copiedConfigSentence ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{copiedConfigSentence ? "Kopirano!" : "Kopiraj za Social Media"}</span>
                          </button>

                          <button
                            onClick={() => speakChinese(sentenceChar)}
                            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-500 text-zinc-950 hover:bg-amber-400 transition-all flex items-center gap-1.5 shadow-sm"
                          >
                            <Volume2 className="w-3.5 h-3.5" /> Izgovori
                          </button>
                        </div>
                      </div>

                      <p className="text-3xl font-serif font-black text-amber-300 tracking-wide">
                        {sentenceChar}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono pt-1">
                        <p className="text-amber-400 font-bold">
                          Pinyin: <span className="text-white">{sentencePinyin}</span>
                        </p>
                        <p className="text-emerald-400 font-bold">
                          Vuk: <span className="text-white">"{sentenceVuk}"</span>
                        </p>
                      </div>

                      <div className="border-t pt-2 border-amber-500/20 text-xs space-y-0.5 font-sans">
                        <p className="text-amber-200 font-semibold">🇭🇷 {sentenceSr}</p>
                        <p className="text-amber-300/80 text-[11px] italic">🇬🇧 {sentenceEn}</p>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </motion.div>
        )}

        {/* DUOLINGO QUIZ VIEW */}
        {activeTab === 'quiz' && (
          <motion.div key="quiz-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-2xl mx-auto space-y-6">
            {!quizStarted && !quizComplete && (
              <div className={cn(
                "p-8 rounded-3xl border text-center space-y-6",
                isDarkMode ? "bg-zinc-900/90 border-zinc-800" : "bg-white border-zinc-200 shadow-lg"
              )}>
                <div className="w-16 h-16 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center mx-auto text-3xl shadow-inner">
                  🏮
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-serif font-black tracking-tight">Kineski Hanzi Duo Kviz Arena</h3>
                  <p className="text-xs text-zinc-400 max-w-md mx-auto leading-relaxed">
                    Testirajte svoje znanje drevnih hanzi karaktera, pinyina, Vuk Karadžić transliteracije i engleskih prevoda kroz interaktivni audio kviz.
                  </p>
                </div>

                {/* QUIZ SETTINGS FILTERS & DIFFICULTY MODE */}
                <div className="p-4 rounded-2xl bg-zinc-800/40 border border-zinc-700/50 space-y-3.5 text-left">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-mono font-bold uppercase text-amber-400">⚙️ Opcije Kviz Runde:</p>
                    <span className="text-[10px] font-mono font-bold text-zinc-400">Izaberite težinu i temu</span>
                  </div>

                  {/* DIFFICULTY MODE SELECTOR (Standard vs Difficult) */}
                  <div className="space-y-1.5">
                    <label className="text-zinc-400 text-[10px] uppercase font-bold flex items-center justify-between">
                      <span>🎯 Režim Težine:</span>
                      {quizDifficulty === 'difficult' && (
                        <span className="text-red-400 font-mono font-bold text-[10px] animate-pulse">🔥 Audio + Pinyin ➔ 4 Ikone</span>
                      )}
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setQuizDifficulty('standard')}
                        className={cn(
                          "p-3 rounded-xl border text-left transition-all space-y-1",
                          quizDifficulty === 'standard'
                            ? "bg-amber-500/15 border-amber-400 text-amber-200 shadow-md ring-1 ring-amber-400/40"
                            : "bg-zinc-900 border-zinc-700/60 text-zinc-400 hover:border-zinc-500"
                        )}
                      >
                        <div className="flex items-center gap-1.5 font-bold text-xs text-white">
                          <span>🟢 Standardni Režim</span>
                        </div>
                        <p className="text-[10px] text-zinc-400 leading-tight">
                          Prikazuje Hanzi karaktere, prevode, izgovor i punu edukativnu podršku.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setQuizDifficulty('difficult');
                          setQuizQuestionCount(20);
                        }}
                        className={cn(
                          "p-3 rounded-xl border text-left transition-all space-y-1 relative overflow-hidden",
                          quizDifficulty === 'difficult'
                            ? "bg-red-500/20 border-red-500 text-red-200 shadow-md ring-1 ring-red-500/50"
                            : "bg-zinc-900 border-zinc-700/60 text-zinc-400 hover:border-zinc-500"
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 font-bold text-xs text-red-400">
                            <span>🔥 Teški Režim (Hardcore)</span>
                          </div>
                          <span className="px-1.5 py-0.5 rounded bg-red-500/30 text-[9px] font-mono text-red-300 font-bold">20 Reči</span>
                        </div>
                        <p className="text-[10px] text-zinc-400 leading-tight">
                          Samo Audio Zvuk + Pinyin u pitanju. 4 ponuđena odgovora su SAMO IKONICE!
                        </p>
                      </button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono pt-1 border-t border-zinc-700/40">
                    <div className="space-y-1">
                      <label className="text-zinc-400 text-[10px]">Kategorija Reči:</label>
                      <select
                        value={quizCategory}
                        onChange={(e) => setQuizCategory(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2 text-amber-300 font-bold"
                      >
                        <option value="170_core">⭐ 170 Ključnih Reči (70 Osnovnih + 100 Glagola)</option>
                        <option value="basic_70">🏮 70 Osnovnih Karaktera (TaoLi Početni)</option>
                        <option value="glagoli">⚡ 100 Najvažnijih Glagola (Radnje & Akcije)</option>
                        <option value="all">🌐 Sve Reči iz Rečnika ({fullVocabList.length} Reči)</option>
                        <option value="alphabet">🔤 Kineska Abeceda (Pinyin Glasovi & Radikali)</option>
                        <option value="imenice">📦 Imenice & Objekti</option>
                        <option value="pridevi">✨ Pridevi & Opisi</option>
                        <option value="filozofija">📜 Filozofija & Stoicizam</option>
                        <option value="zamenice">👤 Zamenice & Subjekti</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-zinc-400 text-[10px]">Broj Pitanja po Rundi:</label>
                      <select
                        value={quizQuestionCount}
                        onChange={(e) => setQuizQuestionCount(Number(e.target.value))}
                        className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2 text-amber-300 font-bold"
                      >
                        <option value={30}>🔥 30 Pitanja (30 Pokušaja / Izazov)</option>
                        <option value={20}>⚡ 20 Pitanja (Preporučeno za Teški Režim)</option>
                        <option value={15}>🏆 15 Pitanja (Ekspert)</option>
                        <option value={10}>🌱 10 Pitanja (Standard)</option>
                        <option value={5}>⚡ 5 Pitanja (Brzi Test)</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 max-w-sm mx-auto font-mono text-xs">
                  <div className={cn("p-3 rounded-2xl border", isDarkMode ? "bg-zinc-800/40 border-zinc-700/50" : "bg-zinc-50 border-zinc-200")}>
                    <p className="text-[10px] text-zinc-400">Najbolji Skor</p>
                    <p className="text-base font-black text-amber-400">{highScore} pts</p>
                  </div>
                  <div className={cn("p-3 rounded-2xl border", isDarkMode ? "bg-zinc-800/40 border-zinc-700/50" : "bg-zinc-50 border-zinc-200")}>
                    <p className="text-[10px] text-zinc-400">Savladano</p>
                    <p className="text-base font-black text-emerald-400">{masteredIds.length}/{VOCAB_DATA.length}</p>
                  </div>
                  <div className={cn("p-3 rounded-2xl border", isDarkMode ? "bg-zinc-800/40 border-zinc-700/50" : "bg-zinc-50 border-zinc-200")}>
                    <p className="text-[10px] text-zinc-400">Životi</p>
                    <p className="text-base font-black text-red-400">3 ❤️</p>
                  </div>
                </div>

                <button
                  onClick={generateQuizRound}
                  className="w-full sm:w-auto px-8 py-3.5 rounded-2xl text-xs font-black uppercase tracking-wider bg-red-600 text-white hover:bg-red-500 transition-all shadow-lg shadow-red-600/20"
                >
                  Započni Kviz Rundu 🚀
                </button>
              </div>
            )}

            {/* FLOATING SCORE POPUP NOTIFICATION */}
            <AnimatePresence>
              {quizScorePopup && (
                <motion.div
                  key={quizScorePopup.id}
                  initial={{ opacity: 0, y: 10, scale: 0.8 }}
                  animate={{ opacity: 1, y: -10, scale: 1.05 }}
                  exit={{ opacity: 0, y: -25, scale: 0.9 }}
                  className="p-2.5 rounded-2xl bg-amber-500 text-zinc-950 font-mono font-black text-xs shadow-xl shadow-amber-500/30 border border-amber-300 flex items-center justify-center gap-1.5 mx-auto max-w-xs"
                >
                  <Sparkles className="w-4 h-4" />
                  {quizScorePopup.text}
                </motion.div>
              )}
            </AnimatePresence>

            {!quizComplete && quizStarted && roundQuestions.length > 0 && (
              <div className={cn(
                "p-6 md:p-8 rounded-3xl border space-y-6",
                isDarkMode ? "bg-zinc-900/80 border-zinc-800" : "bg-white border-zinc-200 shadow-md"
              )}>
                {/* Status Bar */}
                <div className="flex items-center justify-between font-mono text-xs font-black border-b pb-4 border-zinc-800/30 flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 text-red-500">
                      {'❤️'.repeat(lives)}
                    </div>
                    {quizStreak >= 2 && (
                      <div className="px-2.5 py-0.5 rounded-full bg-orange-500/20 border border-orange-500/40 text-orange-400 text-[11px] font-mono font-black flex items-center gap-1 animate-pulse">
                        🔥 {quizStreak}x Niz!
                      </div>
                    )}
                  </div>
                  <div className="text-red-500 font-mono text-xs">
                    Pitanje {questionIdx + 1} / {roundQuestions.length}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-emerald-500 font-mono text-xs">
                      Poeni: {score}
                    </div>

                    {/* 1-Tap Copy Question to Social Media Button */}
                    <button
                      onClick={(e) => handleCopyQuizSocial(roundQuestions[questionIdx].vocab, e)}
                      title="Kopiraj ovu reč i izazov za Instagram, TikTok, Twitter ili WhatsApp"
                      className={cn(
                        "px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-all flex items-center gap-1.5 border shadow-sm",
                        quizCopiedWordId === roundQuestions[questionIdx].vocab.id
                          ? "bg-emerald-500 text-white border-emerald-400"
                          : "bg-amber-500/15 text-amber-300 hover:bg-amber-500/25 border-amber-500/30"
                      )}
                    >
                      {quizCopiedWordId === roundQuestions[questionIdx].vocab.id ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Kopirano! ✨</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="w-3.5 h-3.5" />
                          <span>Kopiraj za Social Media 📋</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Question Header */}
                {quizDifficulty === 'difficult' ? (
                  <div className="text-center space-y-4 my-4">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/15 border border-red-500/30 text-[11px] font-mono text-red-300 font-bold">
                      <span>🔥 TEŠKI REŽIM: Slušaj Zvuk & Pogodi Ikonu</span>
                    </div>

                    {/* Audio Pulse Visualizer */}
                    <div className="w-20 h-20 mx-auto rounded-3xl bg-red-500/10 border-2 border-red-500/30 flex items-center justify-center text-red-400 shadow-xl shadow-red-500/10">
                      <Volume2 className={cn("w-10 h-10 transition-transform", isPronouncing ? "animate-pulse text-amber-400 scale-125" : "")} />
                    </div>

                    {/* Prominent Audio Play Button */}
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => speakChinese(roundQuestions[questionIdx].vocab.char, `quiz-${roundQuestions[questionIdx].vocab.id}`)}
                        className={cn(
                          "px-6 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all inline-flex items-center gap-2 shadow-md border",
                          isPronouncing === `quiz-${roundQuestions[questionIdx].vocab.id}`
                            ? "bg-amber-500 text-zinc-950 border-amber-300 animate-pulse scale-105"
                            : "bg-red-600 text-white hover:bg-red-500 border-red-400 shadow-red-600/30"
                        )}
                      >
                        <Volume2 className="w-4 h-4" />
                        <span>{isPronouncing === `quiz-${roundQuestions[questionIdx].vocab.id}` ? "Zvuk se reprodukuje..." : "Pusti Zvuk / Audio TTS 🔊"}</span>
                      </button>
                    </div>

                    {/* Pinyin (and Vuk) */}
                    <div className="flex items-center justify-center gap-3 text-xs font-mono pt-1">
                      <span className="text-amber-400 font-black px-3.5 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 shadow-sm">
                        Pinyin: {getItemPinyin(roundQuestions[questionIdx].vocab)}
                      </span>
                      <span className="text-emerald-400 font-bold px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                        Vuk: "{getItemVuk(roundQuestions[questionIdx].vocab)}"
                      </span>
                    </div>

                    <p className="text-[11px] font-mono text-zinc-400">
                      Izaberite odgovarajuću ikonicu za ovu reč [Tasteri 1 - 4]:
                    </p>
                  </div>
                ) : (
                  <div className="text-center space-y-3 my-4">
                    <div className="inline-block px-3 py-1 rounded-full bg-zinc-800/80 border border-zinc-700 text-[11px] font-mono text-zinc-300">
                      {roundQuestions[questionIdx].questionType === 'meaning' && "🤔 Koje je tačno značenje za ovaj karakter?"}
                      {roundQuestions[questionIdx].questionType === 'character' && `🎯 Koji karakter znači: "${roundQuestions[questionIdx].vocab.translation}" (${roundQuestions[questionIdx].vocab.english})?`}
                      {roundQuestions[questionIdx].questionType === 'listen' && "🎧 Poslušajte audio izgovor i izaberite tačan karakter:"}
                      {roundQuestions[questionIdx].questionType === 'pinyin' && `🗣️ Koji karakter ima izgovor [${getItemPinyin(roundQuestions[questionIdx].vocab)}] / "${getItemVuk(roundQuestions[questionIdx].vocab)}"?`}
                    </div>

                    {/* Emoji Slot: Hidden by default so players cannot guess; Revealed via 'Hint' button or after answering */}
                    <div className="min-h-[3.25rem] flex items-center justify-center">
                      {(quizShowHint || isAnswered) ? (
                        <motion.div
                          initial={{ scale: 0.5, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ type: 'spring', damping: 15 }}
                          className="text-5xl filter drop-shadow select-none"
                        >
                          {roundQuestions[questionIdx].vocab.emoji}
                        </motion.div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setQuizShowHint(true)}
                          className="px-4 py-1.5 rounded-full text-xs font-bold bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/40 transition-all flex items-center gap-1.5 shadow-sm active:scale-95 group hover:border-amber-400 cursor-pointer"
                          title="Kliknite na 'Hint' ako ne možete prepoznati karakter da prikažete ikonicu kao pomoć"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-amber-400 group-hover:rotate-12 transition-transform" />
                          <span>Hint 💡</span>
                        </button>
                      )}
                    </div>

                    <h3 className="text-5xl font-serif font-black text-red-500 tracking-wider">
                      {roundQuestions[questionIdx].questionType === 'character' ? '❓' : roundQuestions[questionIdx].vocab.char}
                    </h3>
                    
                    <div className="flex items-center justify-center gap-3 text-xs font-mono">
                      <span className="text-amber-500 font-bold">Pinyin: {getItemPinyin(roundQuestions[questionIdx].vocab)}</span>
                      <span className="text-emerald-500 font-bold">Vuk: "{getItemVuk(roundQuestions[questionIdx].vocab)}"</span>
                    </div>

                    {/* Audio TTS Button on Question */}
                    <div className="flex items-center justify-center gap-2 pt-1">
                      <button
                        onClick={() => speakChinese(roundQuestions[questionIdx].vocab.char, `quiz-${roundQuestions[questionIdx].vocab.id}`)}
                        className={cn(
                          "px-4 py-2 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-2 shadow-sm border",
                          isPronouncing === `quiz-${roundQuestions[questionIdx].vocab.id}`
                            ? "bg-amber-500 text-zinc-950 border-amber-300 animate-pulse"
                            : "bg-red-500/10 text-red-400 hover:bg-red-500/20 border-red-500/20"
                        )}
                      >
                        <Volume2 className="w-4 h-4" />
                        <span>{isPronouncing === `quiz-${roundQuestions[questionIdx].vocab.id}` ? "Pusta se..." : "Pusti Zvuk / Audio TTS"}</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* 4 Answer Options (Difficult: ONLY ICONS in 2x2 grid | Standard: Rich cards with char + meanings) */}
                {quizDifficulty === 'difficult' ? (
                  <div className="grid grid-cols-2 gap-3.5 sm:gap-4 my-2">
                    {roundQuestions[questionIdx].options.map((opt, oIdx) => {
                      const isSelected = selectedAnswer === oIdx;
                      const isCorrect = opt.isCorrect;

                      return (
                        <button
                          key={oIdx}
                          onClick={() => handleAnswerSubmit(oIdx)}
                          disabled={isAnswered}
                          className={cn(
                            "relative p-6 sm:p-8 rounded-3xl border transition-all flex flex-col items-center justify-center gap-2 group text-center shadow-md",
                            !isAnswered && (
                              isDarkMode 
                                ? "bg-zinc-800/80 border-zinc-700/80 hover:border-amber-400 hover:bg-zinc-750 hover:scale-[1.02] shadow-black/40" 
                                : "bg-white border-zinc-200 hover:border-amber-500 hover:bg-amber-50/40 hover:scale-[1.02] shadow-zinc-200"
                            ),
                            isAnswered && isCorrect && "bg-emerald-950/80 border-emerald-500 ring-2 ring-emerald-500/60 shadow-emerald-900/40 scale-[1.02]",
                            isAnswered && isSelected && !isCorrect && "bg-red-950/80 border-red-500 ring-2 ring-red-500/60 shadow-red-900/40",
                            isAnswered && !isSelected && !isCorrect && "opacity-50 bg-zinc-900/40 border-zinc-800"
                          )}
                        >
                          {/* Shortcut indicator number 1..4 */}
                          <span className={cn(
                            "absolute top-3 left-3 w-6 h-6 rounded-lg text-[10px] font-mono font-black flex items-center justify-center border",
                            isAnswered && isCorrect
                              ? "bg-emerald-500 text-white border-emerald-400"
                              : isAnswered && isSelected && !isCorrect
                              ? "bg-red-500 text-white border-red-400"
                              : "bg-zinc-800 text-zinc-400 border-zinc-700"
                          )}>
                            {oIdx + 1}
                          </span>

                          {/* Large Emoji Icon - ONLY ICONS AS ANSWERS */}
                          <span className="text-6xl sm:text-7xl filter drop-shadow select-none group-hover:scale-110 transition-transform my-3">
                            {opt.emoji || '✨'}
                          </span>

                          {/* Revealed Details AFTER Answer */}
                          {isAnswered && (
                            <motion.div
                              initial={{ opacity: 0, y: 5 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="mt-1 space-y-0.5 border-t border-white/10 pt-2 w-full"
                            >
                              <div className="font-serif font-black text-amber-300 text-lg">
                                {opt.char}
                              </div>
                              <div className="text-xs font-bold text-white truncate px-1">
                                {opt.translation}
                              </div>
                              <div className="text-[10px] text-zinc-400 truncate">
                                {opt.english}
                              </div>
                            </motion.div>
                          )}

                          {isAnswered && isCorrect && (
                            <div className="absolute top-3 right-3 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg">
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </div>
                          )}
                          {isAnswered && isSelected && !isCorrect && (
                            <div className="absolute top-3 right-3 w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center shadow-lg">
                              <X className="w-3.5 h-3.5 stroke-[3]" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {roundQuestions[questionIdx].options.map((opt, oIdx) => {
                      const isSelected = selectedAnswer === oIdx;
                      const isCorrect = opt.isCorrect;

                      return (
                        <button
                          key={oIdx}
                          onClick={() => handleAnswerSubmit(oIdx)}
                          disabled={isAnswered}
                          className={cn(
                            "relative w-full p-4 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 group text-xs",
                            !isAnswered && (
                              isDarkMode 
                                ? "bg-zinc-800/80 border-zinc-700/80 hover:border-amber-400 hover:bg-zinc-800 shadow-sm" 
                                : "bg-zinc-50 border-zinc-200 hover:border-amber-500 hover:bg-amber-50/40 shadow-sm"
                            ),
                            isAnswered && isCorrect && "bg-emerald-950/70 border-emerald-500 text-white shadow-lg ring-2 ring-emerald-500/50",
                            isAnswered && isSelected && !isCorrect && "bg-red-950/70 border-red-500 text-white shadow-lg ring-2 ring-red-500/50",
                            isAnswered && !isSelected && !isCorrect && "opacity-60 bg-zinc-900/40 border-zinc-800"
                          )}
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            {/* Key shortcut badge (1, 2, 3, 4) */}
                            <span className={cn(
                              "w-6 h-6 rounded-lg text-[10px] font-mono font-black flex items-center justify-center shrink-0 border transition-all",
                              isAnswered && isCorrect
                                ? "bg-emerald-500 text-white border-emerald-400"
                                : isAnswered && isSelected && !isCorrect
                                ? "bg-red-500 text-white border-red-400"
                                : isDarkMode
                                ? "bg-zinc-800 text-zinc-400 border-zinc-700 group-hover:border-amber-400 group-hover:text-amber-300"
                                : "bg-zinc-100 text-zinc-600 border-zinc-300 group-hover:border-amber-500 group-hover:text-amber-600"
                            )}>
                              {oIdx + 1}
                            </span>

                            {/* Emoji Icon */}
                            <span className="text-2xl shrink-0 filter drop-shadow select-none group-hover:scale-110 transition-transform">
                              {opt.emoji || '✨'}
                            </span>

                            {/* Character Badge */}
                            <div className={cn(
                              "px-2 py-0.5 rounded-lg font-serif font-black text-lg shrink-0 border shadow-inner",
                              isAnswered && isCorrect
                                ? "bg-emerald-900/80 text-amber-200 border-emerald-400"
                                : isDarkMode
                                ? "bg-zinc-800 text-amber-300 border-zinc-700"
                                : "bg-amber-50 text-amber-700 border-amber-200"
                            )}>
                              {opt.char}
                            </div>

                            {/* Meaning & Translations */}
                            <div className="min-w-0 flex-1">
                              <p className={cn(
                                "font-bold text-xs truncate",
                                isAnswered && isCorrect ? "text-emerald-200" : isDarkMode ? "text-white group-hover:text-amber-300" : "text-zinc-900 group-hover:text-amber-600"
                              )}>
                                {opt.translation}
                              </p>
                              <p className="text-[11px] text-zinc-400 truncate">
                                {opt.english}
                              </p>
                              <p className="text-[10px] font-mono text-amber-400/80 mt-0.5 truncate">
                                {opt.pinyin} • /{opt.vuk}/
                              </p>
                            </div>
                          </div>

                          {/* Audio Preview on option card + Status check */}
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                speakChinese(opt.char, `quiz-opt-${opt.vocabId}-${oIdx}`);
                              }}
                              title="Poslušaj izgovor"
                              className={cn(
                                "p-1.5 rounded-lg transition-all border",
                                isPronouncing === `quiz-opt-${opt.vocabId}-${oIdx}`
                                  ? "bg-amber-500 text-zinc-950 border-amber-300 animate-pulse"
                                  : "bg-zinc-800/60 hover:bg-zinc-700 text-zinc-400 hover:text-white border-zinc-700/60"
                              )}
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>

                            {isAnswered && isCorrect && <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />}
                            {isAnswered && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-red-400 shrink-0" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* DETAILED POST-ANSWER EXPLANATION & TRANSLATION BOTTOM CARD */}
                {isAnswered && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      "p-5 rounded-3xl border space-y-4 text-left shadow-lg mt-4",
                      roundQuestions[questionIdx].options[selectedAnswer ?? -1]?.isCorrect
                        ? "bg-emerald-950/40 border-emerald-500/50 text-emerald-100"
                        : "bg-red-950/40 border-red-500/50 text-red-100"
                    )}
                  >
                    {/* Answer Result Banner */}
                    <div className="flex items-center justify-between border-b pb-3 border-white/10 flex-wrap gap-2">
                      <div className="flex items-center gap-2 font-mono text-sm font-black">
                        {roundQuestions[questionIdx].options[selectedAnswer ?? -1]?.isCorrect ? (
                          <div className="flex items-center gap-2 text-emerald-400">
                            <CheckCircle className="w-5 h-5" />
                            <span>TAČNO! / CORRECT! (+10 pts)</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-red-400">
                            <XCircle className="w-5 h-5" />
                            <span>NETAČNO! / INCORRECT</span>
                          </div>
                        )}
                      </div>

                      {/* Primary Functional Audio Button */}
                      <button
                        onClick={() => speakChinese(roundQuestions[questionIdx].vocab.char, `quiz-${roundQuestions[questionIdx].vocab.id}`)}
                        className={cn(
                          "px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 shadow-md border",
                          isPronouncing === `quiz-${roundQuestions[questionIdx].vocab.id}`
                            ? "bg-amber-500 text-zinc-950 border-amber-300 animate-pulse"
                            : "bg-red-600 text-white border-red-400 hover:bg-red-500"
                        )}
                      >
                        <Volume2 className="w-4 h-4" />
                        <span>{isPronouncing === `quiz-${roundQuestions[questionIdx].vocab.id}` ? "Slušate..." : "🔊 Izgovori Reč (TTS)"}</span>
                      </button>
                    </div>

                    {/* Notice if Answer was Wrong */}
                    {!roundQuestions[questionIdx].options[selectedAnswer ?? -1]?.isCorrect && (
                      <div className="p-3 rounded-2xl bg-red-500/15 border border-red-500/30 text-xs font-mono text-red-200 font-bold flex items-center gap-2 flex-wrap">
                        <span>🎯 Tačan odgovor:</span>
                        <span className="text-white underline flex items-center gap-1.5">
                          <span>{roundQuestions[questionIdx].options[roundQuestions[questionIdx].correctIndex]?.emoji}</span>
                          <span>{roundQuestions[questionIdx].options[roundQuestions[questionIdx].correctIndex]?.char}</span>
                          <span>—</span>
                          <span>{roundQuestions[questionIdx].options[roundQuestions[questionIdx].correctIndex]?.translation}</span>
                          <span>({roundQuestions[questionIdx].options[roundQuestions[questionIdx].correctIndex]?.english})</span>
                        </span>
                      </div>
                    )}

                    {/* Full Word Breakdown & Dual Translations */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-4xl font-serif font-black text-amber-300">{roundQuestions[questionIdx].vocab.char}</span>
                          <div>
                            <p className="text-sm font-mono font-black text-amber-200">
                              Pinyin: {getItemPinyin(roundQuestions[questionIdx].vocab)}
                            </p>
                            <p className="text-xs font-mono font-bold text-emerald-300">
                              Vuk Transliteracija: "{getItemVuk(roundQuestions[questionIdx].vocab)}"
                            </p>
                          </div>
                        </div>
                        <span className="text-3xl">{roundQuestions[questionIdx].vocab.emoji}</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-sans pt-2 border-t border-white/10">
                        <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-400/25 space-y-0.5">
                          <span className="text-[10px] font-mono font-extrabold uppercase text-emerald-400">🇭🇷 Značenje (Srpski/Hrvatski):</span>
                          <p className="font-extrabold text-sm text-emerald-200">{getItemTranslation(roundQuestions[questionIdx].vocab)}</p>
                        </div>
                        <div className="p-2.5 rounded-xl bg-sky-500/10 border border-sky-400/25 space-y-0.5">
                          <span className="text-[10px] font-mono font-extrabold uppercase text-sky-400">🇬🇧 English Translation:</span>
                          <p className="font-extrabold text-sm text-sky-200">{getItemEnglish(roundQuestions[questionIdx].vocab)}</p>
                        </div>
                      </div>

                      {/* Part of speech & Radical */}
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                        <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold">
                          📦 Vrsta reči: {roundQuestions[questionIdx].vocab.category || 'Reč'}
                        </span>
                        {roundQuestions[questionIdx].vocab.radical && (
                          <span className="px-2.5 py-1 rounded-lg bg-red-500/20 text-red-300 border border-red-500/30 font-bold">
                            🏮 Radikal: {roundQuestions[questionIdx].vocab.radical}
                          </span>
                        )}
                      </div>

                      {/* Stoic Quote / Wisdom Context */}
                      {(() => {
                        const qItem = roundQuestions[questionIdx].vocab;
                        const quoteInfo = getItemQuote(qItem);
                        return (
                          <div className="p-3.5 rounded-2xl bg-zinc-950/75 border border-amber-500/25 text-xs space-y-1.5">
                            <div className="flex items-center gap-1.5 text-amber-400 font-mono font-extrabold text-[10px] uppercase">
                              <Sparkles className="w-3.5 h-3.5" /> Mudrost i primer upotrebe:
                            </div>
                            <ChineseQuoteLines
                              quoteInfo={quoteInfo}
                              highlightChar={qItem.char}
                              isDarkMode={true}
                              compact
                            />
                          </div>
                        );
                      })()}
                    </div>

                    {/* Action Bar with Social Media Share Button */}
                    <div className="pt-2 flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => speakChinese(roundQuestions[questionIdx].vocab.char, `quiz-${roundQuestions[questionIdx].vocab.id}`)}
                          className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white transition-all flex items-center gap-1.5"
                        >
                          <Volume2 className="w-4 h-4" /> Ponovi Audio Izgovor
                        </button>

                        <button
                          onClick={(e) => handleCopyQuizSocial(roundQuestions[questionIdx].vocab, e)}
                          className={cn(
                            "px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border shadow-sm",
                            quizCopiedWordId === roundQuestions[questionIdx].vocab.id
                              ? "bg-emerald-600 text-white border-emerald-500"
                              : "bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border-amber-500/40"
                          )}
                        >
                          {quizCopiedWordId === roundQuestions[questionIdx].vocab.id ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Kopirano! ✨</span>
                            </>
                          ) : (
                            <>
                              <Share2 className="w-3.5 h-3.5" />
                              <span>Podeli na Social 📋</span>
                            </>
                          )}
                        </button>
                      </div>

                      <button
                        onClick={handleNextQuestion}
                        className="px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider bg-red-600 text-white hover:bg-red-500 transition-all shadow-md shadow-red-600/30 flex items-center gap-2"
                      >
                        <span>Sledeće Pitanje [Enter / Space]</span>
                        <span>→</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>
            )}

            {quizComplete && (
              <div className={cn(
                "p-8 rounded-3xl border text-center space-y-5",
                isDarkMode ? "bg-zinc-900 border-zinc-800" : "bg-white border-zinc-200 shadow-xl"
              )}>
                <Trophy className="w-14 h-14 text-yellow-500 mx-auto animate-bounce" />
                <div className="space-y-1">
                  <h3 className="text-2xl font-serif font-black">Runda Kvida Završena!</h3>
                  <p className="text-xs text-zinc-400">Uspešno ste testirali vaše kinesko hanzi znanje.</p>
                </div>
                <div className="flex items-center justify-center gap-3 flex-wrap">
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 font-mono text-sm font-black text-emerald-400">
                    Ostvaren Rezultat: {score} XP
                  </div>
                  {quizStreak >= 2 && (
                    <div className="p-4 rounded-2xl bg-orange-500/10 border border-orange-500/20 font-mono text-sm font-black text-orange-400 flex items-center gap-1.5">
                      🔥 Najveći Niz: {quizStreak}x
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-center gap-3 flex-wrap pt-2">
                  <button
                    onClick={() => {
                      const shareText = `🏆 Završio sam rundu Kineskog Hanzi Kviza na WiseFit!\n🎯 Osvojeni Poeni: ${score} XP\n🔥 Najveći Niz: ${quizStreak}x\n\nPridruži se i uči kineski karakter po karakter! #WiseFit #LearnChinese #Hanzi`;
                      navigator.clipboard.writeText(shareText);
                      setQuizCopiedWordId('victory-share');
                      setTimeout(() => setQuizCopiedWordId(null), 2500);
                    }}
                    className={cn(
                      "px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-wider transition-all shadow-md flex items-center gap-2 border",
                      quizCopiedWordId === 'victory-share'
                        ? "bg-emerald-600 text-white border-emerald-500"
                        : "bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30"
                    )}
                  >
                    {quizCopiedWordId === 'victory-share' ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Kopirano! ✨</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-4 h-4" />
                        <span>Podeli Rezultat na Social 📋</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={generateQuizRound}
                    className="px-8 py-3 rounded-2xl text-xs font-black uppercase tracking-wider bg-red-600 text-white hover:bg-red-500 shadow-lg shadow-red-600/20 flex items-center gap-2"
                  >
                    <span>Igraj Ponovo</span>
                    <span>🔄</span>
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* VISUAL FLASHCARDS GAME VIEW */}
        {activeTab === 'flashcards' && (
          <motion.div
            key="flashcards-view"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            <ChineseFlashcardsGame
              vocabList={fullVocabList}
              masteredIds={masteredIds}
              toggleMastered={toggleMastered}
              speakChinese={speakChinese}
              isPronouncing={isPronouncing}
              isDarkMode={isDarkMode}
              isGirlyMode={isGirlyMode}
              onSwitchToQuiz={() => { setActiveTab('quiz'); generateQuizRound(); }}
              onSaveWordToDict={handleWordAddedFromDict}
              existingChars={existingCharactersSet}
              dictionaryCount={fullVocabList.length}
              playerName={user?.displayName || user?.email?.split('@')[0] || undefined}
              userId={user?.uid}
              customQuotes={customQuotes}
            />
          </motion.div>
        )}

        {/* CHINESE ALPHABET (PINYIN, RADICALS & TONES) VIEW */}
        {activeTab === 'alphabet' && (
          <motion.div
            key="alphabet"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            {/* Banner */}
            <div className={cn(
              "p-6 md:p-8 rounded-3xl border relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6",
              isDarkMode ? "bg-gradient-to-br from-red-950/60 via-zinc-900 to-amber-950/40 border-red-500/30" : "bg-gradient-to-br from-red-50 via-white to-amber-50 border-red-200 shadow-md"
            )}>
              <div className="space-y-2 max-w-xl">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-500/20 text-red-400 border border-red-500/30">
                    🇨🇳 Pinyin Fonetska Abeceda
                  </span>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-400 border border-amber-500/30">
                    🧱 Korenski Radikali
                  </span>
                </div>
                <h3 className="text-2xl md:text-3xl font-serif font-black tracking-tight text-red-500 dark:text-red-400">
                  Kineska Abeceda: Pinyin, Radikali & 4 Tona (拼音与部首)
                </h3>
                <p className="text-xs md:text-sm text-zinc-400 leading-relaxed">
                  Kineski jezik nema klasične slova, već koristi Pinyin (21 inicijalni glas), 4 intonaciona tona i korenski radikale (gradivne blokove za Hanzi karaktere). Ovde naučite osnovne zvukove uz Vuk Karadžić fonetiku!
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3">
                <button
                  onClick={() => {
                    setQuizCategory('alphabet');
                    setActiveTab('quiz');
                    generateQuizRound();
                  }}
                  className="w-full sm:w-auto px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-wider bg-red-600 text-white hover:bg-red-500 transition-all shadow-lg shadow-red-600/30 flex items-center justify-center gap-2"
                >
                  <Gamepad2 className="w-4 h-4" /> Pokreni Abeceda Kviz 🚀
                </button>
              </div>
            </div>

            {/* Controls: Search & Filters */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              {/* Category Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                <button
                  onClick={() => setPinyinFilter('all')}
                  className={cn(
                    "px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap",
                    pinyinFilter === 'all'
                      ? "bg-red-600 text-white shadow-md shadow-red-600/20"
                      : isDarkMode ? "bg-zinc-800 text-zinc-400 hover:text-white" : "bg-zinc-100 text-zinc-600"
                  )}
                >
                  🌐 Sve (Pinyin & Radikali)
                </button>
                <button
                  onClick={() => setPinyinFilter('initials')}
                  className={cn(
                    "px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap",
                    pinyinFilter === 'initials'
                      ? "bg-red-600 text-white shadow-md shadow-red-600/20"
                      : isDarkMode ? "bg-zinc-800 text-zinc-400 hover:text-white" : "bg-zinc-100 text-zinc-600"
                  )}
                >
                  🔤 Pinyin Inicijali (21)
                </button>
                <button
                  onClick={() => setPinyinFilter('radicals')}
                  className={cn(
                    "px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap",
                    pinyinFilter === 'radicals'
                      ? "bg-amber-600 text-white shadow-md shadow-amber-600/20"
                      : isDarkMode ? "bg-zinc-800 text-zinc-400 hover:text-white" : "bg-zinc-100 text-zinc-600"
                  )}
                >
                  🧱 Korenski Radikali (10)
                </button>
                <button
                  onClick={() => setPinyinFilter('tones')}
                  className={cn(
                    "px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap",
                    pinyinFilter === 'tones'
                      ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
                      : isDarkMode ? "bg-zinc-800 text-zinc-400 hover:text-white" : "bg-zinc-100 text-zinc-600"
                  )}
                >
                  🎵 4 Tona Kineskog Izgovora
                </button>
              </div>

              {/* Search input */}
              <div className="relative min-w-[240px]">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Pretraži glas, radikal ili Vuk zvuk..."
                  value={pinyinSearch}
                  onChange={(e) => setPinyinSearch(e.target.value)}
                  className={cn(
                    "w-full pl-9 pr-4 py-2 rounded-xl text-xs font-medium border focus:outline-none focus:ring-2 focus:ring-red-500",
                    isDarkMode ? "bg-zinc-900 border-zinc-800 text-white" : "bg-white border-zinc-200 text-zinc-900"
                  )}
                />
              </div>
            </div>

            {/* 4 Tones Feature Banner */}
            {(pinyinFilter === 'all' || pinyinFilter === 'tones') && !pinyinSearch && (
              <div className={cn(
                "p-6 rounded-3xl border space-y-4",
                isDarkMode ? "bg-zinc-900/90 border-emerald-500/30" : "bg-emerald-50/50 border-emerald-200"
              )}>
                <div className="flex items-center gap-2">
                  <span className="text-xl">🎵</span>
                  <h4 className="text-base font-bold text-emerald-400 font-serif">
                    Vodič za 4 Tona Kineskog Izgovora (Intonacija menja značenje!)
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs font-sans">
                  <div className="p-3.5 rounded-2xl bg-zinc-800/40 border border-emerald-500/20 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-black text-emerald-400">1. Ton (mā)</span>
                      <button onClick={() => speakChinese('妈')} className="p-1 text-emerald-400 hover:text-white"><Volume2 className="w-3.5 h-3.5" /></button>
                    </div>
                    <p className="font-black text-white text-sm">Visoki Ravni (5-5)</p>
                    <p className="text-[11px] text-zinc-400">妈 (mā) — Majka</p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-zinc-800/40 border border-emerald-500/20 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-black text-amber-400">2. Ton (má)</span>
                      <button onClick={() => speakChinese('麻')} className="p-1 text-amber-400 hover:text-white"><Volume2 className="w-3.5 h-3.5" /></button>
                    </div>
                    <p className="font-black text-white text-sm">Rastući Ton (3-5)</p>
                    <p className="text-[11px] text-zinc-400">麻 (má) — Konoplja / Utrnuti</p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-zinc-800/40 border border-emerald-500/20 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-black text-blue-400">3. Ton (mǎ)</span>
                      <button onClick={() => speakChinese('马')} className="p-1 text-blue-400 hover:text-white"><Volume2 className="w-3.5 h-3.5" /></button>
                    </div>
                    <p className="font-black text-white text-sm">Silazno-Rastući (2-1-4)</p>
                    <p className="text-[11px] text-zinc-400">马 (mǎ) — Konj</p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-zinc-800/40 border border-emerald-500/20 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-black text-red-400">4. Ton (mà)</span>
                      <button onClick={() => speakChinese('骂')} className="p-1 text-red-400 hover:text-white"><Volume2 className="w-3.5 h-3.5" /></button>
                    </div>
                    <p className="font-black text-white text-sm">Oštar Silazni (5-1)</p>
                    <p className="text-[11px] text-zinc-400">骂 (mà) — Grditi / Psovati</p>
                  </div>
                </div>
              </div>
            )}

            {/* Pinyin Initials Section */}
            {(pinyinFilter === 'all' || pinyinFilter === 'initials') && (
              <div className="space-y-3">
                <h4 className="text-sm font-mono font-black text-red-400 uppercase tracking-wider flex items-center gap-2">
                  <span>🔤 Pinyin Glasovi & Inicijali</span>
                  <span className="text-xs text-zinc-500 font-normal">({CHINESE_PINYIN_INITIALS.length} Glasova)</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {CHINESE_PINYIN_INITIALS.filter(item => {
                    const q = pinyinSearch.toLowerCase();
                    return !q ||
                      item.pinyin.toLowerCase().includes(q) ||
                      item.name.toLowerCase().includes(q) ||
                      item.vuk.toLowerCase().includes(q) ||
                      item.english.toLowerCase().includes(q) ||
                      item.exampleChar.includes(q) ||
                      item.exampleSr.toLowerCase().includes(q);
                  }).map(item => (
                    <motion.div
                      key={item.id}
                      whileHover={{ y: -3 }}
                      className={cn(
                        "p-5 rounded-2xl border flex flex-col justify-between space-y-4 relative group transition-all",
                        isDarkMode ? "bg-zinc-900/90 border-zinc-800 hover:border-red-500/50" : "bg-white border-zinc-200 hover:border-red-300 shadow-sm"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center text-3xl font-mono font-black shadow-inner">
                            {item.pinyin}
                          </div>
                          <div>
                            <h5 className="text-base font-bold text-red-400 font-serif">
                              {item.name}
                            </h5>
                            <p className="text-[11px] font-mono font-semibold text-emerald-400">
                              Vuk: "{item.vuk}"
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={() => speakChinese(item.exampleChar, `pinyin-${item.id}`)}
                          className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-all border border-red-500/20"
                          title="Slušaj primer sa ovim glasom"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="space-y-2 text-xs border-t pt-3 border-zinc-800/50">
                        <div className="flex items-center justify-between text-[10px] font-mono">
                          <span className="text-zinc-400">Engleski Fonem:</span>
                          <span className="text-zinc-200 font-bold">{item.english}</span>
                        </div>

                        <div className="p-2.5 rounded-xl bg-zinc-800/40 border border-zinc-700/50 text-[11px] space-y-1">
                          <span className="text-[10px] font-mono font-bold text-red-400 block uppercase">Primer Upotrebe:</span>
                          <div className="flex items-center justify-between">
                            <span className="font-serif font-bold text-red-200 text-sm">{item.exampleChar} ({item.examplePinyin})</span>
                            <span className="text-zinc-300 font-semibold">{item.exampleSr} ({item.exampleEn})</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Radicals Section */}
            {(pinyinFilter === 'all' || pinyinFilter === 'radicals') && (
              <div className="space-y-3 pt-4 border-t border-zinc-800/60">
                <h4 className="text-sm font-mono font-black text-amber-400 uppercase tracking-wider flex items-center gap-2">
                  <span>🧱 Korenski Radikali (Hanzi Gradivni Blokovi)</span>
                  <span className="text-xs text-zinc-500 font-normal">({CHINESE_ESSENTIAL_RADICALS.length} Radikala)</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {CHINESE_ESSENTIAL_RADICALS.filter(item => {
                    const q = pinyinSearch.toLowerCase();
                    return !q ||
                      item.char.includes(q) ||
                      item.pinyin.toLowerCase().includes(q) ||
                      item.vuk.toLowerCase().includes(q) ||
                      item.nameSr.toLowerCase().includes(q) ||
                      item.meaningSr.toLowerCase().includes(q) ||
                      item.exampleWord.toLowerCase().includes(q);
                  }).map(item => (
                    <motion.div
                      key={item.id}
                      whileHover={{ y: -3 }}
                      className={cn(
                        "p-5 rounded-2xl border flex flex-col justify-between space-y-4 relative group transition-all",
                        isDarkMode ? "bg-zinc-900/90 border-zinc-800 hover:border-amber-500/50" : "bg-white border-zinc-200 hover:border-amber-300 shadow-sm"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center text-2xl font-serif font-black shadow-inner">
                            {item.char}
                          </div>
                          <div>
                            <h5 className="text-base font-bold text-amber-400 font-serif">
                              {item.nameSr}
                            </h5>
                            <p className="text-[11px] font-mono font-semibold text-emerald-400">
                              Pinyin: {item.pinyin} (Vuk: "{item.vuk}")
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={() => speakChinese(item.char.split('/')[0].trim(), `radical-${item.id}`)}
                          className="p-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 transition-all border border-amber-500/20"
                          title="Slušaj izgovor radikala"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="space-y-2 text-xs border-t pt-3 border-zinc-800/50">
                        <div className="flex items-center justify-between text-[10px] font-mono">
                          <span className="text-zinc-400">Broj Poteza (Strokes):</span>
                          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">{item.strokes} Poteza</span>
                        </div>

                        <p className="text-xs text-zinc-300 italic">
                          "{item.meaningSr}"
                        </p>

                        <div className="p-2.5 rounded-xl bg-zinc-800/40 border border-zinc-700/50 text-[11px] space-y-1">
                          <span className="text-[10px] font-mono font-bold text-amber-400 block uppercase">Karakteri sa ovim radikalom:</span>
                          <p className="font-serif text-amber-200 font-bold">{item.exampleWord}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* REAL LIFE EXAMPLES VIEW */}
        {activeTab === 'real-life' && (
          <motion.div
            key="real-life"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <ChineseRealLifeExamples isDarkMode={isDarkMode} />
          </motion.div>
        )}

        {/* AI TUTOR ALICE VIEW (Talkpal inspired with word-by-word tokens & pre-built replies) */}
        {activeTab === 'tutor' && (
          <motion.div
            key="tutor"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <ChineseAiTutorAlice
              isDarkMode={isDarkMode}
              isGirlyMode={isGirlyMode}
              onOpenDictionary={(term) => {
                setDictExplorerInitialQuery(term);
                setIsDictExplorerOpen(true);
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ADMIN EDIT MODAL FOR QUOTES & PRONUNCIATIONS */}
      <AnimatePresence>
        {editingItem && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={cn(
                "w-full max-w-lg rounded-3xl border p-6 space-y-5 shadow-2xl relative max-h-[90vh] overflow-y-auto",
                isDarkMode ? "bg-zinc-900 border-amber-500/40 text-zinc-100" : "bg-white border-amber-200 text-zinc-900"
              )}
            >
              <div className="flex items-center justify-between border-b pb-3 border-amber-500/20">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{editingItem.emoji}</span>
                  <div>
                    <h3 className="text-lg font-serif font-black text-amber-500 flex items-center gap-2">
                      <span>Uredi Izreku & Izgovor</span>
                      <span className="text-[10px] font-mono font-bold bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full">Petar / Admin</span>
                    </h3>
                    <p className="text-xs text-zinc-400 font-serif">Karakter: {editingItem.char}</p>
                  </div>
                </div>
                <button
                  onClick={() => setEditingItem(null)}
                  className="p-1.5 rounded-full hover:bg-zinc-800 text-zinc-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 text-xs font-sans">
                {/* PRONUNCIATION REVISION */}
                <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-3">
                  <h4 className="font-mono font-bold uppercase tracking-wider text-amber-500 text-[11px] flex items-center gap-1.5">
                    <Pencil className="w-3.5 h-3.5" /> Revision Izgovora (Pinyin & Vuk Transliteracija)
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-amber-600 dark:text-amber-300 font-mono">Pinyin Izgovor:</label>
                      <input
                        type="text"
                        value={editPinyin}
                        onChange={(e) => setEditPinyin(e.target.value)}
                        className={cn(
                          "w-full px-3 py-2 rounded-xl border text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-amber-500",
                          isDarkMode ? "bg-zinc-800 border-zinc-700 text-white" : "bg-white border-zinc-300 text-zinc-900"
                        )}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-emerald-600 dark:text-emerald-300 font-mono">Vuk Transliteracija:</label>
                      <input
                        type="text"
                        value={editVuk}
                        onChange={(e) => setEditVuk(e.target.value)}
                        className={cn(
                          "w-full px-3 py-2 rounded-xl border text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500",
                          isDarkMode ? "bg-zinc-800 border-zinc-700 text-white" : "bg-white border-zinc-300 text-zinc-900"
                        )}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-emerald-500 dark:text-emerald-300 font-mono">🇭🇷 Prevod (Srpski/Hrvatski):</label>
                      <input
                        type="text"
                        value={editTranslation}
                        onChange={(e) => setEditTranslation(e.target.value)}
                        className={cn(
                          "w-full px-3 py-2 rounded-xl border text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500",
                          isDarkMode ? "bg-zinc-800 border-emerald-500/30 text-emerald-200" : "bg-white border-emerald-300 text-emerald-900"
                        )}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-sky-500 dark:text-sky-300 font-mono">🇬🇧 Prevod (Engleski):</label>
                      <input
                        type="text"
                        value={editEnglish}
                        onChange={(e) => setEditEnglish(e.target.value)}
                        className={cn(
                          "w-full px-3 py-2 rounded-xl border text-xs font-bold focus:outline-none focus:ring-2 focus:ring-sky-500",
                          isDarkMode ? "bg-zinc-800 border-sky-500/30 text-sky-200" : "bg-white border-sky-300 text-sky-900"
                        )}
                      />
                    </div>
                  </div>
                </div>

                {/* WISE QUOTE REVISION */}
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-3">
                  <h4 className="font-mono font-bold uppercase tracking-wider text-amber-500 text-[11px] flex items-center gap-1.5">
                    📜 Wise Quote / Mudra Izreka u Kvizu
                  </h4>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-amber-600 dark:text-amber-300 font-mono">Mudra Izreka (Kineski Hanzi):</label>
                    <textarea
                      rows={2}
                      value={editQuoteText}
                      onChange={(e) => setEditQuoteText(e.target.value)}
                      className={cn(
                        "w-full px-3 py-2 rounded-xl border text-xs font-serif font-bold focus:outline-none focus:ring-2 focus:ring-amber-500",
                        isDarkMode ? "bg-zinc-800 border-zinc-700 text-white" : "bg-white border-zinc-300 text-zinc-900"
                      )}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-amber-500 dark:text-amber-300 font-mono">Pinyin Izreke (opciono):</label>
                    <input
                      type="text"
                      value={editQuotePinyin}
                      onChange={(e) => setEditQuotePinyin(e.target.value)}
                      placeholder="npr. Wūguī bù xiào biē, dōu zài ní lǐ xiē."
                      className={cn(
                        "w-full px-3 py-2 rounded-xl border text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-amber-500",
                        isDarkMode ? "bg-zinc-800 border-amber-500/30 text-amber-300" : "bg-white border-amber-300 text-amber-900"
                      )}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-emerald-500 dark:text-emerald-300 font-mono">🇭🇷 Prevod Izreke (Srpski / Hrvatski):</label>
                    <textarea
                      rows={2}
                      value={editQuoteSerbian}
                      onChange={(e) => setEditQuoteSerbian(e.target.value)}
                      placeholder="Prevod na srpski/hrvatski..."
                      className={cn(
                        "w-full px-3 py-2 rounded-xl border text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500",
                        isDarkMode ? "bg-zinc-800 border-emerald-500/30 text-emerald-200" : "bg-white border-emerald-300 text-emerald-900"
                      )}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-sky-500 dark:text-sky-300 font-mono">🇬🇧 Prevod Izreke (Engleski & Napomena):</label>
                    <textarea
                      rows={2}
                      value={editQuoteTranslation}
                      onChange={(e) => setEditQuoteTranslation(e.target.value)}
                      placeholder="English meaning (optional Rhyme & Rhythm note)..."
                      className={cn(
                        "w-full px-3 py-2 rounded-xl border text-xs font-bold focus:outline-none focus:ring-2 focus:ring-sky-500",
                        isDarkMode ? "bg-zinc-800 border-sky-500/30 text-sky-200" : "bg-white border-sky-300 text-sky-900"
                      )}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-amber-500/20">
                <button
                  type="button"
                  onClick={handleResetEdit}
                  className="px-3 py-2 rounded-xl text-xs font-bold text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-all flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Resetuj na Fabričko
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingItem(null)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-zinc-400 hover:bg-zinc-800"
                  >
                    Odustani
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveEdit}
                    className="px-5 py-2 rounded-xl text-xs font-black bg-amber-600 text-white hover:bg-amber-500 transition-all shadow-md flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4" /> Sačuvaj Izmene
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CC-CEDICT 125,000+ Word Explorer & 3rd-Party API Modal */}
      <ChineseDictExplorerModal
        isOpen={isDictExplorerOpen}
        onClose={() => setIsDictExplorerOpen(false)}
        onWordAdded={handleWordAddedFromDict}
        existingChars={existingCharactersSet}
        isDarkMode={isDarkMode}
        isGirlyMode={isGirlyMode}
        speakChinese={speakChinese}
        initialQuery={dictExplorerInitialQuery}
      />

      {/* Non-blocking Toast Notification - Positioned above bottom nav on mobile so it is always visible */}
      <AnimatePresence>
        {dictToast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            onClick={() => setDictToast(null)}
            className="fixed bottom-24 sm:bottom-8 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-sm z-[80] p-3.5 sm:p-4 rounded-2xl bg-emerald-600/95 backdrop-blur-md text-white font-bold text-xs shadow-2xl shadow-emerald-950/60 flex items-center gap-2.5 border border-emerald-400 cursor-pointer"
          >
            <CheckCircle className="w-4 h-4 text-white shrink-0" />
            <span className="leading-snug">{dictToast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
