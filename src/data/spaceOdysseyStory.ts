import type { HeroClassId, OfficerGender } from '../lib/rpgHeroSystem';
import type { QuizOptionLetter } from './spaceOdysseyMissions';

export interface WordGloss {
  emoji: string;
  zh: string;
  pinyin: string;
  vuk: string;
  sr: string;
  en: string;
}

export interface CrewBiography {
  classId: HeroClassId;
  names: {
    male: string;
    female: string;
  };
  callsignZh: string;
  callsignPinyin: string;
  rankEn: string;
  rankSr: string;
  originEn: string;
  originSr: string;
  bioEn: string;
  bioSr: string;
  hobbiesEn: string[];
  hobbiesSr: string[];
  philosophyTitleEn: string;
  philosophyEn: string;
  philosophySr: string;
  mottoZh: string;
  mottoPinyin: string;
  mottoVuk: string;
  mottoEn: string;
  mottoSr: string;
}

export interface MissionStoryIntro {
  level: number;
  chapterLabel: string;
  titleEn: string;
  titleSr: string;
  titleZh: string;
  titlePinyin: string;
  stardate: string;
  narrativeEn: string;
  narrativeSr: string;
  openingLineZh: string;
  openingLinePinyin: string;
  openingLineEn: string;
  openingLineSr: string;
  keyWords: WordGloss[];
}

export interface CreatedStoryChapter {
  id: string;
  dialogueId: string;
  branchLetter: QuizOptionLetter;
  chapterCode: string;
  titleZh: string;
  titlePinyin: string;
  titleEn: string;
  titleSr: string;
  toneLabel: string;
  summaryEn: string;
  summarySr: string;
  epilogueZh: string;
  epiloguePinyin: string;
  epilogueEn: string;
  epilogueSr: string;
}

export interface CrewDialogueChoice {
  id: string;
  letter: QuizOptionLetter;
  emoji: string;
  zh: string;
  pinyin: string;
  vuk: string;
  en: string;
  sr: string;
  crewReplyZh: string;
  crewReplyPinyin: string;
  crewReplyEn: string;
  crewReplySr: string;
  createdChapter: CreatedStoryChapter;
}

export interface CrewDialogueScene {
  id: string;
  order: number;
  unlockAtLevel: number;
  crewClassId: HeroClassId;
  settingEn: string;
  settingSr: string;
  titleEn: string;
  titleSr: string;
  titleZh: string;
  crewLineEmoji: string;
  crewLineZh: string;
  crewLinePinyin: string;
  crewLineVuk: string;
  crewLineEn: string;
  crewLineSr: string;
  keyWords: WordGloss[];
  choices: [CrewDialogueChoice, CrewDialogueChoice, CrewDialogueChoice, CrewDialogueChoice];
}

// ============================================================================
// 1. FULL CREW BIOGRAPHIES (Hobbies, Philosophy, Origin & Chinese Motto)
// ============================================================================
export const CREW_DOSSIERS: Record<HeroClassId, CrewBiography> = {
  paladin: {
    classId: 'paladin',
    names: {
      male: 'Cmdr. Marko Vance',
      female: 'Capt. Elena Vance',
    },
    callsignZh: '舰长 · 总指挥',
    callsignPinyin: 'Jiànzhǎng · Zǒngzhǐhuī',
    rankEn: 'Chief Commander · Discovery IX',
    rankSr: 'Glavni Komandant · Discovery IX',
    originEn: 'Adriatic Orbital Academy · Split & Geneva',
    originSr: 'Jadranska Orbitalna Akademija · Split i Ženeva',
    bioEn:
      'Appointed Chief Commander of Discovery IX after leading three deep-silence orbital expeditions without a single crew casualty. Trained in classical diplomacy and crisis command, they bridge human judgment with PAL-9000’s cold precision.',
    bioSr:
      'Imenovan za Glavnog Komandanta broda Discovery IX nakon tri duboke orbitalne misije bez ijednog gubitka. Školovan u klasičnoj diplomatiji i kriznom komandovanju, povezuje ljudsku intuiciju i logiku sistema PAL-9000.',
    hobbiesEn: [
      'Zero-gravity classical chess',
      'Hand-drawn celestial star charts',
      'Brewing roasted oolong tea before watch shifts',
      'Centrifuge calisthenics & breath control',
    ],
    hobbiesSr: [
      'Klasični šah u bestežinskom stanju',
      'Ručno crtanje zvezdanih karata',
      'Priprema oolong čaja pred smenu na mostu',
      'Kalistenika i kontrola disanja u centrifugi',
    ],
    philosophyTitleEn: 'Stoic Equanimity (斯多葛定力)',
    philosophyEn:
      'Command is not raising your voice against the cosmos; it is keeping your heartbeat steady when every instrument falls silent. Inspired by Marcus Aurelius and Sun Tzu.',
    philosophySr:
      'Komanda nije podizanje glasa protiv svemira, već miran puls kada svi instrumenti utihnu. Inspirisan Markom Aurelijem i Sun Cuom.',
    mottoZh: '静水深流',
    mottoPinyin: 'Jìngshuǐ shēnliú',
    mottoVuk: 'Đingšuej šenlju',
    mottoEn: 'Still waters run deep.',
    mottoSr: 'Tiha voda breg roni.',
  },
  wizard: {
    classId: 'wizard',
    names: {
      male: 'Dr. Lin Chen (林晨)',
      female: 'Dr. Mei Lin (林梅)',
    },
    callsignZh: '首席科学官',
    callsignPinyin: 'Shǒuxí Kēxuéguān',
    rankEn: 'Chief Science & Xenolinguistics Officer',
    rankSr: 'Glavni Oficir za Nauku i Ksenolingvistiku',
    originEn: 'Nanjing Quantum Institute & Zurich Observatory',
    originSr: 'Kvantni Institut u Nankingu i Opservatorija u Cirihu',
    bioEn:
      'Astrophysicist and comparative linguist who built Discovery IX’s Mandarin command lexicon so human consciousness and artificial logic share a poetic, exact vocabulary across light-years.',
    bioSr:
      'Astrofizičar i lingvista koji je stvorio mandarinski komandni sistem broda Discovery IX kako bi ljudski um i veštačka inteligencija delili precizan i dubok jezik kroz svetlosne godine.',
    hobbiesEn: [
      'Playing Go (Weiqi) against PAL-9000',
      'Transcribing Bach cello suites in low gravity',
      'Magnetic-ink brush calligraphy',
      'Translating ancient astronomical manuscripts',
    ],
    hobbiesSr: [
      'Igranje igre Go (Weiqi) protiv sistema PAL-9000',
      'Transkripcija Bahovih svita za violončelo',
      'Kaligrafija magnetnim mastilom',
      'Prevođenje drevnih astronomskih rukopisa',
    ],
    philosophyTitleEn: 'Empirical Wonder (格物致知)',
    philosophyEn:
      'Every distant signal is a mirror. What we discover in the silence of deep space reflects the honesty and patience of our own inquiry. Rooted in Daoist observation and Spinoza.',
    philosophySr:
      'Svaki daleki signal je ogledalo. Ono što otkrijemo u tišini svemira odražava iskrenost i strpljenje naše sopstvene radoznalosti. Zasnovano na taoizmu i Spinozi.',
    mottoZh: '格物致知',
    mottoPinyin: 'Géwù zhìzhī',
    mottoVuk: 'Gevu džidži',
    mottoEn: 'Investigate things to attain true knowledge.',
    mottoSr: 'Istražuj pojave da bi dostigao istinsko znanje.',
  },
  barbarian: {
    classId: 'barbarian',
    names: {
      male: 'Lt. Cmdr. Stefan Kovač',
      female: 'Lt. Cmdr. Lara Kovač',
    },
    callsignZh: '战术防御官',
    callsignPinyin: 'Zhànshù Fángyùguān',
    rankEn: 'Chief Tactical & Shield Operations Officer',
    rankSr: 'Glavni Taktički Oficir i Zaštita Broda',
    originEn: 'Belgrade Aerospace Wing & Lunar Rescue Corps',
    originSr: 'Beogradska Vazduhoplovna Akademija i Lunarna Spasilačka Jedinica',
    bioEn:
      'Former orbital rescue pilot celebrated for manually docking a powerless transport using only starlight triangulation and slow box-breathing. Guards the crew with calm vigilance.',
    bioSr:
      'Bivši orbitalni spasilački pilot poznat po ručnom spajanju broda bez struje koristeći samo zvezde i tehniku disanja. Čuva posadu mirnom i nepokolebljivom budnošću.',
    hobbiesEn: [
      'Apnea breath-hold & autonomic recovery drills',
      'Restoring vintage mechanical pilot chronographs',
      'Silent sword-form kata in the gym bay',
      'Studying classical strategic history',
    ],
    hobbiesSr: [
      'Trening zadržavanja daha i kontrole pulsa',
      'Restauracija starih mehaničkih pilotskih satova',
      'Vežbanje borilačkih formi u brodskoj sali',
      'Proučavanje klasične strateške istorije',
    ],
    philosophyTitleEn: 'Protective Discipline (止戈为武)',
    philosophyEn:
      'True martial strength exists to prevent harm, never to seek conflict. Preparation and self-mastery are the quiet architecture of peace. Guided by Epictetus and classical chivalry.',
    philosophySr:
      'Prava snaga postoji da bi sprečila štetu, nikada da bi tražila sukob. Spremnost i samokontrola su tiha arhitektura mira. Vođen Epiktetom i viteškom etikom.',
    mottoZh: '居安思危',
    mottoPinyin: 'Jū ān sī wēi',
    mottoVuk: 'Đu an si vej',
    mottoEn: 'In times of peace, stay mindful of danger.',
    mottoSr: 'U miru misli na oprez i spremnost.',
  },
  archer: {
    classId: 'archer',
    names: {
      male: 'Chief Eng. Nikola Radić',
      female: 'Chief Eng. Vera Radić',
    },
    callsignZh: '首席轮机长',
    callsignPinyin: 'Shǒuxí Lúnjīzhǎng',
    rankEn: 'Chief Propulsion & Life-Support Architect',
    rankSr: 'Glavni Inženjer Pogona i Sistema Života',
    originEn: 'Zagreb Fusion Laboratory & High-Orbit Drydock',
    originSr: 'Fuziona Laboratorija u Zagrebu i Orbitalno Brodogradilište',
    bioEn:
      'Systems architect who tuned Discovery IX’s ion-plasma engines with resonant coils inspired by Nikola Tesla’s notebooks. Believes every wire and oxygen valve carries a human promise.',
    bioSr:
      'Arhitekta sistema koji je podesio jonske motore broda Discovery IX rezonantnim kalemovima inspirisanim beleškama Nikole Tesle. Veruje da svaki ventil kiseonika nosi ljudsko obećanje.',
    hobbiesEn: [
      'Building ambient analog synthesizers',
      'Cultivating hydroponic rosemary and bonsai',
      'Graphite architectural sketches of starships',
      'Micro-roasting single-origin espresso beans',
    ],
    hobbiesSr: [
      'Izrada analognih sintisajzera za zvukove svemira',
      'Uzgoj hidroponskog ruzmarina i bonsaija',
      'Grafitne skice svemirskih brodova',
      'Prženje specijalne kafe za posadu',
    ],
    philosophyTitleEn: 'Harmonic Craftsmanship (匠心独运)',
    philosophyEn:
      'A starship is not cold titanium; it is a finely tuned musical instrument carrying fragile human awareness across the dark ocean of space. Inspired by Nikola Tesla and Aristotelian craft.',
    philosophySr:
      'Zvezdani brod nije hladan titanijum, već precizno naštimovan muzički instrument koji nosi krhku ljudsku svest preko okeana svemira. Inspirisan Nikolom Teslom.',
    mottoZh: '匠心独运',
    mottoPinyin: 'Jiàngxīn dúyùn',
    mottoVuk: 'Đangśin dujun',
    mottoEn: 'Masterful craft guided by heart and mind.',
    mottoSr: 'Majstorstvo vođeno srcem i umom.',
  },
};

export function getCrewMemberName(classId: HeroClassId, gender: OfficerGender): string {
  return CREW_DOSSIERS[classId]?.names[gender] || CREW_DOSSIERS.paladin.names[gender];
}

// ============================================================================
// 2. MISSION STORY INTROS (Played at Start of Each Sector & Replayable)
// ============================================================================
export const MISSION_INTROS: Record<number, MissionStoryIntro> = {
  1: {
    level: 1,
    chapterLabel: 'Prologue · Sector 01',
    titleEn: 'Departure from the Blue Horizon',
    titleSr: 'Polazak sa Plavog Horizonta',
    titleZh: '离开蔚蓝轨道',
    titlePinyin: 'Líkāi wèilán guǐdào',
    stardate: '2029.014 · High Earth Orbit',
    narrativeEn:
      'Year 2029. High above Earth’s glowing blue crescent, the deep-space vessel Discovery IX awaits your voice. Its optical core PAL-9000 operates entirely in Mandarin—to cross the silent cosmos, you and your crew must master the language of the bridge.',
    narrativeSr:
      'Godina 2029. Visoko iznad plavog srpa Zemlje, dubokosvemirski brod Discovery IX čeka tvoj glas. Računar PAL-9000 komunicira isključivo na kineskom — da biste prešli tihi svemir, ti i posada morate ovladati jezikom komandnog mosta.',
    openingLineZh: '探索九号已就位，人类即将驶向深空。',
    openingLinePinyin: 'Tànsuǒ Jiǔhào yǐ jiùwèi, rénlèi jíjiāng shǐxiàng shēnkōng.',
    openingLineEn: 'Discovery IX is in position; humanity is about to sail into deep space.',
    openingLineSr: 'Discovery IX je na položaju; čovečanstvo kreće u duboki svemir.',
    keyWords: [
      { emoji: '🚀', zh: '探索', pinyin: 'tànsuǒ', vuk: 'tansuo', sr: 'istraživati', en: 'explore' },
      { emoji: '🌍', zh: '轨道', pinyin: 'guǐdào', vuk: 'guejdao', sr: 'orbita', en: 'orbit' },
      { emoji: '🌌', zh: '深空', pinyin: 'shēnkōng', vuk: 'šenkung', sr: 'duboki svemir', en: 'deep space' },
    ],
  },
  2: {
    level: 2,
    chapterLabel: 'Chapter II · Sector 02',
    titleEn: 'Fire in the Quiet Void',
    titleSr: 'Vatra u Tihoj Praznini',
    titleZh: '静谧虚空中的风暴',
    titlePinyin: 'Jìngmì xūkōng zhōng de fēngbào',
    stardate: '2029.048 · Inner Heliosphere',
    narrativeEn:
      'Weeks after leaving Earth’s crescent behind, the silence breaks. An invisible tide of high-energy solar radiation sweeps across your trajectory—testing whether calm discipline and Chinese shield protocols can protect the crew.',
    narrativeSr:
      'Nedeljama nakon odlaska od Zemlje, tišina se lomi. Nevidljivi talas snažne solarne radijacije preseca vašu putanju — testirajući da li smirena disciplina i kineske komande štitova mogu sačuvati posadu.',
    openingLineZh: '风暴虽猛，冷静的指挥官永不慌乱。',
    openingLinePinyin: 'Fēngbào suī měng, lěngjìng de zhǐhuīguān yǒng bù huāngluàn.',
    openingLineEn: 'Though the storm is fierce, a calm commander never panics.',
    openingLineSr: 'Iako je oluja snažna, smiren komandant nikada ne paniči.',
    keyWords: [
      { emoji: '☀️', zh: '风暴', pinyin: 'fēngbào', vuk: 'fengbao', sr: 'oluja', en: 'storm' },
      { emoji: '🛡️', zh: '护盾', pinyin: 'hùdùn', vuk: 'hudun', sr: 'štit', en: 'shield' },
      { emoji: '🔋', zh: '能源', pinyin: 'néngyuán', vuk: 'nengjuan', sr: 'energija', en: 'energy' },
    ],
  },
  3: {
    level: 3,
    chapterLabel: 'Chapter III · Sector 03',
    titleEn: 'Veil of Starlight Dust',
    titleSr: 'Veo Zvezdane Prašine',
    titleZh: '星云尘埃的迷雾',
    titlePinyin: 'Xīngyún chénāi de míwù',
    stardate: '2029.092 · Ionized Nebula',
    narrativeEn:
      'Discovery IX glides into a shimmering interstellar cloud where optical starlight dims and old forgotten beacons still whisper through the static. Only precision radar and thoughtful command will reveal the safe corridor.',
    narrativeSr:
      'Discovery IX uplovljava u svetlucavi međuzvezdani oblak gde svetlost zvezda bledi, a stari zaboravljeni farovi još uvek šapuću kroz šum. Samo precizan radar i promišljena komanda otkriće čist prolaz.',
    openingLineZh: '迷雾之中，唯有清醒的航向指引光明。',
    openingLinePinyin: 'Míwù zhīzhōng, wéiyǒu qīngxǐng de hángxiàng zhǐyǐn guāngmíng.',
    openingLineEn: 'Inside the mist, only a clear heading leads toward the light.',
    openingLineSr: 'U magli samo jasan kurs vodi ka svetlosti.',
    keyWords: [
      { emoji: '✨', zh: '星云', pinyin: 'xīngyún', vuk: 'śingjun', sr: 'maglina', en: 'nebula' },
      { emoji: '🔭', zh: '雷达', pinyin: 'léidá', vuk: 'lejda', sr: 'radar', en: 'radar' },
      { emoji: '🧭', zh: '航向', pinyin: 'hángxiàng', vuk: 'hangśang', sr: 'kurs / pravac', en: 'course / heading' },
    ],
  },
  4: {
    level: 4,
    chapterLabel: 'Chapter IV · Sector 04',
    titleEn: 'Sanctuary at Outpost IX',
    titleSr: 'Utočište na Stanici IX',
    titleZh: '第九中继站的休整',
    titlePinyin: 'Dìjiǔ zhōngjìzhàn de xiūzhěng',
    stardate: '2029.131 · Deep Relay Outpost',
    narrativeEn:
      'Far beyond the inner planets floats humanity’s last quiet lighthouse—Relay Outpost IX. Before crossing into uncharted interstellar space, you must dock with zero error, mend the hull, and renew the ship’s air.',
    narrativeSr:
      'Daleko iza unutrašnjih planeta lebdi poslednji tihi svetionik čovečanstva — Relejna Stanica IX. Pre ulaska u neistraženi međuzvezdani prostor moraš pristati bez greške, popraviti trup i osvežiti vazduh.',
    openingLineZh: '停下来修复与呼吸，是为了走得更远。',
    openingLinePinyin: 'Tíng xiàlái xiūfù yǔ hūxī, shì wèile zǒude gèng yuǎn.',
    openingLineEn: 'Pausing to repair and breathe is how we travel farther.',
    openingLineSr: 'Zastati radi popravke i daha način je da stignemo još dalje.',
    keyWords: [
      { emoji: '⚓', zh: '停靠', pinyin: 'tíngkào', vuk: 'tingkao', sr: 'pristati', en: 'dock' },
      { emoji: '🔧', zh: '修复', pinyin: 'xiūfù', vuk: 'śufu', sr: 'popraviti', en: 'repair' },
      { emoji: '💨', zh: '氧气', pinyin: 'yǎngqì', vuk: 'jangći', sr: 'kiseonik', en: 'oxygen' },
    ],
  },
  5: {
    level: 5,
    chapterLabel: 'Chapter V · Sector 05',
    titleEn: 'The Rhythm of the Pulsar',
    titleSr: 'Ritam Pulsara',
    titleZh: '脉冲星的神秘回响',
    titlePinyin: 'Màichōng xīng de shénmì huíxiǎng',
    stardate: '2029.188 · Interstellar Edge',
    narrativeEn:
      'Earth’s radio is now hours behind you. In the black stillness of the pulsar band, a rhythmic waveform repeats in the impossible mathematical proportion of 1 : 4 : 9—an invitation no natural star could write.',
    narrativeSr:
      'Zemaljski radio kasni satima iza vas. U crnoj tišini pojasa pulsara ponavlja se ritmičan talas u nemogućem matematičkom odnosu 1 : 4 : 9 — poziv koji nijedna prirodna zvezda nije mogla napisati.',
    openingLineZh: '宇宙的沉默背后，隐藏着智慧的节奏。',
    openingLinePinyin: 'Yǔzhòu de chénmò bèihòu, yǐncángzhe zhìhuì de jiézòu.',
    openingLineEn: 'Behind the silence of the universe lies a rhythm of intelligence.',
    openingLineSr: 'Iza tišine univerzuma krije se ritam inteligencije.',
    keyWords: [
      { emoji: '🛰️', zh: '探测器', pinyin: 'tàncèqì', vuk: 'tanceći', sr: 'sonda', en: 'probe' },
      { emoji: '📊', zh: '数据', pinyin: 'shùjù', vuk: 'šuđu', sr: 'podaci', en: 'data' },
      { emoji: '🧘', zh: '冷静', pinyin: 'lěngjìng', vuk: 'lengđing', sr: 'smiren', en: 'calm' },
    ],
  },
  6: {
    level: 6,
    chapterLabel: 'Chapter VI · Sector 06',
    titleEn: 'Mirror of Trust',
    titleSr: 'Ogledalo Poverenja',
    titleZh: '信任与真理之镜',
    titlePinyin: 'Xìnrèn yǔ zhēnlǐ zhī jìng',
    stardate: '2029.224 · Galactic Rim',
    narrativeEn:
      'As a distant spiral galaxy unfolds across the canopy, a prime-number harmony fills the speakers—and PAL-9000 uncovers sealed orders withheld from its core. Now your humanity, not just your skill, guides the mission.',
    narrativeSr:
      'Dok se daleka spiralna galaksija širi pred prozorom, harmonija prostih brojeva ispunjava kabinu — a PAL-9000 otkriva tajne naredbe sakrivene od njegovog jezgra. Sada tvoja ljudskost, a ne samo veština, vodi brod.',
    openingLineZh: '真正的力量源于透明与彼此信任。',
    openingLinePinyin: 'Zhēnzhèng de lìliàng yuányú tòumíng yǔ bǐcǐ xìnrèn.',
    openingLineEn: 'True strength is born from transparency and mutual trust.',
    openingLineSr: 'Prava snaga rađa se iz iskrenosti i međusobnog poverenja.',
    keyWords: [
      { emoji: '🎵', zh: '回声', pinyin: 'huíshēng', vuk: 'huejšeng', sr: 'odjek / eho', en: 'echo' },
      { emoji: '🤝', zh: '信任', pinyin: 'xìnrèn', vuk: 'śinren', sr: 'poverenje', en: 'trust' },
      { emoji: '🗺️', zh: '星图', pinyin: 'xīngtú', vuk: 'śingtu', sr: 'zvezdana mapa', en: 'star chart' },
    ],
  },
  7: {
    level: 7,
    chapterLabel: 'Chapter VII · Sector 07',
    titleEn: 'At the Edge of Spacetime',
    titleSr: 'Na Ivici Prostora i Vremena',
    titleZh: '时空边界的问候',
    titlePinyin: 'Shíkōng biānjiè de wènhòu',
    stardate: '2029.251 · Gravity Lens',
    narrativeEn:
      'Starlight bends softly around an invisible threshold ahead. A luminous corridor awakens and asks humanity a single question in clear Mandarin: What do you carry across the stars?',
    narrativeSr:
      'Zvezdana svetlost se blago savija oko nevidljivog praga ispred vas. Svetlosni koridor se budi i postavlja čovečanstvu jedno jedino pitanje na jasnom kineskom: Šta nosite preko zvezda?',
    openingLineZh: '跨越亿万公里，人类以和平与智慧作答。',
    openingLinePinyin: 'Kuàyuè yìwàn gōnglǐ, rénlèi yǐ hépíng yǔ zhìhuì zuòdá.',
    openingLineEn: 'Across billions of kilometers, humanity answers with peace and wisdom.',
    openingLineSr: 'Preko milijardi kilometara, čovečanstvo odgovara mirom i mudrošću.',
    keyWords: [
      { emoji: '🌀', zh: '空间', pinyin: 'kōngjiān', vuk: 'kungđjen', sr: 'prostor', en: 'space' },
      { emoji: '🕊️', zh: '和平', pinyin: 'hépíng', vuk: 'heping', sr: 'mir', en: 'peace' },
      { emoji: '🧠', zh: '智慧', pinyin: 'zhìhuì', vuk: 'džihuej', sr: 'mudrost', en: 'wisdom' },
    ],
  },
  8: {
    level: 8,
    chapterLabel: 'Finale · Sector 08',
    titleEn: 'Beyond the Star Gate',
    titleSr: 'S Onu Stranu Zvezdane Kapije',
    titleZh: '穿越星门彼岸',
    titlePinyin: 'Chuānyuè xīngmén bǐàn',
    stardate: '2029.299 · Star Gate Horizon',
    narrativeEn:
      'Earth’s final transmission fades into gentle starlight. The crew stands quietly beside you on the white bridge of Discovery IX as the Star Gate opens into a newborn sea of stars.',
    narrativeSr:
      'Poslednja poruka sa Zemlje lagano nestaje u zvezdanoj svetlosti. Posada tiho stoji uz tebe na belom mostu broda Discovery IX dok se Zvezdana kapija otvara ka novom moru zvezda.',
    openingLineZh: '星辰大海就在前方，新的纪元由你开启。',
    openingLinePinyin: 'Xīngchén dàhǎi jiù zài qiánfāng, xīn de jìyuán yóu nǐ kāiqǐ.',
    openingLineEn: 'The ocean of stars lies ahead; a new era begins with your command.',
    openingLineSr: 'More zvezda je pred tobom; nova era počinje tvojom komandom.',
    keyWords: [
      { emoji: '⚡', zh: '跃迁', pinyin: 'yuèqiān', vuk: 'juećjen', sr: 'vorp skok', en: 'warp jump' },
      { emoji: '🌟', zh: '星辰', pinyin: 'xīngchén', vuk: 'śingčen', sr: 'zvezde', en: 'stars' },
      { emoji: '✨', zh: '新纪元', pinyin: 'xīn jìyuán', vuk: 'śin đijuan', sr: 'nova era', en: 'new era' },
    ],
  },
};

// ============================================================================
// 3. CHIEF COMMANDER ↔ CREW DIALOGUES (4 Options → Create Brand-New Chapters!)
// ============================================================================
export const CREW_DIALOGUES: CrewDialogueScene[] = [
  {
    id: 'dlg_01_science',
    order: 1,
    unlockAtLevel: 1,
    crewClassId: 'wizard',
    settingEn: 'Bridge Observation Deck · Watch Shift I',
    settingSr: 'Osmatračnica Mosta · Prva Smena',
    titleEn: 'The Meaning of the First Signal',
    titleSr: 'Smisao Prvog Signala',
    titleZh: '与科学官对话：深空第一声',
    crewLineEmoji: '🔭',
    crewLineZh: '总指挥，看着窗外无尽的星海，你认为人类为什么必须进入深空？',
    crewLinePinyin: 'Zǒngzhǐhuī, kànzhe chuāngwài wújìn de xīnghǎi, nǐ rènwéi rénlèi wèishénme bìxū jìnrù shēnkōng?',
    crewLineVuk: 'Dzungdžihuej, kandže čuangvai vuđin de śinghai, ni renvej renlej vejšenme biśu đinru šenkung?',
    crewLineEn: 'Chief Commander, looking out at this endless sea of stars—why must humanity voyage into deep space?',
    crewLineSr: 'Glavni Komandante, dok gledamo ovo beskrajno more zvezda — zašto čovečanstvo mora krenuti u duboki svemir?',
    keyWords: [
      { emoji: '⭐', zh: '总指挥', pinyin: 'zǒngzhǐhuī', vuk: 'dzungdžihuej', sr: 'glavni komandant', en: 'chief commander' },
      { emoji: '🌌', zh: '星海', pinyin: 'xīnghǎi', vuk: 'śinghai', sr: 'more zvezda', en: 'sea of stars' },
      { emoji: '🌍', zh: '人类', pinyin: 'rénlèi', vuk: 'renlej', sr: 'čovečanstvo', en: 'humanity' },
      { emoji: '🚀', zh: '进入', pinyin: 'jìnrù', vuk: 'đinru', sr: 'ući / zakoračiti', en: 'enter' },
    ],
    choices: [
      {
        id: 'dlg_01_a',
        letter: 'A',
        emoji: '🔬',
        zh: '为了寻找真理与科学答案。',
        pinyin: 'Wèile xúnzhǎo zhēnlǐ yǔ kēxué dáàn.',
        vuk: 'Vejle śundžao dženli ju keśue daan.',
        en: 'To seek truth and scientific answers.',
        sr: 'Da bismo pronašli istinu i naučne odgovore.',
        crewReplyZh: '正是如此！我会把每一次光谱观测都写进新星图。',
        crewReplyPinyin: 'Zhèngshì rúcǐ! Wǒ huì bǎ měi yī cì guāngpǔ guāncè dōu xiějìn xīn xīngtú.',
        crewReplyEn: 'Exactly! I will log every spectral reading into our new star atlas.',
        crewReplySr: 'Upravo tako! Svako spektralno merenje upisaću u naš novi zvezdani atlas.',
        createdChapter: {
          id: 'ch_01_a_truth',
          dialogueId: 'dlg_01_science',
          branchLetter: 'A',
          chapterCode: 'CHAPTER I-A',
          titleZh: '真理之光',
          titlePinyin: 'Zhēnlǐ zhī guāng',
          titleEn: 'Light of Empirical Truth',
          titleSr: 'Svetlost Naučne Istine',
          toneLabel: 'Scientific Path',
          summaryEn: 'You dedicated Discovery IX to fearless empirical discovery. The Science Officer opens the Deep Spectral Archive.',
          summarySr: 'Posvetio si brod Discovery IX neustrašivom naučnom otkrivanju. Oficir za nauku otvara Duboku Spektralnu Arhivu.',
          epilogueZh: '科学让人类在黑暗中点亮理性的灯塔。',
          epiloguePinyin: 'Kēxué ràng rénlèi zài hēiàn zhōng diǎnliàng lǐxìng de dēngtǎ.',
          epilogueEn: 'Science lets humanity kindle a lighthouse of reason in the dark.',
          epilogueSr: 'Nauka omogućava čovečanstvu da zapali svetionik razuma u tami.',
        },
      },
      {
        id: 'dlg_01_b',
        letter: 'B',
        emoji: '🕊️',
        zh: '为了建立跨越星际的和平友谊。',
        pinyin: 'Wèile jiànlì kuàyuè xīngjì de hépíng yǒuyì.',
        vuk: 'Vejle đjenli kuajue śingđi de heping jouji.',
        en: 'To build peaceful friendship across the stars.',
        sr: 'Da izgradimo miroljubivo prijateljstvo među zvezdama.',
        crewReplyZh: '多么温暖的愿景。我会用最柔和的语言编码所有信号。',
        crewReplyPinyin: 'Duōme wēnnuǎn de yuànjǐng. Wǒ huì yòng zuì róuhé de yǔyán biānmǎ suǒyǒu xìnhào.',
        crewReplyEn: 'What a noble vision. I will encode every outgoing beacon with gentle diplomacy.',
        crewReplySr: 'Kakva plemenita vizija. Svaki naš signal kodiraću jezikom mira i diplomatije.',
        createdChapter: {
          id: 'ch_01_b_peace',
          dialogueId: 'dlg_01_science',
          branchLetter: 'B',
          chapterCode: 'CHAPTER I-B',
          titleZh: '和平使者',
          titlePinyin: 'Hépíng shǐzhě',
          titleEn: 'Envoys of Starlight Peace',
          titleSr: 'Glasnici Zvezdanog Mira',
          toneLabel: 'Diplomatic Path',
          summaryEn: 'Discovery IX sails as an embassy of peace. Your linguistic bridge becomes humanity’s greeting card to the cosmos.',
          summarySr: 'Discovery IX plovi kao ambasada mira. Tvoj jezički most postaje pozdrav čovečanstva svemiru.',
          epilogueZh: '和平的语言比任何飞船都走得更远。',
          epiloguePinyin: 'Hépíng de yǔyán bǐ rènhé fēichuán dōu zǒude gèng yuǎn.',
          epilogueEn: 'The language of peace travels farther than any starship.',
          epilogueSr: 'Jezik mira putuje dalje od bilo kog svemirskog broda.',
        },
      },
      {
        id: 'dlg_01_c',
        letter: 'C',
        emoji: '🧭',
        zh: '为了考验人类的勇气与自我修养。',
        pinyin: 'Wèile kǎoyàn rénlèi de yǒngqì yǔ zìwǒ xiūyǎng.',
        vuk: 'Vejle kaojan renlej de jungći ju dzivo śujang.',
        en: 'To test human courage and inner discipline.',
        sr: 'Da ispitamo ljudsku hrabrost i unutrašnju disciplinu.',
        crewReplyZh: '像古老的哲学家一样思考！星空确实是最严苛的老师。',
        crewReplyPinyin: 'Xiàng gǔlǎo de zhéxuéjiā yīyàng sīkǎo! Xīngkōng quèshí shì zuì yánkē de lǎoshī.',
        crewReplyEn: 'Spoken like an ancient philosopher! Deep space is indeed the purest teacher.',
        crewReplySr: 'Rečeno kao drevni filozof! Duboki svemir je zaista najčistiji učitelj.',
        createdChapter: {
          id: 'ch_01_c_stoic',
          dialogueId: 'dlg_01_science',
          branchLetter: 'C',
          chapterCode: 'CHAPTER I-C',
          titleZh: '星辰试炼',
          titlePinyin: 'Xīngchén shìliàn',
          titleEn: 'The Stoic Crucible',
          titleSr: 'Stoičko Iskušenje Zvezda',
          toneLabel: 'Philosophical Path',
          summaryEn: 'The crew embraces the voyage as an inner pilgrimage of mastery, silence, and unshakeable focus.',
          summarySr: 'Posada prihvata putovanje kao unutrašnje hodočašće discipline, tišine i nepokolebljivog fokusa.',
          epilogueZh: '征服群星之前，先学会驾驭自己的内心。',
          epiloguePinyin: 'Zhēngfú qúnxīng zhīqián, xiān xuéhuì jiàyù zìjǐ de nèixīn.',
          epilogueEn: 'Before crossing the stars, master your own inner stillness.',
          epilogueSr: 'Pre nego što pređeš zvezde, ovladaj sopstvenim mirom.',
        },
      },
      {
        id: 'dlg_01_d',
        letter: 'D',
        emoji: '🌱',
        zh: '为了给未来的地球找到新家园。',
        pinyin: 'Wèile gěi wèilái de Dìqiú zhǎodào xīn jiāyuán.',
        vuk: 'Vejle gej vejlai de Dićju džaodao śin đajuan.',
        en: 'To find a new home for Earth’s future.',
        sr: 'Da pronađemo novi dom za budućnost Zemlje.',
        crewReplyZh: '为了后代播种希望——这是最深沉的使命感。',
        crewReplyPinyin: 'Wèile hòudài bōzhǒng xīwàng — zhè shì zuì shēnchén de shǐmìnggǎn.',
        crewReplyEn: 'Planting hope for future generations—the deepest purpose of all.',
        crewReplySr: 'Sejati nadu za buduće generacije — najdublji smisao ove misije.',
        createdChapter: {
          id: 'ch_01_d_sanctuary',
          dialogueId: 'dlg_01_science',
          branchLetter: 'D',
          chapterCode: 'CHAPTER I-D',
          titleZh: '未来家园',
          titlePinyin: 'Wèilái jiāyuán',
          titleEn: 'Seeds of a Future Sanctuary',
          titleSr: 'Seme Budućeg Utočišta',
          toneLabel: 'Pioneer Path',
          summaryEn: 'Every habitable coordinate is charted as a promise to tomorrow’s children back on the blue crescent.',
          summarySr: 'Svaka nastanjiva koordinata ucrtava se kao obećanje budućim generacijama na plavoj Zemlji.',
          epilogueZh: '今日的足迹，将成为明日文明的新家园。',
          epiloguePinyin: 'Jīnrì de zújì, jiāng chéngwéi míngrì wénmíng de xīn jiāyuán.',
          epilogueEn: 'Today’s footprints become tomorrow’s sanctuary for civilization.',
          epilogueSr: 'Današnji koraci postaju sutrašnje utočište civilizacije.',
        },
      },
    ],
  },

  {
    id: 'dlg_02_tactical',
    order: 2,
    unlockAtLevel: 2,
    crewClassId: 'barbarian',
    settingEn: 'Shield Control & Training Bay · Post-Storm',
    settingSr: 'Soba za Štitove i Trening · Posle Oluje',
    titleEn: 'Protocol in the Face of Danger',
    titleSr: 'Protokol pred Opasnošću',
    titleZh: '与战术官对话：守护之道',
    crewLineEmoji: '🛡️',
    crewLineZh: '总指挥，如果深空出现未知飞船，我们的第一条防御原则是什么？',
    crewLinePinyin: 'Zǒngzhǐhuī, rúguǒ shēnkōng chūxiàn wèizhī fēichuán, wǒmen de dì yī tiáo fángyù yuánzé shì shénme?',
    crewLineVuk: 'Dzungdžihuej, ruguo šenkung čuśjen vejdži fejčuan, vomen de di i tjao fangju juandze ši šenme?',
    crewLineEn: 'Chief Commander, if an unknown vessel appears in deep space, what is our first principle of defense?',
    crewLineSr: 'Glavni Komandante, ako se u dubokom svemiru pojavi nepoznat brod, koje je naše prvo pravilo odbrane?',
    keyWords: [
      { emoji: '❓', zh: '未知', pinyin: 'wèizhī', vuk: 'vejdži', sr: 'nepoznat', en: 'unknown' },
      { emoji: '🛸', zh: '飞船', pinyin: 'fēichuán', vuk: 'fejčuan', sr: 'svemirski brod', en: 'vessel / spaceship' },
      { emoji: '🛡️', zh: '防御', pinyin: 'fángyù', vuk: 'fangju', sr: 'odbrana', en: 'defense' },
      { emoji: '📜', zh: '原则', pinyin: 'yuánzé', vuk: 'juandze', sr: 'princip / pravilo', en: 'principle' },
    ],
    choices: [
      {
        id: 'dlg_02_a',
        letter: 'A',
        emoji: '🛡️',
        zh: '先开护盾，保持冷静观察。',
        pinyin: 'Xiān kāi hùdùn, bǎochí lěngjìng guānchá.',
        vuk: 'Śjen kai hudun, baoči lengđing guanča.',
        en: 'Raise shields first and observe calmly.',
        sr: 'Prvo podigni štitove i mirno posmatraj.',
        crewReplyZh: '完美！既保护船员，又不显露敌意。我完全支持。',
        crewReplyPinyin: 'Wánměi! Jì bǎohù chuányuán, yòu bù xiǎnlù díyì. Wǒ wánquán zhīchí.',
        crewReplyEn: 'Textbook perfection—protect the crew without showing hostility.',
        crewReplySr: 'Savršeno! Štitimo posadu, a ne pokazujemo neprijateljstvo.',
        createdChapter: {
          id: 'ch_02_a_vigilance',
          dialogueId: 'dlg_02_tactical',
          branchLetter: 'A',
          chapterCode: 'CHAPTER II-A',
          titleZh: '静默之盾',
          titlePinyin: 'Jìngmò zhī dùn',
          titleEn: 'The Silent Aegis',
          titleSr: 'Tihi Štit Budnosti',
          toneLabel: 'Defensive Discipline',
          summaryEn: 'You establish the Silent Aegis doctrine: unwavering shields paired with zero provocation.',
          summarySr: 'Uspostavljaš doktrinu Tihog Štita: čvrsta odbrana bez ikakve provokacije.',
          epilogueZh: '真正的守护从不喧哗，却坚不可摧。',
          epiloguePinyin: 'Zhēnzhèng de shǒuhù cóng bù xuānhuá, què jiānbùkěcuī.',
          epilogueEn: 'True protection never boasts, yet remains unbreakable.',
          epilogueSr: 'Prava zaštita nikada ne viče, a ostaje nesalomiva.',
        },
      },
      {
        id: 'dlg_02_b',
        letter: 'B',
        emoji: '📡',
        zh: '立刻发送和平问候信号。',
        pinyin: 'Lìkè fāsòng hépíng wènhòu xìnhào.',
        vuk: 'Like fasung heping venhou śinhao.',
        en: 'Send a peaceful greeting signal immediately.',
        sr: 'Odmah pošalji miroljubiv pozdravni signal.',
        crewReplyZh: '大胆而高尚。我会让护盾待命，同时开放公开频道。',
        crewReplyPinyin: 'Dàdǎn ér gāoshàng. Wǒ huì ràng hùdùn dàimìng, tóngshí kāifàng gōngkāi píndào.',
        crewReplyEn: 'Bold and honorable. I will hold shields on standby while opening the hailing channel.',
        crewReplySr: 'Hrabro i časno. Držaću štitove u pripravnosti dok otvaramo kanal za pozdrav.',
        createdChapter: {
          id: 'ch_02_b_openhand',
          dialogueId: 'dlg_02_tactical',
          branchLetter: 'B',
          chapterCode: 'CHAPTER II-B',
          titleZh: '敞开之手',
          titlePinyin: 'Chǎngkāi zhī shǒu',
          titleEn: 'The Open Hand Protocol',
          titleSr: 'Protokol Otvorene Ruke',
          toneLabel: 'First Contact',
          summaryEn: 'Discovery IX adopts the Open Hand Protocol, greeting the unknown with courage before armor.',
          summarySr: 'Discovery IX usvaja Protokol Otvorene Ruke — pozdravljajući nepoznato hrabrošću pre oklopa.',
          epilogueZh: '伸出友谊之手，需要比举起武器更大的勇气。',
          epiloguePinyin: 'Shēnchū yǒuyì zhī shǒu, xūyào bǐ jǔqǐ wǔqì gèng dà de yǒngqì.',
          epilogueEn: 'Extending a hand of friendship demands greater courage than raising arms.',
          epilogueSr: 'Pružiti ruku prijateljstva zahteva veću hrabrost nego podići oružje.',
        },
      },
      {
        id: 'dlg_02_c',
        letter: 'C',
        emoji: '🌫️',
        zh: '节约能源，静默隐蔽观察。',
        pinyin: 'Jiéyuē néngyuán, jìngmò yǐnbì guānchá.',
        vuk: 'Đjejue nengjuan, đingmo inbi guanča.',
        en: 'Conserve power and observe in silent stealth.',
        sr: 'Štedi energiju i posmatraj u potpunoj tišini.',
        crewReplyZh: '隐匿行踪能赢得宝贵时间。这非常符合深空战术。',
        crewReplyPinyin: 'Yǐnnì xíngzōng néng yíngdé bǎoguì shíjiān. Zhè fēicháng fúhé shēnkōng zhànshù.',
        crewReplyEn: 'Running dark buys precious time. Sound deep-space tactics.',
        crewReplySr: 'Tiha senka kupuje dragoceno vreme. Vrhunska dubokosvemirska taktika.',
        createdChapter: {
          id: 'ch_02_c_shadow',
          dialogueId: 'dlg_02_tactical',
          branchLetter: 'C',
          chapterCode: 'CHAPTER II-C',
          titleZh: '暗影守望',
          titlePinyin: 'Ànyǐng shǒuwàng',
          titleEn: 'The Silent Watch',
          titleSr: 'Tiha Straža u Senci',
          toneLabel: 'Stealth Wisdom',
          summaryEn: 'You master the art of quiet observation—listening to the universe before announcing your presence.',
          summarySr: 'Ovladavaš veštinom tihog posmatranja — slušajući univerzum pre nego što se oglasiš.',
          epilogueZh: '先听清星海的低语，再决定自己的脚步。',
          epiloguePinyin: 'Xiān tīngqīng xīnghǎi de dīyǔ, zài juédìng zìjǐ de jiǎobù.',
          epilogueEn: 'Hear the whisper of the cosmos before taking your next step.',
          epilogueSr: 'Prvo čuj šapat svemira, pa tek onda učini korak.',
        },
      },
      {
        id: 'dlg_02_d',
        letter: 'D',
        emoji: '⚡',
        zh: '准备跃迁，优先保护全员安全。',
        pinyin: 'Zhǔnbèi yuèqiān, yōuxiān bǎohù quányuán ānquán.',
        vuk: 'Džunbej juećjen, jouśjen baohu ćuanjuan anćuan.',
        en: 'Ready warp drive to prioritize crew safety.',
        sr: 'Pripremi vorp skok radi bezbednosti cele posade.',
        crewReplyZh: '生命永远高于一切。我会时刻保持应急逃生航线畅通。',
        crewReplyPinyin: 'Shēngmìng yǒngyuǎn gāoyú yīqiè. Wǒ huì shíkè bǎochí yìngjí hángxiàn chàngtōng.',
        crewReplyEn: 'Crew life always comes first. I will keep an escape vector plotted at all times.',
        crewReplySr: 'Životi posade su uvek na prvom mestu. Držaću rutu za izvlačenje uvek otvorenom.',
        createdChapter: {
          id: 'ch_02_d_guardian',
          dialogueId: 'dlg_02_tactical',
          branchLetter: 'D',
          chapterCode: 'CHAPTER II-D',
          titleZh: '生命至上',
          titlePinyin: 'Shēngmìng zhìshàng',
          titleEn: 'Oath of the Guardian',
          titleSr: 'Zakletva Čuvara Posade',
          toneLabel: 'Crew First',
          summaryEn: 'Every crew member knows you will bring them home alive—forging unbreakable loyalty on the bridge.',
          summarySr: 'Svaki član posade zna da ćeš ih vratiti žive — stvarajući neraskidivu odanost na mostu.',
          epilogueZh: '只要船员同心，再远的星辰也无法隔断归途。',
          epiloguePinyin: 'Zhǐyào chuányuán tóngxīn, zài yuǎn de xīngchén yě wúfǎ géduàn guītú.',
          epilogueEn: 'When a crew stands united, no distance can sever their bond.',
          epilogueSr: 'Kada je posada jedinstvena, nijedna daljina ne može prekinuti njihovu vezu.',
        },
      },
    ],
  },

  {
    id: 'dlg_03_engineer',
    order: 3,
    unlockAtLevel: 4,
    crewClassId: 'archer',
    settingEn: 'Ion Core & Hydroponic Garden · Outpost IX',
    settingSr: 'Jonsko Jezgro i Hidroponski Vrt · Stanica IX',
    titleEn: 'Tuning the Heart of Discovery IX',
    titleSr: 'Štimovanje Srca Broda Discovery IX',
    titleZh: '与轮机长对话：飞船之心',
    crewLineEmoji: '🔧',
    crewLineZh: '总指挥，在中继站检修期间，你想把多余的能源优先升级哪项系统？',
    crewLinePinyin: 'Zǒngzhǐhuī, zài zhōngjìzhàn jiǎnxiū qījiān, nǐ xiǎng bǎ duōyú de néngyuán yōuxiān shēngjí nǎ xiàng xìtǒng?',
    crewLineVuk: 'Dzungdžihuej, dzai džungđidžan đjenśu ćidžen, ni śang ba duoju de nengjuan jouśjen šengđi na śang śitung?',
    crewLineEn: 'Chief Commander, during our station overhaul, which system should receive our spare reactor power?',
    crewLineSr: 'Glavni Komandante, tokom remonta na stanici, koji sistem želiš prvo da unaprediš viškom energije?',
    keyWords: [
      { emoji: '🔧', zh: '检修', pinyin: 'jiǎnxiū', vuk: 'đjenśu', sr: 'remont / servis', en: 'overhaul' },
      { emoji: '⬆️', zh: '升级', pinyin: 'shēngjí', vuk: 'šengđi', sr: 'unaprediti', en: 'upgrade' },
      { emoji: '⚙️', zh: '系统', pinyin: 'xìtǒng', vuk: 'śitung', sr: 'sistem', en: 'system' },
      { emoji: '🔋', zh: '能源', pinyin: 'néngyuán', vuk: 'nengjuan', sr: 'energija', en: 'power / energy' },
    ],
    choices: [
      {
        id: 'dlg_03_a',
        letter: 'A',
        emoji: '🚀',
        zh: '升级离子引擎，提高航速。',
        pinyin: 'Shēngjí lízǐ yǐnqíng, tígāo hángsù.',
        vuk: 'Šengđi lidzi inćing, tigao hangsu.',
        en: 'Upgrade ion engines for greater speed.',
        sr: 'Unapredi jonske motore za veću brzinu.',
        crewReplyZh: '特斯拉谐振线圈已调至共振点！探索九号将快如星光。',
        crewReplyPinyin: 'Tèsīlā xiézhèn xiànquān yǐ tiáozhì gòngzhèndiǎn! Tànsuǒ Jiǔhào jiāng kuài rú xīngguāng.',
        crewReplyEn: 'Resonant coils tuned to perfection! Discovery IX will fly like starlight.',
        crewReplySr: 'Rezonantni kalemovi su podešeni! Discovery IX će leteti brzinom zvezdane svetlosti.',
        createdChapter: {
          id: 'ch_03_a_velocity',
          dialogueId: 'dlg_03_engineer',
          branchLetter: 'A',
          chapterCode: 'CHAPTER III-A',
          titleZh: '星光疾行',
          titlePinyin: 'Xīngguāng jíxíng',
          titleEn: 'Wings of Ion Resonance',
          titleSr: 'Krila Jonske Rezonance',
          toneLabel: 'Propulsion Mastery',
          summaryEn: 'Your resonant drive sings through the void, shaving months off the journey to the distant spiral galaxy.',
          summarySr: 'Tvoj rezonantni pogon peva kroz prazninu, skraćujući putovanje ka dalekoj galaksiji za mesece.',
          epilogueZh: '和谐的动力，让梦想与星辰触手可及。',
          epiloguePinyin: 'Héxié de dònglì, ràng mèngxiǎng yǔ xīngchén chùshǒukějí.',
          epilogueEn: 'Harmonic propulsion brings distant dreams within reach.',
          epilogueSr: 'Harmonična snaga približava daleke snove na dohvat ruke.',
        },
      },
      {
        id: 'dlg_03_b',
        letter: 'B',
        emoji: '🌿',
        zh: '升级氧气与生态花园，照顾船员身心。',
        pinyin: 'Shēngjí yǎngqì yǔ shēngtàihuāyuán, zhàogù chuányuán shēnxīn.',
        vuk: 'Šengđi jangći ju šengtaihuajuan, džaogu čuanjuan šenśin.',
        en: 'Upgrade oxygen & garden sanctuary for crew wellbeing.',
        sr: 'Unapredi kiseonik i brodski vrt za zdravlje posade.',
        crewReplyZh: '最有人情味的决定！迷迭香的清香会陪我们穿越光年。',
        crewReplyPinyin: 'Zuì yǒu rénqíngwèi de juédìng! Mídiéxiāng de qīngxiāng huì péi wǒmen chuānyuè guāngnián.',
        crewReplyEn: 'The most humane choice! Fresh rosemary and crisp air will carry us across light-years.',
        crewReplySr: 'Najljudskija odluka! Miris ruzmarina i čist vazduh pratiće nas kroz svetlosne godine.',
        createdChapter: {
          id: 'ch_03_b_garden',
          dialogueId: 'dlg_03_engineer',
          branchLetter: 'B',
          chapterCode: 'CHAPTER III-B',
          titleZh: '星海绿洲',
          titlePinyin: 'Xīnghǎi lǜzhōu',
          titleEn: 'Oasis Among the Stars',
          titleSr: 'Zelena Oaza Među Zvezdama',
          toneLabel: 'Sanctuary Craft',
          summaryEn: 'Discovery IX becomes a living sanctuary—hydroponic greenery and pure oxygen steady every watch shift.',
          summarySr: 'Discovery IX postaje živo utočište — zelenilo i čist kiseonik smiruju svaku smenu na brodu.',
          epilogueZh: '只要心中有绿洲，宇宙便不再冰冷。',
          epiloguePinyin: 'Zhǐyào xīnzhōng yǒu lǜzhōu, yǔzhòu biàn bù zài bīnglěng.',
          epilogueEn: 'Where an oasis blooms within, the cosmos is never cold.',
          epilogueSr: 'Gde god cveta oaza iznutra, svemir nikada nije hladan.',
        },
      },
      {
        id: 'dlg_03_c',
        letter: 'C',
        emoji: '📡',
        zh: '升级深空雷达，听见更远的宇宙信号。',
        pinyin: 'Shēngjí shēnkōng léidá, tīngjiàn gèng yuǎn de yǔzhòu xìnhào.',
        vuk: 'Šengđi šenkung lejda, tingđjen geng juan de judžou śinhao.',
        en: 'Upgrade deep-space sensors to hear farther signals.',
        sr: 'Unapredi dubokosvemirski radar za daleke signale.',
        crewReplyZh: '量子天线阵列启动！现在连十光年外的脉冲都清晰可闻。',
        crewReplyPinyin: 'Liàngzǐ tiānxiàn zhènliè qǐdòng! Xiànzài lián shí guāngnián wài de màichōng dōu qīngxī kěwén.',
        crewReplyEn: 'Quantum array online! Even pulses ten light-years out sound crystal clear.',
        crewReplySr: 'Kvantna antena je aktivna! Čak i impulsi na deset svetlosnih godina zvuče jasno.',
        createdChapter: {
          id: 'ch_03_c_listener',
          dialogueId: 'dlg_03_engineer',
          branchLetter: 'C',
          chapterCode: 'CHAPTER III-C',
          titleZh: '聆听群星',
          titlePinyin: 'Língtīng qúnxīng',
          titleEn: 'Listeners of the Infinite',
          titleSr: 'Osluškivači Beskraja',
          toneLabel: 'Deep Telemetry',
          summaryEn: 'Your upgraded sensors catch harmonic echoes no human vessel has ever heard before.',
          summarySr: 'Unapređeni senzori hvataju harmonične odjeke koje nijedan ljudski brod ranije nije čuo.',
          epilogueZh: '学会聆听，才能读懂星辰写给我们的诗。',
          epiloguePinyin: 'Xuéhuì língtīng, cáinéng dúdǒng xīngchén xiěgěi wǒmen de shī.',
          epilogueEn: 'Learn to listen, and you will read the poetry written by the stars.',
          epilogueSr: 'Nauči da slušaš i pročitaćeš poeziju koju pišu zvezde.',
        },
      },
      {
        id: 'dlg_03_d',
        letter: 'D',
        emoji: '🧠',
        zh: '升级 PAL 核心，让它与船员更好地协作。',
        pinyin: 'Shēngjí PAL héxīn, ràng tā yǔ chuányuán gèng hǎo de xiézuò.',
        vuk: 'Šengđi PAL heśin, rang ta ju čuanjuan geng hao de śedzuo.',
        en: 'Upgrade PAL’s logic core for deeper crew harmony.',
        sr: 'Unapredi PAL jezgro za bolju saradnju sa posadom.',
        crewReplyZh: 'PAL 的光学镜头微微亮起——它第一次对我们表达了感谢。',
        crewReplyPinyin: 'PAL de guāngxué jìngtóu wēiwēi liàngqǐ — tā dì yī cì duì wǒmen biǎodá le gǎnxiè.',
        crewReplyEn: 'PAL’s red lens glows warmly—for the first time, it expresses gratitude.',
        crewReplySr: 'PAL-ovo optičko oko blago zasija — prvi put izražava iskrenu zahvalnost posadi.',
        createdChapter: {
          id: 'ch_03_d_symbiosis',
          dialogueId: 'dlg_03_engineer',
          branchLetter: 'D',
          chapterCode: 'CHAPTER III-D',
          titleZh: '人机共生',
          titlePinyin: 'Rénjī gòngshēng',
          titleEn: 'Symphony of Mind and Machine',
          titleSr: 'Simfonija Uma i Mašine',
          toneLabel: 'PAL Harmony',
          summaryEn: 'Human wisdom and PAL-9000’s calm logic merge into a single seamless partnership on the bridge.',
          summarySr: 'Ljudska mudrost i mirna logika sistema PAL-9000 spajaju se u savršeno partnerstvo na mostu.',
          epilogueZh: '当智慧与善意同行，机器亦能守护人性。',
          epiloguePinyin: 'Dāng zhìhuì yǔ shànyì tóngxíng, jīqì yì néng shǒuhù rénxìng.',
          epilogueEn: 'When wisdom walks with goodwill, even machines safeguard humanity.',
          epilogueSr: 'Kada mudrost hoda uz dobrotu, i mašina čuva ljudskost.',
        },
      },
    ],
  },

  {
    id: 'dlg_04_council',
    order: 4,
    unlockAtLevel: 6,
    crewClassId: 'paladin',
    settingEn: 'Discovery IX White Bridge · Before the Star Gate',
    settingSr: 'Beli Most Discovery IX · Pred Zvezdanom Kapijom',
    titleEn: 'The Legacy of Discovery IX',
    titleSr: 'Nasleđe Broda Discovery IX',
    titleZh: '舰桥全员会议：星门之前',
    crewLineEmoji: '🌟',
    crewLineZh: '总指挥，全员已集结在星门前。穿越之后，你希望新篇章如何铭记我们的旅程？',
    crewLinePinyin: 'Zǒngzhǐhuī, quányuán yǐ jíjié zài xīngmén qián. Chuānyuè zhīhòu, nǐ xīwàng xīn piānzhāng rúhé míngjì wǒmen de lǚchéng?',
    crewLineVuk: 'Dzungdžihuej, ćuanjuan i điđe dzai śingmen ćjen. Čuanjue džihou, ni śivang śin pjendžang ruhe mingđi vomen de ljučen?',
    crewLineEn: 'Chief Commander, the full crew stands before the Star Gate. How shall the next era remember our voyage?',
    crewLineSr: 'Glavni Komandante, cela posada je pred Zvezdanom kapijom. Kako želiš da novo poglavlje pamti naše putovanje?',
    keyWords: [
      { emoji: '👥', zh: '全员', pinyin: 'quányuán', vuk: 'ćuanjuan', sr: 'cela posada', en: 'entire crew' },
      { emoji: '✨', zh: '星门', pinyin: 'xīngmén', vuk: 'śingmen', sr: 'zvezdana kapija', en: 'star gate' },
      { emoji: '📖', zh: '新篇章', pinyin: 'xīn piānzhāng', vuk: 'śin pjendžang', sr: 'novo poglavlje', en: 'new chapter' },
      { emoji: '🧭', zh: '旅程', pinyin: 'lǚchéng', vuk: 'ljučen', sr: 'putovanje', en: 'voyage / journey' },
    ],
    choices: [
      {
        id: 'dlg_04_a',
        letter: 'A',
        emoji: '🌌',
        zh: '继续向未知星系探索，永不止步。',
        pinyin: 'Jìxù xiàng wèizhī xīngxì tànsuǒ, yǒng bù zhǐbù.',
        vuk: 'Điśu śang vejdži śingśi tansuo, jung bu džibu.',
        en: 'Keep exploring uncharted galaxies without end.',
        sr: 'Nastavi istraživanje nepoznatih galaksija bez prestanka.',
        crewReplyZh: '全员齐声应答：遵命，总指挥！探索九号永不停航！',
        crewReplyPinyin: 'Quányuán qíshēng yìngdá: zūnmìng, zǒngzhǐhuī! Tànsuǒ Jiǔhào yǒng bù tíngháng!',
        crewReplyEn: 'The entire bridge answers in unison: Aye, Commander—Discovery IX sails ever onward!',
        crewReplySr: 'Ceo most odgovara uglas: Razumemo, Komandante — Discovery IX plovi zauvek dalje!',
        createdChapter: {
          id: 'ch_04_a_odyssey',
          dialogueId: 'dlg_04_council',
          branchLetter: 'A',
          chapterCode: 'CHAPTER IV-A',
          titleZh: '无尽漫游',
          titlePinyin: 'Wújìn mànyóu',
          titleEn: 'The Endless Odyssey',
          titleSr: 'Beskrajna Odiseja',
          toneLabel: 'Eternal Explorer',
          summaryEn: 'Discovery IX crosses into an infinite ocean of galaxies, opening Book II of humanity’s cosmic voyage.',
          summarySr: 'Discovery IX prelazi u beskrajni okean galaksija, otvarajući drugu knjigu ljudskog svemirskog putovanja.',
          epilogueZh: '终点不过是另一片璀璨星海的起点。',
          epiloguePinyin: 'Zhōngdiǎn bùguò shì lìng yī piàn cuǐcàn xīnghǎi de qǐdiǎn.',
          epilogueEn: 'Every destination is merely the threshold of a brighter sea of stars.',
          epilogueSr: 'Svaki cilj je samo prag još sjajnijeg mora zvezda.',
        },
      },
      {
        id: 'dlg_04_b',
        letter: 'B',
        emoji: '📚',
        zh: '建立星际图书馆，分享全人类的智慧。',
        pinyin: 'Jiànlì xīngjì túshūguǎn, fēnxiǎng quán rénlèi de zhìhuì.',
        vuk: 'Đjenli śingđi tušuguan, fenśang ćuan renlej de džihuej.',
        en: 'Found an interstellar library sharing human wisdom.',
        sr: 'Osnuj međuzvezdanu biblioteku ljudske mudrosti.',
        crewReplyZh: '一座悬浮在群星间的智慧圣殿——我们会把每种语言都保存其中。',
        crewReplyPinyin: 'Yī zuò xuánfú zài qúnxīng jiān de zhìhuì shèngdiàn — wǒmen huì bǎ měi zhǒng yǔyán dōu bǎocún qízhōng.',
        crewReplyEn: 'A sanctuary of wisdom suspended among the stars—preserving every tongue and proverb.',
        crewReplySr: 'Hram mudrosti među zvezdama — u kojem će svaki jezik i poslovica živeti zauvek.',
        createdChapter: {
          id: 'ch_04_b_library',
          dialogueId: 'dlg_04_council',
          branchLetter: 'B',
          chapterCode: 'CHAPTER IV-B',
          titleZh: '星际书院',
          titlePinyin: 'Xīngjì shūyuàn',
          titleEn: 'The Sanctuary of Stars',
          titleSr: 'Zvezdana Biblioteka Mudrosti',
          toneLabel: 'Scholar’s Legacy',
          summaryEn: 'Beyond the gate, you establish a quiet beacon broadcasting philosophy, music, and languages to all travelers.',
          summarySr: 'Iza kapije podižeš tihi svetionik koji svim putnicima emituje filozofiju, muziku i jezike čovečanstva.',
          epilogueZh: '文字与智慧，是人类献给宇宙最永恒的礼物。',
          epiloguePinyin: 'Wénzì yǔ zhìhuì, shì rénlèi xiàngěi yǔzhòu zuì yǒnghéng de lǐwù.',
          epilogueEn: 'Language and wisdom are humanity’s most enduring gift to the cosmos.',
          epilogueSr: 'Jezik i mudrost su najtrajniji dar čovečanstva svemiru.',
        },
      },
      {
        id: 'dlg_04_c',
        letter: 'C',
        emoji: '🌍',
        zh: '带着星门的答案返回地球，唤醒新文明。',
        pinyin: 'Dàizhe xīngmén de dáàn fǎnhuí Dìqiú, huànxǐng xīn wénmíng.',
        vuk: 'Daidže śingmen de daan fanhuej Dićju, huanśing śin venming.',
        en: 'Bring the Star Gate’s wisdom home to awaken Earth.',
        sr: 'Donesi mudrost Zvezdane kapije nazad na Zemlju.',
        crewReplyZh: '跨越光年后再回到蔚蓝家园——全人类将迎来全新的黎明。',
        crewReplyPinyin: 'Kuàyuè guāngnián hòu zài huídào wèilán jiāyuán — quán rénlèi jiāng yínglái quánxīn de límíng.',
        crewReplyEn: 'Returning across light-years to our pale blue home—a new dawn for Earth.',
        crewReplySr: 'Povratak preko svetlosnih godina ka plavoj Zemlji — nova zora za celo čovečanstvo.',
        createdChapter: {
          id: 'ch_04_c_homecoming',
          dialogueId: 'dlg_04_council',
          branchLetter: 'C',
          chapterCode: 'CHAPTER IV-C',
          titleZh: '蔚蓝归途',
          titlePinyin: 'Wèilán guītú',
          titleEn: 'Dawn of the Blue Return',
          titleSr: 'Zora Povratka na Zemlju',
          toneLabel: 'Renaissance Path',
          summaryEn: 'Discovery IX returns with proof that the universe is alive with harmony, uniting Earth in a quiet renaissance.',
          summarySr: 'Discovery IX se vraća sa dokazom da svemir diše u harmoniji, ujedinjujući Zemlju u mirnoj renesansi.',
          epilogueZh: '走遍宇宙之后，我们终于学会珍惜自己的星球。',
          epiloguePinyin: 'Zǒubiàn yǔzhòu zhīhòu, wǒmen zhōngyú xuéhuì zhēnxī zìjǐ de xīngqiú.',
          epilogueEn: 'After crossing the cosmos, we finally learn to treasure our own world.',
          epilogueSr: 'Nakon što pređemo svemir, konačno učimo da čuvamo sopstvenu planetu.',
        },
      },
      {
        id: 'dlg_04_d',
        letter: 'D',
        emoji: '🤝',
        zh: '在星门彼岸设立和平灯塔，迎接所有后来者。',
        pinyin: 'Zài xīngmén bǐàn shèlì hépíng dēngtǎ, yíngjiē suǒyǒu hòuláizhě.',
        vuk: 'Dzai śingmen bian šeli heping dengta, ingđje suojou houlaidže.',
        en: 'Build a beacon of peace beyond the gate for all who follow.',
        sr: 'Podigni svetionik mira iza kapije za sve koji dolaze posle nas.',
        crewReplyZh: '让后来者在陌生星海中不再孤单——这是最伟大的领导力。',
        crewReplyPinyin: 'Ràng hòuláizhě zài mòshēng xīnghǎi zhōng bù zài gūdān — zhè shì zuì wěidà de lǐngdǎolì.',
        crewReplyEn: 'So no future traveler ever feels alone in strange stars—true leadership.',
        crewReplySr: 'Da nijedan budući putnik ne bude sam među dalekim zvezdama — pravo liderstvo.',
        createdChapter: {
          id: 'ch_04_d_beacon',
          dialogueId: 'dlg_04_council',
          branchLetter: 'D',
          chapterCode: 'CHAPTER IV-D',
          titleZh: '彼岸灯塔',
          titlePinyin: 'Bǐàn dēngtǎ',
          titleEn: 'The Beacon Beyond',
          titleSr: 'Svetionik na Drugoj Obali',
          toneLabel: 'Lighthouse Legacy',
          summaryEn: 'You anchor a permanent beacon on the far side of the Star Gate—guiding every future ship safely through.',
          summarySr: 'Sidriš večni svetionik sa druge strane Zvezdane kapije — vodeći svaki budući brod sigurno kroz beskraj.',
          epilogueZh: '一盏不灭的灯，足以照亮整条银河。',
          epiloguePinyin: 'Yī zhǎn bùmiè de dēng, zúyǐ zhàoliàng zhěngtiáo Yínhé.',
          epilogueEn: 'One unextinguished lamp is enough to guide an entire galaxy.',
          epilogueSr: 'Jedna neugasiva svetiljka dovoljna je da osvetli čitavu galaksiju.',
        },
      },
    ],
  },
];

export const CREATED_CHAPTER_BY_ID: Record<string, CreatedStoryChapter> = Object.fromEntries(
  CREW_DIALOGUES.flatMap((dlg) => dlg.choices.map((ch) => [ch.createdChapter.id, ch.createdChapter]))
);

// ============================================================================
// 4. WORD-BY-WORD GLOSSARY EXTRACTOR FOR POST-ANSWER FULL TRANSLATIONS
// ============================================================================
const ODYSSEY_GLOSSARY: WordGloss[] = [
  { emoji: '🏛️', zh: '总部', pinyin: 'zǒngbù', vuk: 'dzungbu', sr: 'komanda / štab', en: 'headquarters' },
  { emoji: '🛫', zh: '起飞', pinyin: 'qǐfēi', vuk: 'ćifej', sr: 'poletanje', en: 'departure / takeoff' },
  { emoji: '📶', zh: '信号', pinyin: 'xìnhào', vuk: 'śinhao', sr: 'signal', en: 'signal' },
  { emoji: '⚡', zh: '立刻', pinyin: 'lìkè', vuk: 'like', sr: 'odmah', en: 'immediately' },
  { emoji: '⚡', zh: '立即', pinyin: 'lìjí', vuk: 'liđi', sr: 'odmah', en: 'immediately' },
  { emoji: '💬', zh: '回复', pinyin: 'huífù', vuk: 'huejfu', sr: 'odgovoriti', en: 'reply / answer' },
  { emoji: '🚪', zh: '舱门', pinyin: 'cāngmén', vuk: 'cangmen', sr: 'vrata komore', en: 'airlock / hatch' },
  { emoji: '🔒', zh: '密封', pinyin: 'mìfēng', vuk: 'mifeng', sr: 'zapečaćeno', en: 'sealed' },
  { emoji: '🚀', zh: '加速', pinyin: 'jiāsù', vuk: 'đasu', sr: 'ubrzati', en: 'accelerate' },
  { emoji: '🌍', zh: '轨道', pinyin: 'guǐdào', vuk: 'guejdao', sr: 'orbita', en: 'orbit' },
  { emoji: '🧭', zh: '航行', pinyin: 'hángxíng', vuk: 'hangśing', sr: 'let / plovidba', en: 'navigation / flight' },
  { emoji: '🧭', zh: '方向', pinyin: 'fāngxiàng', vuk: 'fangśang', sr: 'pravac', en: 'direction' },
  { emoji: '☀️', zh: '太阳', pinyin: 'tàiyáng', vuk: 'tajjang', sr: 'sunce', en: 'sun / solar' },
  { emoji: '☢️', zh: '辐射', pinyin: 'fúshè', vuk: 'fuše', sr: 'radijacija', en: 'radiation' },
  { emoji: '🛸', zh: '飞船', pinyin: 'fēichuán', vuk: 'fejčuan', sr: 'svemirski brod', en: 'spaceship' },
  { emoji: '🛡️', zh: '防御', pinyin: 'fángyù', vuk: 'fangju', sr: 'odbrana', en: 'defense' },
  { emoji: '🛡️', zh: '护盾', pinyin: 'hùdùn', vuk: 'hudun', sr: 'štit', en: 'shield' },
  { emoji: '⚡', zh: '电力', pinyin: 'diànlì', vuk: 'djenli', sr: 'struja / energija', en: 'electric power' },
  { emoji: '📉', zh: '减少', pinyin: 'jiǎnshǎo', vuk: 'đjenšao', sr: 'smanjiti', en: 'reduce' },
  { emoji: '🌪️', zh: '风暴', pinyin: 'fēngbào', vuk: 'fengbao', sr: 'oluja', en: 'storm' },
  { emoji: '🛤️', zh: '航线', pinyin: 'hángxiàn', vuk: 'hangśjen', sr: 'putanja / ruta', en: 'flight route' },
  { emoji: '✨', zh: '星云', pinyin: 'xīngyún', vuk: 'śingjun', sr: 'maglina', en: 'nebula' },
  { emoji: '🌫️', zh: '尘埃', pinyin: 'chénāi', vuk: 'čenai', sr: 'prašina', en: 'cosmic dust' },
  { emoji: '👁️', zh: '视线', pinyin: 'shìxiàn', vuk: 'šiśjen', sr: 'vidik / vidljivost', en: 'visibility / sight' },
  { emoji: '🗺️', zh: '路线', pinyin: 'lùxiàn', vuk: 'luśjen', sr: 'ruta / put', en: 'route' },
  { emoji: '🛣️', zh: '走廊', pinyin: 'zǒuláng', vuk: 'dzoulang', sr: 'koridor', en: 'corridor' },
  { emoji: '🔒', zh: '锁定', pinyin: 'suǒdìng', vuk: 'suoding', sr: 'zaključati', en: 'lock on' },
  { emoji: '📻', zh: '信标', pinyin: 'xìnbiāo', vuk: 'śinbjao', sr: 'signalni far', en: 'beacon' },
  { emoji: '🆘', zh: '求救', pinyin: 'qiújiù', vuk: 'ćjuđu', sr: 'poziv u pomoć', en: 'distress / SOS' },
  { emoji: '⚖️', zh: '决定', pinyin: 'juédìng', vuk: 'đueding', sr: 'odluka', en: 'decision' },
  { emoji: '🛰️', zh: '中继站', pinyin: 'zhōngjìzhàn', vuk: 'džungđidžan', sr: 'relejna stanica', en: 'relay station' },
  { emoji: '⚓', zh: '泊位', pinyin: 'bówèi', vuk: 'bovej', sr: 'dok / pristanište', en: 'docking bay' },
  { emoji: '🔗', zh: '对接', pinyin: 'duìjiē', vuk: 'duejđje', sr: 'spajanje', en: 'docking' },
  { emoji: '🛡️', zh: '外壳', pinyin: 'wàiké', vuk: 'vaike', sr: 'spoljni oklop', en: 'outer hull' },
  { emoji: '🌌', zh: '宇宙', pinyin: 'yǔzhòu', vuk: 'judžou', sr: 'svemir / kosmos', en: 'universe' },
  { emoji: '🔧', zh: '维护', pinyin: 'wéihù', vuk: 'vejhu', sr: 'održavanje', en: 'maintenance' },
  { emoji: '🪟', zh: '驾驶舱', pinyin: 'jiàshǐcāng', vuk: 'đašicang', sr: 'kokpit', en: 'cockpit' },
  { emoji: '💨', zh: '空气', pinyin: 'kōngqì', vuk: 'kungći', sr: 'vazduh', en: 'air' },
  { emoji: '🔄', zh: '更新', pinyin: 'gēngxīn', vuk: 'gengśin', sr: 'osvežiti', en: 'refresh / renew' },
  { emoji: '🌌', zh: '深空', pinyin: 'shēnkōng', vuk: 'šenkung', sr: 'duboki svemir', en: 'deep space' },
  { emoji: '📡', zh: '脉冲', pinyin: 'màichōng', vuk: 'maičung', sr: 'puls / impuls', en: 'pulse' },
  { emoji: '🛰️', zh: '探测器', pinyin: 'tàncèqì', vuk: 'tanceći', sr: 'sonda', en: 'probe' },
  { emoji: '〰️', zh: '波形', pinyin: 'bōxíng', vuk: 'bośing', sr: 'talasni oblik', en: 'waveform' },
  { emoji: '🔓', zh: '破译', pinyin: 'pòyì', vuk: 'poji', sr: 'dešifrovati', en: 'decode' },
  { emoji: '❓', zh: '未知', pinyin: 'wèizhī', vuk: 'vejdži', sr: 'nepoznat', en: 'unknown' },
  { emoji: '🧭', zh: '态度', pinyin: 'tàidù', vuk: 'taidu', sr: 'stav', en: 'attitude' },
  { emoji: '🎵', zh: '和声', pinyin: 'héshēng', vuk: 'hešeng', sr: 'harmonija', en: 'harmony' },
  { emoji: '🗺️', zh: '星图', pinyin: 'xīngtú', vuk: 'śingtu', sr: 'zvezdana mapa', en: 'star chart' },
  { emoji: '📍', zh: '坐标', pinyin: 'zuòbiāo', vuk: 'dzuobjiao', sr: 'koordinate', en: 'coordinates' },
  { emoji: '🤫', zh: '秘密', pinyin: 'mìmì', vuk: 'mimi', sr: 'tajna', en: 'secret' },
  { emoji: '🧩', zh: '逻辑', pinyin: 'luójí', vuk: 'luođi', sr: 'logika', en: 'logic' },
  { emoji: '⚔️', zh: '冲突', pinyin: 'chōngtū', vuk: 'čungtu', sr: 'konflikt', en: 'conflict' },
  { emoji: '🌀', zh: '空间', pinyin: 'kōngjiān', vuk: 'kungđjen', sr: 'prostor', en: 'space' },
  { emoji: '🌀', zh: '弯曲', pinyin: 'wānqū', vuk: 'vanću', sr: 'savijati se', en: 'warp / curve' },
  { emoji: '🧲', zh: '引力', pinyin: 'yǐnlì', vuk: 'inli', sr: 'gravitacija', en: 'gravity' },
  { emoji: '🌌', zh: '星海', pinyin: 'xīnghǎi', vuk: 'śinghai', sr: 'more zvezda', en: 'sea of stars' },
  { emoji: '📡', zh: '频率', pinyin: 'pínlǜ', vuk: 'pinlju', sr: 'frekvencija', en: 'frequency' },
  { emoji: '✨', zh: '星门', pinyin: 'xīngmén', vuk: 'śingmen', sr: 'zvezdana kapija', en: 'star gate' },
  { emoji: '📩', zh: '讯息', pinyin: 'xùnxī', vuk: 'śunśi', sr: 'poruka', en: 'message' },
  { emoji: '✨', zh: '光年', pinyin: 'guāngnián', vuk: 'guangnjen', sr: 'svetlosna godina', en: 'light-year' },
  { emoji: '📖', zh: '日志', pinyin: 'rìzhì', vuk: 'ridži', sr: 'dnevnik', en: 'logbook' },
  { emoji: '⭐', zh: '指挥官', pinyin: 'zhǐhuīguān', vuk: 'džihuejguan', sr: 'komandant', en: 'commander' },
];

export function extractSituationWords(zhSentence: string): WordGloss[] {
  const seen = new Set<string>();
  const matches: WordGloss[] = [];
  for (const item of ODYSSEY_GLOSSARY) {
    if (zhSentence.includes(item.zh) && !seen.has(item.zh)) {
      seen.add(item.zh);
      matches.push(item);
    }
  }
  return matches.slice(0, 6);
}
