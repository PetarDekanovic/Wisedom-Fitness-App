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
// 1. FULL ARES-9 MARS STATION CREW BIOGRAPHIES
// ============================================================================
export const CREW_DOSSIERS: Record<HeroClassId, CrewBiography> = {
  paladin: {
    classId: 'paladin',
    names: {
      male: 'Cmdr. Marko Vance',
      female: 'Capt. Elena Vance',
    },
    callsignZh: '火星基地总指挥 · 1号休眠舱',
    callsignPinyin: 'Huǒxīng Jīdì Zǒngzhǐhuī · 1 Hào Xiūmiáncāng',
    rankEn: 'Chief Commander · Pod 01 (First Awake)',
    rankSr: 'Glavni Komandant · Kapsula 01 (Prvi Budan)',
    originEn: 'Split, Croatia & Geneva Mars Analog Base',
    originSr: 'Split i Ženevska Analogna Baza za Mars',
    bioEn:
      'Assigned to Hibernation Pod 01 to awaken first on Mars and bring Ares-9 Station online. After stepping out of cryo sleep and seeing the red desert outside the window, they must decode the station’s Chinese dashboards and gadgets to keep the sleeping crew alive.',
    bioSr:
      'Raspoređen u kapsulu 01 da se prvi probudi na Marsu i pokrene stanicu Ares-9. Nakon buđenja iz hibernacije i pogleda na crvenu pustinju kroz prozor, mora savladati kineske ekrane i uređaje da bi sačuvao usnulu posadu.',
    hobbiesEn: [
      'Sketching Martian canyon silhouettes from the observation window',
      'Brewing roasted oolong tea under 0.38g Mars gravity',
      'Low-gravity calisthenics & morning breathwork',
      'Playing blindfold chess against PAL-9000',
    ],
    hobbiesSr: [
      'Crtanje silueta marsovskih kanjona sa osmatračkog prozora',
      'Priprema oolong čaja pri gravitaciji Marsa od 0,38g',
      'Jutarnja kalistenika i vežbe disanja',
      'Igranje šaha naslepo protiv sistema PAL-9000',
    ],
    philosophyTitleEn: 'Stoic Presence on Another World (静定之道)',
    philosophyEn:
      'When you wake 225 million kilometers from Earth and every button is in another language, panic solves nothing. Learn one word, light one lamp, take one calm step.',
    philosophySr:
      'Kada se probudiš 225 miliona kilometara od Zemlje i svako dugme je na stranom jeziku, panika ne pomaže. Nauči jednu reč, upali svetlo, napravi jedan miran korak.',
    mottoZh: '千里之行，始于足下',
    mottoPinyin: 'Qiānlǐ zhī xíng, shǐ yú zúxià',
    mottoVuk: 'Ćjenli dži śing, ši ju dzuśa',
    mottoEn: 'A journey of a thousand miles begins with a single step.',
    mottoSr: 'Put od hiljadu milja počinje jednim korakom.',
  },
  wizard: {
    classId: 'wizard',
    names: {
      male: 'Dr. Lin Chen (林晨)',
      female: 'Dr. Mei Lin (林梅)',
    },
    callsignZh: '首席科学官 · 2号休眠舱',
    callsignPinyin: 'Shǒuxí Kēxuéguān · 2 Hào Xiūmiáncāng',
    rankEn: 'Mars Astrobiologist & Linguist · Pod 02',
    rankSr: 'Astrobiolog i Lingvista · Kapsula 02',
    originEn: 'Nanjing Planetary Institute & Atacama Mars Lab',
    originSr: 'Planetarni Institut u Nankingu i Pustinja Atakama',
    bioEn:
      'Botanist and planetary scientist who designed Ares-9’s Chinese voice interface and Martian soil greenhouse. Currently resting in Pod 02, they left friendly beginner audio notes inside PAL-9000 to help the Commander learn Chinese step by step.',
    bioSr:
      'Botaničar i planetarni naučnik koji je projektovao kineski interfejs stanice Ares-9 i marsovski staklenik. Dok spava u kapsuli 02, ostavio je audio beleške u sistemu PAL-9000 kako bi pomogao Komandantu da nauči kineski.',
    hobbiesEn: [
      'Growing heirloom cherry tomatoes and rosemary in Martian regolith',
      'Playing Go (Weiqi) by the blue sunset window',
      'Recording Martian wind acoustics with contact microphones',
      'Ink brush calligraphy on recycled station paper',
    ],
    hobbiesSr: [
      'Uzgoj čeri paradajza i ruzmarina u marsovskom stakleniku',
      'Igranje igre Go pored prozora u vreme plavog zalaska',
      'Snimanje zvuka marsovskog vetra specijalnim mikrofonima',
      'Kaligrafija četkicom na recikliranom brodskom papiru',
    ],
    philosophyTitleEn: 'Living Curiosity (格物致知)',
    philosophyEn:
      'Every new Chinese character is a key that turns an alien machine into a friendly home. Understanding language and understanding a planet follow the exact same patience.',
    philosophySr:
      'Svaki novi kineski znak je ključ koji tuđu mašinu pretvara u prijateljski dom. Razumevanje jezika i razumevanje nove planete traže isto strpljenje.',
    mottoZh: '格物致知',
    mottoPinyin: 'Géwù zhìzhī',
    mottoVuk: 'Gevu džidži',
    mottoEn: 'Study things closely to attain true wisdom.',
    mottoSr: 'Istražuj svet pažljivo da bi stekao istinsko znanje.',
  },
  barbarian: {
    classId: 'barbarian',
    names: {
      male: 'Lt. Cmdr. Stefan Kovač',
      female: 'Lt. Cmdr. Lara Kovač',
    },
    callsignZh: '安全与出舱官 · 3号休眠舱',
    callsignPinyin: 'Ānquán yǔ Chūcāngguān · 3 Hào Xiūmiáncāng',
    rankEn: 'Habitat Safety & Surface EVA Lead · Pod 03',
    rankSr: 'Vođa Bezbednosti Baze i Izlazaka na Mars · Kapsula 03',
    originEn: 'Belgrade Mountaineering Rescue & Arctic Outpost',
    originSr: 'Beogradska Gorska Služba i Arktička Stanica',
    bioEn:
      'Veteran polar expedition safety leader sleeping in Pod 03. Trained to survive blizzards, seal pressure hatches in seconds, and navigate zero-visibility Martian dust storms by compass and calm breathing.',
    bioSr:
      'Veteran polarnih ekspedicija koji spava u kapsuli 03. Obučen da preživi oluje, zatvori vazdušne komore za nekoliko sekundi i vodi rover kroz marsovske peščane oluje mirnim disanjem.',
    hobbiesEn: [
      'Restoring vintage mechanical expedition watches',
      'Breath-hold endurance training for EVA spacesuit calm',
      'Mapping safe rover trails across Jezero crater ridges',
      'Reading Marcus Aurelius and classical mountain journals',
    ],
    hobbiesSr: [
      'Popravka starih mehaničkih ekspedicionih satova',
      'Vežbe disanja za potpunu smirenost u skafanderu',
      'Mapiranje bezbednih staza za rover po grebenima kratera',
      'Čitanje Marka Aurelija i klasičnih planinarskih dnevnika',
    ],
    philosophyTitleEn: 'Calm Readiness (居安思危)',
    philosophyEn:
      'Mars is neither our enemy nor our friend—it simply rewards preparation, seals, and steady hands. Respect the red dust, and the red planet will let you live.',
    philosophySr:
      'Mars nam nije ni neprijatelj ni prijatelj — on jednostavno nagrađuje spremnost, dobre zaptivke i mirne ruke. Poštuj crvenu prašinu i planeta će ti dopustiti da živiš.',
    mottoZh: '居安思危',
    mottoPinyin: 'Jū ān sī wēi',
    mottoVuk: 'Đu an si vej',
    mottoEn: 'In calm weather, prepare for the storm.',
    mottoSr: 'U mirnom vremenu spremaj se za oluju.',
  },
  archer: {
    classId: 'archer',
    names: {
      male: 'Chief Eng. Nikola Radić',
      female: 'Chief Eng. Vera Radić',
    },
    callsignZh: '首席轮机长 · 4号休眠舱',
    callsignPinyin: 'Shǒuxí Lúnjīzhǎng · 4 Hào Xiūmiáncāng',
    rankEn: 'Mars Power, Water & Rover Architect · Pod 04',
    rankSr: 'Glavni Inženjer Struje, Vode i Rovera · Kapsula 04',
    originEn: 'Zagreb Robotics Lab & High-Altitude Solar Park',
    originSr: 'Laboratorija za Robotiku u Zagrebu i Solarni Park',
    bioEn:
      'Systems engineer resting in Pod 04 who built Ares-9’s water-ice purifier, dust-resistant solar array, and six-wheel canyon rover. Inspired by Nikola Tesla, they believe clean engineering turns survival into serenity.',
    bioSr:
      'Inženjer sistema u kapsuli 04 koji je konstruisao prečistač marsovskog leda, solarne panele otporne na prašinu i šesto-točkaš rover. Inspirisan Nikolom Teslom, veruje da dobro inženjerstvo pretvara preživljavanje u mir.',
    hobbiesEn: [
      'Building warm ambient analog synthesizers for quiet Mars nights',
      'Roasting precious single-origin espresso beans for crew Sunday mornings',
      'Designing lightweight origami solar reflectors',
      'Maintaining the pressurized greenhouse irrigation pumps',
    ],
    hobbiesSr: [
      'Izrada analognih sintisajzera za tihe marsovske noći',
      'Prženje specijalne kafe za nedeljna jutra posade',
      'Dizajniranje lakih solarnih reflektora',
      'Održavanje sistema navodnjavanja u stakleniku',
    ],
    philosophyTitleEn: 'Human Craft on Mars (匠心独运)',
    philosophyEn:
      'A Mars station is not just metal and wires—it is a warm teacup, a clean filter of melted Martian ice, and a window that lets you watch a blue sunset in safety.',
    philosophySr:
      'Stanica na Marsu nije samo metal i žica — to je topla šolja čaja, čist filter otopljenog marsovskog leda i prozor kroz koji bezbedno gledaš plavi zalazak sunca.',
    mottoZh: '匠心独运',
    mottoPinyin: 'Jiàngxīn dúyùn',
    mottoVuk: 'Đangśin dujun',
    mottoEn: 'Craftsmanship shaped by both mind and heart.',
    mottoSr: 'Majstorstvo vođeno i umom i srcem.',
  },
  counselor: {
    classId: 'counselor',
    names: {
      male: 'Dr. Sofia Lin (林心怡)',
      female: 'Dr. Sofia Lin (林心怡)',
    },
    callsignZh: '首席心理官 · 5号医疗舱 (女子团队)',
    callsignPinyin: 'Shǒuxí Xīnlǐguān · 5 Hào Yīliáocāng',
    rankEn: 'Station Psychologist & Philosophical Counselor · Female Team',
    rankSr: 'Psiholog Stanice i Filozofski Savetnik · Ženski Tim',
    originEn: 'Vienna Logotherapy Institute, Shanghai & Jerusalem Ethics Fellow',
    originSr: 'Bečki Institut za Logoterapiju, Šangaj i Studije Etike',
    bioEn:
      'Dr. Sofia Lin is Ares-9’s specialist in extreme-isolation space psychology on the Female Team. Trained in clinical CBT, Viktor Frankl’s logotherapy, Stoic philosophy, Confucian harmony, and Jewish wisdom traditions, she guides crewmates through Martian loneliness, apathy, and spatial disorientation.',
    bioSr:
      'Dr. Sofia Lin je psiholog stanice Ares-9 iz ženskog tima, specijalista za psihologiju duboke izolacije. Spaja kliničku psihologiju, Franklovu logoterapiju, stoicizam, Konfučijevu mudrost i jevrejsku etičku tradiciju kako bi pomogla posadi protiv usamljenosti, apatije i dezorijentacije na Marsu.',
    hobbiesEn: [
      'Hosting quiet evening tea & Stoic-Confucian reflection circles',
      'Studying Pirkei Avot, Marcus Aurelius, and classical Chinese calligraphy',
      'Guided 4-7-8 breathwork and grounding sessions by the Mars window',
      'Keeping an emotional resilience journal for the entire Mars crew',
    ],
    hobbiesSr: [
      'Vođenje tihih večernjih krugova čaja, stoicizma i Konfučijeve filozofije',
      'Proučavanje Pirkej Avota, Marka Aurelija i klasične kineske kaligrafije',
      'Vođene vežbe disanja i uzemljenja pored marsovskog prozora',
      'Vođenje dnevnika mentalne otpornosti za čitavu posadu na Marsu',
    ],
    philosophyTitleEn: 'Integrated Mind Sanctuary (修心定志)',
    philosophyEn:
      'Distance from Earth cannot break a mind anchored in meaning. Combine Stoic calm, Confucian daily order, Jewish gratitude, and honest human psychology—and even a red desert becomes a sanctuary.',
    philosophySr:
      'Daljina od Zemlje ne može slomiti um ukorenjen u smislu. Spoji stoički mir, Konfučijev svakodnevni red, jevrejsku zahvalnost i iskrenu psihologiju — i crvena pustinja postaje utočište.',
    mottoZh: '心安之处，即是吾乡',
    mottoPinyin: 'Xīn ān zhī chù, jí shì wú xiāng',
    mottoVuk: 'Śin an dži ču, đi ši vu śang',
    mottoEn: 'Wherever the heart is at peace, there is home.',
    mottoSr: 'Tamo gde je srce mirno, tamo je dom.',
  },
};

export function getCrewMemberName(classId: HeroClassId, gender: OfficerGender): string {
  return CREW_DOSSIERS[classId]?.names[gender] || CREW_DOSSIERS.paladin.names[gender];
}

// ============================================================================
// 2. ARES-9 MARS STATION MISSION STORY INTROS (SOL 1 – SOL 8)
// ============================================================================
export const MISSION_INTROS: Record<number, MissionStoryIntro> = {
  1: {
    level: 1,
    chapterLabel: 'Sol 01 · The Awakening',
    titleEn: 'Not on Earth Anymore',
    titleSr: 'Više Nisi na Zemlji',
    titleZh: '醒在火星',
    titlePinyin: 'Xǐng zài Huǒxīng',
    stardate: 'SOL 001 · Ares-9 Mars Station',
    narrativeEn:
      'Cold mist clears from the glass of your hibernation pod. Groggy from months of cryo sleep, you step into a quiet, dim corridor and look out the wide station window—and freeze. Outside stretches an endless rust-red desert beneath a pale butterscotch dawn. You are no longer on Earth; you are on Ares-9 Mars Station. The rest of your crew are still asleep in their hibernation pods, and every switch, dispenser, and screen is in Chinese.',
    narrativeSr:
      'Hladna magla nestaje sa stakla tvoje kapsule za hibernaciju. Ošamućen od višemesečnog sna, izlaziš u tihi mračni hodnik i prilaziš velikom prozoru — i zastaješ bez daha. Napolju se prostire beskrajna crvena pustinja pod bledo-zlatnim marsovskim svitanjem. Više nisi na Zemlji — nalaziš se u bazi Ares-9 na Marsu. Ostatak posade još spava u kapsulama, a svaki prekidač, aparat i ekran su na kineskom.',
    openingLineZh: '你好！你在火星。现在开灯、喝水、热午饭。',
    openingLinePinyin: 'Nǐ hǎo! Nǐ zài Huǒxīng. Xiànzài kāi dēng, hē shuǐ, rè wǔfàn.',
    openingLineEn: 'Hello! You are on Mars. Now turn on the light, drink water, and heat lunch.',
    openingLineSr: 'Zdravo! Na Marsu si. Sada upali svetlo, popij vodu i ugrej ručak.',
    keyWords: [
      { emoji: '💡', zh: '开灯', pinyin: 'kāi dēng', vuk: 'kai deng', sr: 'upali svetlo', en: 'turn on light' },
      { emoji: '🥤', zh: '喝', pinyin: 'hē', vuk: 'he', sr: 'piti', en: 'drink' },
      { emoji: '🔥', zh: '热', pinyin: 'rè', vuk: 're', sr: 'grejati / toplo', en: 'heat / hot' },
    ],
  },
  2: {
    level: 2,
    chapterLabel: 'Sol 02 · First Morning on Mars',
    titleEn: 'Looking Outside the Mars Window',
    titleSr: 'Pogled Kroz Prozor na Marsu',
    titleZh: '火星的第一个早上',
    titlePinyin: 'Huǒxīng de dì yī gè zǎoshang',
    stardate: 'SOL 002 · Observation Lounge',
    narrativeEn:
      'Outside the wide window, morning sunlight paints the Martian red desert orange—yet the air outside is freezing cold. Inside Ares-9, you learn simple HSK 1 words for planets, warm air, and eating breakfast.',
    narrativeSr:
      'Kroz veliki prozor jutarnje sunce boji crvenu pustinju Marsa u narandžasto, dok je napolju veoma hladno. U stanici učiš osnovne HSK 1 reči za Mars, toplinu i doručak.',
    openingLineZh: '今天早上，外面很冷，房间很暖。',
    openingLinePinyin: 'Jīntiān zǎoshang, wàimiàn hěn lěng, fángjiān hěn nuǎn.',
    openingLineEn: 'This morning, outside is very cold and the room is very warm.',
    openingLineSr: 'Jutros je napolju veoma hladno, a soba je topla.',
    keyWords: [
      { emoji: '🔴', zh: '火星', pinyin: 'Huǒxīng', vuk: 'Huośing', sr: 'Mars', en: 'Mars' },
      { emoji: '🌡️', zh: '暖', pinyin: 'nuǎn', vuk: 'nuan', sr: 'toplo', en: 'warm' },
      { emoji: '🍚', zh: '吃饭', pinyin: 'chī fàn', vuk: 'či fan', sr: 'jesti', en: 'eat food' },
    ],
  },
  3: {
    level: 3,
    chapterLabel: 'Sol 03 · The Quiet Cryo Wing',
    titleEn: 'Guardians of the Sleeping Crew',
    titleSr: 'Čuvar Usnule Posade',
    titleZh: '沉睡中的伙伴',
    titlePinyin: 'Chénshuì zhōng de huǒbàn',
    stardate: 'SOL 003 · Hibernation Bay',
    narrativeEn:
      'Beneath soft white corridor lights sit Pods 02, 03, and 04—holding your Science Officer, Tactical Lead, and Chief Engineer in peaceful stasis. Before waking them, you must inspect their Chinese cryo monitors and keep their oxygen lines steady.',
    narrativeSr:
      'Pod blagim belim svetlom hodnika stoje kapsule 02, 03 i 04 — u njima mirno spavaju Oficir za nauku, Taktičar i Glavni inženjer. Pre nego što ih probudiš, moraš proveriti kineske monitore i sačuvati njihov kiseonik.',
    openingLineZh: '三名船员正在安稳休眠，等待你的守护。',
    openingLinePinyin: 'Sān míng chuányuán zhèngzài ānwěn xiūmián, děngdài nǐ de shǒuhù.',
    openingLineEn: 'Three crewmates sleep peacefully, trusting in your watch.',
    openingLineSr: 'Tri člana posade mirno spavaju, oslanjajući se na tvoju stražu.',
    keyWords: [
      { emoji: '📋', zh: '检查状态', pinyin: 'jiǎnchá zhuàngtài', vuk: 'đjenča džuangtai', sr: 'proveri status', en: 'check status' },
      { emoji: '💨', zh: '氧气', pinyin: 'yǎngqì', vuk: 'jangći', sr: 'kiseonik', en: 'oxygen' },
      { emoji: '😴', zh: '休眠', pinyin: 'xiūmián', vuk: 'śumjen', sr: 'hibernacija', en: 'hibernation' },
    ],
  },
  4: {
    level: 4,
    chapterLabel: 'Sol 04 · Green Life Under a Red Sky',
    titleEn: 'The Mars Greenhouse Dome',
    titleSr: 'Marsovski Staklenik',
    titleZh: '红土上的绿色生命',
    titlePinyin: 'Hóngtǔ shàng de lǜsè shēngmìng',
    stardate: 'SOL 004 · Hydroponic Dome',
    narrativeEn:
      'A short walk from the sleep bay lies the station’s proudest miracle: a pressurized greenhouse filled with fresh tomatoes, herbs, and melted Martian ice water. Tend the plants and purify water today so your crew wakes to a living home.',
    narrativeSr:
      'Nekoliko koraka od spavaonice nalazi se najveće čudo stanice: staklenik pun svežeg paradajza, bilja i otopljene marsovske vode. Zalij biljke i prečisti vodu kako bi posada dočekala buđenje u pravom domu.',
    openingLineZh: '在红色星球上，每一片绿叶都是希望。',
    openingLinePinyin: 'Zài hóngsè xīngqiú shàng, měi yī piàn lǜyè dōu shì xīwàng.',
    openingLineEn: 'On the Red Planet, every green leaf is a promise of hope.',
    openingLineSr: 'Na Crvenoj planeti, svaki zeleni list je obećanje nade.',
    keyWords: [
      { emoji: '🌱', zh: '植物', pinyin: 'zhíwù', vuk: 'dživu', sr: 'biljke', en: 'plants' },
      { emoji: '🚰', zh: '净水', pinyin: 'jìngshuǐ', vuk: 'đingšuej', sr: 'prečišćena voda', en: 'purified water' },
      { emoji: '🍅', zh: '食物', pinyin: 'shíwù', vuk: 'šivu', sr: 'hrana', en: 'food' },
    ],
  },
  5: {
    level: 5,
    chapterLabel: 'Sol 05 · Golden Wall of Dust',
    titleEn: 'When Mars Bares Its Wind',
    titleSr: 'Kada Mars Pokaže Svoj Vetar',
    titleZh: '金色沙尘暴',
    titlePinyin: 'Jīnsè shāchénbào',
    stardate: 'SOL 005 · Storm Lockout',
    narrativeEn:
      'By afternoon, the clear canyon vanishes behind a towering veil of windblown golden dust. Fine iron-oxide sand blankets the solar panels outside the window—testing every Chinese safety command you have learned so far.',
    narrativeSr:
      'Popodne vedar kanjon nestaje iza zlatnog zida marsovske prašine. Fini crveni pesak prekriva solarne panele ispred prozora — sada su na ispitu sve kineske komande bezbednosti koje si naučio.',
    openingLineZh: '沙尘暴再大，冷静与知识总能护我们平安。',
    openingLinePinyin: 'Shāchénbào zài dà, lěngjìng yǔ zhīshi zǒng néng hù wǒmen píngān.',
    openingLineEn: 'No matter how fierce the dust storm, calm and knowledge keep us safe.',
    openingLineSr: 'Koliko god oluja bila jaka, smirenost i znanje čuvaju nas bezbednim.',
    keyWords: [
      { emoji: '🌪️', zh: '沙尘暴', pinyin: 'shāchénbào', vuk: 'šačenbao', sr: 'peščana oluja', en: 'dust storm' },
      { emoji: '🚪', zh: '气闸', pinyin: 'qìzhá', vuk: 'ćidža', sr: 'vazdušna komora', en: 'airlock' },
      { emoji: '🔋', zh: '用电', pinyin: 'yòngdiàn', vuk: 'jungdjen', sr: 'potrošnja struje', en: 'electricity' },
    ],
  },
  6: {
    level: 6,
    chapterLabel: 'Sol 06 · Reunion on Mars',
    titleEn: 'Opening the Hibernation Pods',
    titleSr: 'Otvaranje Kapsula za Hibernaciju',
    titleZh: '不再孤单的清晨',
    titlePinyin: 'Bù zài gūdān de qīngchén',
    stardate: 'SOL 006 · Cryo Awakening',
    narrativeEn:
      'Dawn breaks crisp and clear over the red ridges once more. The station is warm, the water tanks are full, and fresh herbs scent the air. Today you are no longer alone on Mars—it is time to awaken the rest of your crew.',
    narrativeSr:
      'Svitanje ponovo obasjava crvene grebene. Stanica je topla, rezervoari vode puni, a sveže bilje miriše u vazduhu. Danas više nisi sam na Marsu — vreme je da probudiš ostatak posade.',
    openingLineZh: '欢迎来到火星，我的朋友们。',
    openingLinePinyin: 'Huānyíng láidào Huǒxīng, wǒ de péngyoumen.',
    openingLineEn: 'Welcome to Mars, my friends.',
    openingLineSr: 'Dobro došli na Mars, prijatelji moji.',
    keyWords: [
      { emoji: '🌅', zh: '唤醒', pinyin: 'huànxǐng', vuk: 'huanśing', sr: 'probuditi', en: 'awaken' },
      { emoji: '🤝', zh: '欢迎', pinyin: 'huānyíng', vuk: 'huaning', sr: 'dobro došli', en: 'welcome' },
      { emoji: '🍵', zh: '营养', pinyin: 'yíngyǎng', vuk: 'ingjang', sr: 'ishrana', en: 'nutrition' },
    ],
  },
  7: {
    level: 7,
    chapterLabel: 'Sol 07 · Beyond the Window',
    titleEn: 'Tracks Across the Red Canyon',
    titleSr: 'Tragovi Preko Crvenog Kanjona',
    titleZh: '驶向火星山脊',
    titlePinyin: 'Shǐxiàng Huǒxīng shānjǐ',
    stardate: 'SOL 007 · Surface EVA',
    narrativeEn:
      'For six days you watched the distant white relay dish across the valley through the window. Today, with your crew awake at the station, you seal your spacesuit, climb into the Mars rover, and drive out onto the red planet itself.',
    narrativeSr:
      'Šest dana si kroz prozor gledao udaljenu belu antenu preko doline. Danas, dok posada prati misiju iz baze, oblačiš skafander, sedaš u Mars rover i izlaziš pravo na površinu Crvene planete.',
    openingLineZh: '穿上宇航服，去亲手触摸火星的红土。',
    openingLinePinyin: 'Chuānshàng yǔhángfú, qù qīnshǒu chùmō Huǒxīng de hóngtǔ.',
    openingLineEn: 'Seal your spacesuit and touch the red soil of Mars yourself.',
    openingLineSr: 'Obuci skafander i zakorači lično na crveno tlo Marsa.',
    keyWords: [
      { emoji: '🧑‍🚀', zh: '宇航服', pinyin: 'yǔhángfú', vuk: 'juhangfu', sr: 'skafander', en: 'spacesuit' },
      { emoji: '🛞', zh: '火星车', pinyin: 'huǒxīngchē', vuk: 'huośingče', sr: 'Mars rover', en: 'Mars rover' },
      { emoji: '📡', zh: '天线', pinyin: 'tiānxiàn', vuk: 'tjenśjen', sr: 'antena', en: 'antenna' },
    ],
  },
  8: {
    level: 8,
    chapterLabel: 'Sol 08 · The Blue Martian Sunset',
    titleEn: 'A Pale Blue Star Called Home',
    titleSr: 'Bleda Plava Zvezda Zvana Dom',
    titleZh: '蓝色日落与火星新家',
    titlePinyin: 'Lánsè rìluò yǔ Huǒxīng xīnjiā',
    stardate: 'SOL 008 · Evening Watch',
    narrativeEn:
      'As the small sun sinks behind the crater rim, Mars performs its quietest miracle: a luminous slate-blue sunset beneath the first evening stars. Standing together at the observation window, your crew opens the restored link to Earth.',
    narrativeSr:
      'Dok malo sunce zalazi iza ivice kratera, Mars priređuje svoje najtiše čudo: nestvaran plavi zalazak pod prvim večernjim zvezdama. Stojeći zajedno pored prozora, posada šalje prvu poruku kući na Zemlju.',
    openingLineZh: '地球虽然遥远，但火星已成为我们的新家。',
    openingLinePinyin: 'Dìqiú suīrán yáoyuǎn, dàn Huǒxīng yǐ chéngwéi wǒmen de xīnjiā.',
    openingLineEn: 'Though Earth is far away, Mars has become our new home.',
    openingLineSr: 'Iako je Zemlja daleko, Mars je postao naš novi dom.',
    keyWords: [
      { emoji: '📡', zh: '信号', pinyin: 'xìnhào', vuk: 'śinhao', sr: 'signal', en: 'signal' },
      { emoji: '✅', zh: '平安', pinyin: 'píngān', vuk: 'pingan', sr: 'bezbedno / mirno', en: 'safe & well' },
      { emoji: '🏡', zh: '新家', pinyin: 'xīnjiā', vuk: 'śinđa', sr: 'novi dom', en: 'new home' },
    ],
  },
};

// ============================================================================
// 3. CHIEF COMMANDER ↔ MARS CREW DIALOGUES (4 Options → Create New Chapters!)
// ============================================================================
export const CREW_DIALOGUES: CrewDialogueScene[] = [
  {
    id: 'dlg_01_science',
    order: 1,
    unlockAtLevel: 1,
    crewClassId: 'wizard',
    settingEn: 'Ares-9 Observation Window · Pre-Recorded Hololog & Awakening Talk',
    settingSr: 'Prozor Stanice Ares-9 · Razgovor sa Naučnim Oficirom',
    titleEn: 'First Words on the Red Planet',
    titleSr: 'Prve Reči na Crvenoj Planeti',
    titleZh: '与科学官对话：火星第一天',
    crewLineEmoji: '🔴',
    crewLineZh: '总指挥，站在火星窗前看着外面的红色沙漠，你现在最想先做什么？',
    crewLinePinyin: 'Zǒngzhǐhuī, zhàn zài Huǒxīng chuāngqián kànzhe wàimiàn de hóngsè shāmò, nǐ xiànzài zuì xiǎng xiān zuò shénme?',
    crewLineVuk: 'Dzungdžihuej, džan dzai Huośing čuangćjen kandže vaimjen de hungse šamo, ni śjendzai dzuej śang śjen dzuo šenme?',
    crewLineEn: 'Chief Commander, standing at the Mars window looking out at the red desert—what do you want to focus on first?',
    crewLineSr: 'Glavni Komandante, dok stojimo pored prozora i gledamo crvenu pustinju Marsa — na šta želiš prvo da se usredsrediš?',
    keyWords: [
      { emoji: '🔴', zh: '火星', pinyin: 'Huǒxīng', vuk: 'Huośing', sr: 'Mars', en: 'Mars' },
      { emoji: '🪟', zh: '窗前', pinyin: 'chuāngqián', vuk: 'čuangćjen', sr: 'ispred prozora', en: 'by the window' },
      { emoji: '🏜️', zh: '沙漠', pinyin: 'shāmò', vuk: 'šamo', sr: 'pustinja', en: 'desert' },
      { emoji: '💬', zh: '中文', pinyin: 'Zhōngwén', vuk: 'Džungven', sr: 'kineski jezik', en: 'Chinese language' },
    ],
    choices: [
      {
        id: 'dlg_01_a',
        letter: 'A',
        emoji: '📖',
        zh: '先学好每天用的中文设备词。',
        pinyin: 'Xiān xuéhǎo měitiān yòng de Zhōngwén shèbèi cí.',
        vuk: 'Śjen śuehao mejtjen jung de Džungven šebej ci.',
        en: 'Master the everyday Chinese gadget words first.',
        sr: 'Prvo ću naučiti svakodnevne kineske reči za uređaje.',
        crewReplyZh: '太聪明了！只要懂了日常中文，整个火星基地都会听你的。',
        crewReplyPinyin: 'Tài cōngmíng le! Zhǐyào dǒng le rìcháng Zhōngwén, zhěnggè Huǒxīng jīdì dōu huì tīng nǐ de.',
        crewReplyEn: 'Smart! Once you know everyday Chinese, the entire Mars station responds to you.',
        crewReplySr: 'Odlično! Čim savladaš svakodnevni kineski, cela Mars baza te sluša.',
        createdChapter: {
          id: 'ch_01_a_truth',
          dialogueId: 'dlg_01_science',
          branchLetter: 'A',
          chapterCode: 'CHAPTER I-A',
          titleZh: '语言钥匙',
          titlePinyin: 'Yǔyán yàoshi',
          titleEn: 'The Language Key',
          titleSr: 'Ključ Jezika',
          toneLabel: 'Scholarly Path',
          summaryEn: 'You label every switch and dispenser in Ares-9, turning a confusing foreign habitat into a fluent sanctuary.',
          summarySr: 'Označavaš svaki prekidač i ekran u stanici Ares-9, pretvarajući nepoznatu bazu u poznato utočište.',
          epilogueZh: '学会一个词，就点亮一盏灯。',
          epiloguePinyin: 'Xuéhuì yī gè cí, jiù diǎnliàng yī zhǎn dēng.',
          epilogueEn: 'Every new word you learn turns on another light.',
          epilogueSr: 'Svaka nova reč koju naučiš pali još jedno svetlo.',
        },
      },
      {
        id: 'dlg_01_b',
        letter: 'B',
        emoji: '🌱',
        zh: '先去温室种出绿色生命。',
        pinyin: 'Xiān qù wēnshì zhòngchū lǜsè shēngmìng.',
        vuk: 'Śjen ću venši džungču ljuse šengming.',
        en: 'Go to the greenhouse and grow green life first.',
        sr: 'Prvo idem u staklenik da negujem zelene biljke.',
        crewReplyZh: '红色星球上的一抹绿色，是最好的心灵良药。',
        crewReplyPinyin: 'Hóngsè xīngqiú shàng de yī mǒ lǜsè, shì zuì hǎo de xīnlíng liángyào.',
        crewReplyEn: 'A touch of green on a red planet is the finest medicine for the human spirit.',
        crewReplySr: 'Dašak zelenila na crvenoj planeti najbolji je lek za ljudsku dušu.',
        createdChapter: {
          id: 'ch_01_b_peace',
          dialogueId: 'dlg_01_science',
          branchLetter: 'B',
          chapterCode: 'CHAPTER I-B',
          titleZh: '红土绿芽',
          titlePinyin: 'Hóngtǔ lǜyá',
          titleEn: 'Green Sprouts on Red Soil',
          titleSr: 'Zeleni Izdanci na Crvenom Tlu',
          toneLabel: 'Botanical Path',
          summaryEn: 'You dedicate your mornings to the hydroponic dome, making Ares-9 famous for fresh herbs and calm green air.',
          summarySr: 'Posvećuješ jutra stakleniku, pretvarajući Ares-9 u oazu svežeg bilja i čistog vazduha.',
          epilogueZh: '只要有水与耐心，火星也能开花。',
          epiloguePinyin: 'Zhǐyào yǒu shuǐ yǔ nàixīn, Huǒxīng yě néng kāihuā.',
          epilogueEn: 'With water and patience, even Mars can bloom.',
          epilogueSr: 'Uz vodu i strpljenje, čak i Mars može procvetati.',
        },
      },
      {
        id: 'dlg_01_c',
        letter: 'C',
        emoji: '😴',
        zh: '优先守护好休眠舱里的每位船员。',
        pinyin: 'Yōuxiān shǒuhù hǎo xiūmiáncāng lǐ de měi wèi chuányuán.',
        vuk: 'Jouśjen šouhu hao śumjencang li de mej vej čuanjuan.',
        en: 'Guard every sleeping crewmate in the hibernation pods first.',
        sr: 'Prioritet je da sačuvam svakog člana posade u hibernaciji.',
        crewReplyZh: '有你这样的指挥官守夜，我们在梦里也能感到安心。',
        crewReplyPinyin: 'Yǒu nǐ zhèyàng de zhǐhuīguān shǒuyè, wǒmen zài mènglǐ yě néng gǎndào ānxīn.',
        crewReplyEn: 'With a Commander like you keeping watch, we sleep in complete peace.',
        crewReplySr: 'Sa takvim Komandantom na straži, možemo spavati potpuno mirno.',
        createdChapter: {
          id: 'ch_01_c_stoic',
          dialogueId: 'dlg_01_science',
          branchLetter: 'C',
          chapterCode: 'CHAPTER I-C',
          titleZh: '静夜守望者',
          titlePinyin: 'Jìngyè shǒuwàngzhě',
          titleEn: 'Watcher of the Cryo Wing',
          titleSr: 'Čuvar Tihe Straže',
          toneLabel: 'Guardian Path',
          summaryEn: 'You walk the quiet cryo corridor every evening, logging each heartbeat until every pod opens safely.',
          summarySr: 'Svake večeri obilaziš kapsule, pazeći na svaki otkucaj srca dok se posada ne probudi.',
          epilogueZh: '真正的领导力，是在无人看见时依然尽责。',
          epiloguePinyin: 'Zhēnzhèng de lǐngdǎolì, shì zài wúrén kànjiàn shí yīrán jìnzé.',
          epilogueEn: 'True leadership is keeping faith when no one else is awake to see.',
          epilogueSr: 'Pravo liderstvo je ostati veran dužnosti i kada niko ne gleda.',
        },
      },
      {
        id: 'dlg_01_d',
        letter: 'D',
        emoji: '🏔️',
        zh: '每天记录窗外火星天色与峡谷变化。',
        pinyin: 'Měitiān jìlù chuāngwài Huǒxīng tiānsè yǔ xiágǔ biànhuà.',
        vuk: 'Mejtjen đilu čuangvai Huośing tjense ju śagu bjenhua.',
        en: 'Record Mars’s sky colors and canyon shifts outside the window daily.',
        sr: 'Svakog dana beležiću boje marsovskog neba i kanjona sa prozora.',
        crewReplyZh: '科学从观察开始！你的火星日记将来会被全人类阅读。',
        crewReplyPinyin: 'Kēxué cóng guānchá kāishǐ! Nǐ de Huǒxīng rìjì jiānglái huì bèi quán rénlèi yuèdú.',
        crewReplyEn: 'Science begins with observation! Humanity will read your Mars window journal.',
        crewReplySr: 'Nauka počinje posmatranjem! Čitavo čovečanstvo čitaće tvoj dnevnik sa Marsa.',
        createdChapter: {
          id: 'ch_01_d_sanctuary',
          dialogueId: 'dlg_01_science',
          branchLetter: 'D',
          chapterCode: 'CHAPTER I-D',
          titleZh: '火星窗边日记',
          titlePinyin: 'Huǒxīng chuāngbiān rìjì',
          titleEn: 'Chronicles from the Mars Window',
          titleSr: 'Dnevnik kraj Marsovskog Prozora',
          toneLabel: 'Explorer Path',
          summaryEn: 'Your daily notes on Martian dawn, dust haze, and blue sunsets become the first classic literature written on Mars.',
          summarySr: 'Tvoje beleške o marsovskom svitanju, prašini i plavom zalasku postaju prva knjiga napisana na Marsu.',
          epilogueZh: '用心观看新世界，新世界便会回应你。',
          epiloguePinyin: 'Yòngxīn guānkàn xīn shìjiè, xīn shìjiè biàn huì huíyìng nǐ.',
          epilogueEn: 'Observe a new world with care, and it answers back.',
          epilogueSr: 'Posmatraj novi svet pažljivo, i on će ti uzvratiti.',
        },
      },
    ],
  },

  {
    id: 'dlg_02_tactical',
    order: 2,
    unlockAtLevel: 2,
    crewClassId: 'barbarian',
    settingEn: 'Ares-9 Main Airlock · Dust Storm Safety Briefing',
    settingSr: 'Glavna Vazdušna Komora · Plan za Peščanu Oluju',
    titleEn: 'Standing Calm in Martian Storms',
    titleSr: 'Smirenost u Marsovskoj Oluji',
    titleZh: '与安全官对话：面对沙尘暴',
    crewLineEmoji: '🌪️',
    crewLineZh: '总指挥，当火星沙尘暴遮住太阳时，基地最重要的生存规则是什么？',
    crewLinePinyin: 'Zǒngzhǐhuī, dāng Huǒxīng shāchénbào zhēzhù tàiyáng shí, jīdì zuì zhòngyào de shēngcún guīzé shì shénme?',
    crewLineVuk: 'Dzungdžihuej, dang Huośing šačenbao džedžu tajjang ši, đidi dzuej džungjao de šengcun guejdze ši šenme?',
    crewLineEn: 'Chief Commander, when a Martian dust storm blocks the sun, what is our #1 survival rule?',
    crewLineSr: 'Glavni Komandante, kada marsovska peščana oluja zakloni sunce, koje je najvažnije pravilo preživljavanja?',
    keyWords: [
      { emoji: '🌪️', zh: '沙尘暴', pinyin: 'shāchénbào', vuk: 'šačenbao', sr: 'peščana oluja', en: 'dust storm' },
      { emoji: '☀️', zh: '太阳', pinyin: 'tàiyáng', vuk: 'tajjang', sr: 'sunce', en: 'sun' },
      { emoji: '🏛️', zh: '基地', pinyin: 'jīdì', vuk: 'đidi', sr: 'baza / stanica', en: 'station / base' },
      { emoji: '📜', zh: '规则', pinyin: 'guīzé', vuk: 'guejdze', sr: 'pravilo', en: 'rule' },
    ],
    choices: [
      {
        id: 'dlg_02_a',
        letter: 'A',
        emoji: '🚪',
        zh: '先封气闸，确保舱内气压安全。',
        pinyin: 'Xiān fēng qìzhá, quèbǎo cāngnèi qìyā ānquán.',
        vuk: 'Śjen feng ćidža, ćuebao cangnej ćija anćuan.',
        en: 'Seal airlocks first to guarantee safe pressure inside.',
        sr: 'Prvo zatvori vazdušne komore da sačuvamo pritisak.',
        crewReplyZh: '标准教科书般的回答！气密就是火星上的生命线。',
        crewReplyPinyin: 'Biāozhǔn jiàokēshū bān de huídá! Qìmì jiùshì Huǒxīng shàng de shēngmìngxiàn.',
        crewReplyEn: 'Textbook discipline! Pressure seals are life itself on Mars.',
        crewReplySr: 'Besprekorna disciplina! Pritisak je život na Marsu.',
        createdChapter: {
          id: 'ch_02_a_vigilance',
          dialogueId: 'dlg_02_tactical',
          branchLetter: 'A',
          chapterCode: 'CHAPTER II-A',
          titleZh: '钢铁气闸',
          titlePinyin: 'Gāngtiě qìzhá',
          titleEn: 'The Unbreakable Seal',
          titleSr: 'Nesalomiva Vazdušna Komora',
          toneLabel: 'Safety First',
          summaryEn: 'You institute double-check seal drills across Ares-9—never losing a single pascal of air in any storm.',
          summarySr: 'Uvodiš dvostruku proveru svih zaptivki na stanici — nijedna oluja ne ugrožava vazduh u bazi.',
          epilogueZh: '守住每一道门，就守住了大家的呼吸。',
          epiloguePinyin: 'Shǒuzhù měi yī dào mén, jiù shǒuzhù le dàjiā de hūxī.',
          epilogueEn: 'Guard every door, and you guard every breath.',
          epilogueSr: 'Čuvaj svaka vrata i sačuvaćeš svaki dah posade.',
        },
      },
      {
        id: 'dlg_02_b',
        letter: 'B',
        emoji: '🔋',
        zh: '提前储电，让基地在暗夜里依然温暖。',
        pinyin: 'Tíqián chǔdiàn, ràng jīdì zài ànyè lǐ yīrán wēnnuǎn.',
        vuk: 'Tićjen čudjen, rang đidi dzai anje li iran vennuan.',
        en: 'Store power early so the station stays warm in dark dust.',
        sr: 'Napuni baterije unapred da baza ostane topla u tami oluje.',
        crewReplyZh: '极寒比大风更可怕，你总是想在危险前面。',
        crewReplyPinyin: 'Jíhán bǐ dàfēng gèng kěpà, nǐ zǒngshì xiǎng zài wēixiǎn qiánmiàn.',
        crewReplyEn: 'Mars cold is deadlier than wind—you always think ahead.',
        crewReplySr: 'Hladnoća Marsa je opasnija od vetra — uvek misliš unapred.',
        createdChapter: {
          id: 'ch_02_b_openhand',
          dialogueId: 'dlg_02_tactical',
          branchLetter: 'B',
          chapterCode: 'CHAPTER II-B',
          titleZh: '暖灯长明',
          titlePinyin: 'Nuǎndēng chángmíng',
          titleEn: 'The Warm Hearth Reserve',
          titleSr: 'Rezerva Toplog Ognjišta',
          toneLabel: 'Resilience',
          summaryEn: 'Backup thermal banks keep Ares-9 glowing warm like a lighthouse through the longest dust twilight.',
          summarySr: 'Rezervne termalne baterije čuvaju Ares-9 toplim kao svetionik kroz najduže oluje.',
          epilogueZh: '窗外零下七十度，窗内暖如春天。',
          epiloguePinyin: 'Chuāngwài língxià qīshí dù, chuāngnèi nuǎn rú chūntiān.',
          epilogueEn: 'Minus seventy outside the glass; spring warmth within.',
          epilogueSr: 'Minus sedamdeset iza stakla, a unutra prolećna toplina.',
        },
      },
      {
        id: 'dlg_02_c',
        letter: 'C',
        emoji: '🧘',
        zh: '保持冷静呼吸，不让恐慌影响判断。',
        pinyin: 'Bǎochí lěngjìng hūxī, bù ràng kǒnghuāng yǐngxiǎng pànduàn.',
        vuk: 'Baoči lengđing huśi, bu rang kunghuang ingśang panduan.',
        en: 'Keep breathing calmly so panic never clouds judgment.',
        sr: 'Diši mirno kako panika nikada ne bi zamutila rasuđivanje.',
        crewReplyZh: '说得好！在恶劣星球上，稳住呼吸就是稳住全局。',
        crewReplyPinyin: 'Shuōde hǎo! Zài èliè xīngqiú shàng, wěnzhù hūxī jiùshì wěnzhù quánjú.',
        crewReplyEn: 'Well said! On a harsh world, steady breathing steadies everything.',
        crewReplySr: 'Sjajno rečeno! Na surovoj planeti, miran dah čuva čitavu misiju.',
        createdChapter: {
          id: 'ch_02_c_shadow',
          dialogueId: 'dlg_02_tactical',
          branchLetter: 'C',
          chapterCode: 'CHAPTER II-C',
          titleZh: '风暴静心',
          titlePinyin: 'Fēngbào jìngxīn',
          titleEn: 'Stillness Inside the Dust',
          titleSr: 'Mir Usred Peščane Oluje',
          toneLabel: 'Stoic Calm',
          summaryEn: 'Even when dust howls against the viewport, Ares-9 runs in serene focus—guided by steady breath and clear Chinese commands.',
          summarySr: 'Čak i kad pesak udara u prozor, stanica Ares-9 radi u potpunom miru i fokusu.',
          epilogueZh: '心不乱，风沙自散。',
          epiloguePinyin: 'Xīn bù luàn, fēngshā zì sàn.',
          epilogueEn: 'When the mind stays still, every storm passes.',
          epilogueSr: 'Kada je um miran, svaka oluja prođe.',
        },
      },
      {
        id: 'dlg_02_d',
        letter: 'D',
        emoji: '🛞',
        zh: '风暴一停就立刻清理太阳能板。',
        pinyin: 'Fēngbào yī tíng jiù lìkè qīnglǐ tàiyángnéngbǎn.',
        vuk: 'Fengbao i ting đu like ćingli tajjangnengban.',
        en: 'Clean the solar panels the moment the storm clears.',
        sr: 'Čim oluja stane, odmah čistimo solarne panele.',
        crewReplyZh: '果断！我会亲自准备宇航服和除尘刷，随时出舱。',
        crewReplyPinyin: 'Guǒduàn! Wǒ huì qīnzì zhǔnbèi yǔhángfú hé chúchénshuā, suíshí chūcāng.',
        crewReplyEn: 'Decisive! I will keep spacesuits and dust brushes staged at the airlock.',
        crewReplySr: 'Odlučno! Držaću skafandere i četke spremne kod vazdušne komore.',
        createdChapter: {
          id: 'ch_02_d_guardian',
          dialogueId: 'dlg_02_tactical',
          branchLetter: 'D',
          chapterCode: 'CHAPTER II-D',
          titleZh: '重迎阳光',
          titlePinyin: 'Chóngyíng yángguāng',
          titleEn: 'Reclaiming the Martian Sun',
          titleSr: 'Povratak Marsovskog Sunca',
          toneLabel: 'Action Discipline',
          summaryEn: 'Your rapid post-storm recovery team sweeps the solar wing spotless within an hour, keeping Ares-9 at peak energy.',
          summarySr: 'Tvoj tim čisti solarne panele za manje od sat vremena posle oluje, održavajući punu snagu stanice.',
          epilogueZh: '拂去尘埃，阳光再次照亮前路。',
          epiloguePinyin: 'Fúqù chénāi, yángguāng zàicì zhàoliàng qiánlù.',
          epilogueEn: 'Brush away the dust, and sunlight illuminates the path ahead.',
          epilogueSr: 'Očisti prašinu i sunce ponovo obasjava put.',
        },
      },
    ],
  },

  {
    id: 'dlg_03_engineer',
    order: 3,
    unlockAtLevel: 4,
    crewClassId: 'archer',
    settingEn: 'Ares-9 Greenhouse & Power Core · Sol 04 Upgrade',
    settingSr: 'Staklenik i Energetsko Jezgro · Nadogradnja Baze',
    titleEn: 'Building a Better Life on Mars',
    titleSr: 'Izgradnja Boljeg Života na Marsu',
    titleZh: '与轮机长对话：升级火星之家',
    crewLineEmoji: '🔧',
    crewLineZh: '总指挥，我们有富余的零件和电力，你想先升级火星基地的哪一部分？',
    crewLinePinyin: 'Zǒngzhǐhuī, wǒmen yǒu fùyú de língjiàn hé diànlì, nǐ xiǎng xiān shēngjí Huǒxīng jīdì de nǎ yī bùfen?',
    crewLineVuk: 'Dzungdžihuej, vomen jou fuju de lingđjen he djenli, ni śang śjen šengđi Huośing đidi de na i bufen?',
    crewLineEn: 'Chief Commander, we have spare parts and extra power—which part of Ares-9 should we upgrade first?',
    crewLineSr: 'Glavni Komandante, imamo višak delova i energije — koji deo Mars baze želiš prvo da unapredimo?',
    keyWords: [
      { emoji: '🔧', zh: '零件', pinyin: 'língjiàn', vuk: 'lingđjen', sr: 'delovi', en: 'spare parts' },
      { emoji: '⬆️', zh: '升级', pinyin: 'shēngjí', vuk: 'šengđi', sr: 'unaprediti', en: 'upgrade' },
      { emoji: '⚡', zh: '电力', pinyin: 'diànlì', vuk: 'djenli', sr: 'struja / energija', en: 'electricity' },
      { emoji: '🏡', zh: '基地', pinyin: 'jīdì', vuk: 'đidi', sr: 'baza', en: 'station / base' },
    ],
    choices: [
      {
        id: 'dlg_03_a',
        letter: 'A',
        emoji: '🌿',
        zh: '扩建火星温室，种更多蔬果与香草。',
        pinyin: 'Kuòjiàn Huǒxīng wēnshì, zhòng gèng duō shūguǒ yǔ xiāngcǎo.',
        vuk: 'Kuođjen Huośing venši, džung geng duo šuguo ju śangcao.',
        en: 'Expand the Mars greenhouse for more fruit, veggies, and herbs.',
        sr: 'Proširi marsovski staklenik za više povrća i začinskog bilja.',
        crewReplyZh: '绝妙的主意！很快全员每天都能喝上新鲜迷迭香茶。',
        crewReplyPinyin: 'Juémiào de zhǔyì! Hěnkuài quányuán měitiān dōu néng hēshàng xīnxiān mídiéxiāng chá.',
        crewReplyEn: 'Wonderful! Soon the entire crew will enjoy fresh rosemary tea every day.',
        crewReplySr: 'Divna ideja! Uskoro će cela posada svakog dana piti čaj od svežeg ruzmarina.',
        createdChapter: {
          id: 'ch_03_a_velocity',
          dialogueId: 'dlg_03_engineer',
          branchLetter: 'A',
          chapterCode: 'CHAPTER III-A',
          titleZh: '火星大花园',
          titlePinyin: 'Huǒxīng dà huāyuán',
          titleEn: 'The Grand Martian Conservatory',
          titleSr: 'Veliki Marsovski Vrt',
          toneLabel: 'Living Sanctuary',
          summaryEn: 'A second sunlit bio-dome blooms beside Ares-9—producing oxygen, tomatoes, strawberries, and green tranquility.',
          summarySr: 'Druga sunčana kupola cveta pored stanice Ares-9 — donoseći kiseonik, jagode i mir.',
          epilogueZh: '人类走到哪里，春天就带到哪里。',
          epiloguePinyin: 'Rénlèi zǒudào nǎlǐ, chūntiān jiù dàidào nǎlǐ.',
          epilogueEn: 'Wherever humanity journeys, we bring spring with us.',
          epilogueSr: 'Gde god čovek stigne, sa sobom donosi proleće.',
        },
      },
      {
        id: 'dlg_03_b',
        letter: 'B',
        emoji: '🛞',
        zh: '升级远程火星车，探索更远的峡谷。',
        pinyin: 'Shēngjí yuǎnchéng huǒxīngchē, tànsuǒ gèng yuǎn de xiágǔ.',
        vuk: 'Šengđi juančeng huośingče, tansuo geng juan de śagu.',
        en: 'Upgrade the long-range Mars rover to explore farther canyons.',
        sr: 'Unapredi dalekometni Mars rover za istraživanje kanjona.',
        crewReplyZh: '加装特斯拉谐振电池！火星车一次能驶出两百公里。',
        crewReplyPinyin: 'Jiāzhuāng xiézhèn diànchí! Huǒxīngchē yī cì néng shǐchū liǎngbǎi gōnglǐ.',
        crewReplyEn: 'Resonant battery pack installed! Our rover can now roam 200 km across Mars.',
        crewReplySr: 'Rezonantna baterija ugrađena! Rover sada prelazi 200 km bez punjenja.',
        createdChapter: {
          id: 'ch_03_b_garden',
          dialogueId: 'dlg_03_engineer',
          branchLetter: 'B',
          chapterCode: 'CHAPTER III-B',
          titleZh: '峡谷远行者',
          titlePinyin: 'Xiágǔ yuǎnxíngzhě',
          titleEn: 'Nomads of Valles Marineris',
          titleSr: 'Istraživači Kanjona Marsa',
          toneLabel: 'Surface Exploration',
          summaryEn: 'Your upgraded rover rolls deep into uncharted red canyons, discovering ancient riverbeds and hidden ice caves.',
          summarySr: 'Unapređeni rover ulazi duboko u neistražene kanjone, otkrivajući drevna rečna korita i ledene pećine.',
          epilogueZh: '车轮驶过红沙，留下人类探索的诗行。',
          epiloguePinyin: 'Chēlún shǐguò hóngshā, liúxià rénlèi tànsuǒ de shīháng.',
          epilogueEn: 'Rover tracks across red sand write humanity’s newest poem.',
          epilogueSr: 'Tragovi točkova u crvenom pesku ispisuju novu poeziju čovečanstva.',
        },
      },
      {
        id: 'dlg_03_c',
        letter: 'C',
        emoji: '🚰',
        zh: '升级深层取冰净水站，永远不缺水。',
        pinyin: 'Shēngjí shēncéng qǔbīng jìngshuǐzhàn, yǒngyuǎn bù quē shuǐ.',
        vuk: 'Šengđi šenceng ćubing đingšuejdžan, jungjuan bu ćue šuej.',
        en: 'Upgrade the deep ice-water station so Mars never runs dry.',
        sr: 'Unapredi stanicu za topljenje leda kako nikada ne bi falilo vode.',
        crewReplyZh: '水是生命的源头！以后连热淋浴都能在火星上实现了。',
        crewReplyPinyin: 'Shuǐ shì shēngmìng de yuántóu! Yǐhòu lián rè línyù dōu néng zài Huǒxīng shàng shíxiàn le.',
        crewReplyEn: 'Water is life! Soon even warm showers will be possible right here on Mars.',
        crewReplySr: 'Voda je izvor života! Uskoro će čak i topao tuš biti moguć na Marsu.',
        createdChapter: {
          id: 'ch_03_c_ears',
          dialogueId: 'dlg_03_engineer',
          branchLetter: 'C',
          chapterCode: 'CHAPTER III-C',
          titleZh: '火星清泉',
          titlePinyin: 'Huǒxīng qīngquán',
          titleEn: 'The Clear Spring of Ares-9',
          titleSr: 'Bistri Izvor Stanice Ares-9',
          toneLabel: 'Self-Sufficiency',
          summaryEn: 'Deep thermal drills tap an underground Martian glacier, turning Ares-9 into a self-sustaining oasis.',
          summarySr: 'Duboke termalne bušilice stižu do podzemnog glečera, čineći Ares-9 potpuno samoodrživom oazom.',
          epilogueZh: '饮水思源，清泉滋养着新世界的每一天。',
          epiloguePinyin: 'Yǐnshuǐ sīyuán, qīngquán zīyǎngzhe xīn shìjiè de měi yī tiān.',
          epilogueEn: 'A clear spring nourishes every sunrise on a new world.',
          epilogueSr: 'Bistri izvor hrani svako novo svitanje na Crvenoj planeti.',
        },
      },
      {
        id: 'dlg_03_d',
        letter: 'D',
        emoji: '🪟',
        zh: '把观察窗厅改造成音乐与学习茶室。',
        pinyin: 'Bǎ guāncháchuāngtīng gǎizào chéng yīnyuè yǔ xuéxí cháshì.',
        vuk: 'Ba guančačuangting gaidzao čeng injue ju śueśi čaši.',
        en: 'Turn the observation bay into a music, tea, and study sanctuary.',
        sr: 'Pretvori salu kraj prozora u mirnu čajdžinicu za muziku i učenje.',
        crewReplyZh: '我会搬来模拟合成器！一边听音乐，一边看火星蓝色日落。',
        crewReplyPinyin: 'Wǒ huì bānlái héchéngqì! Yībiān tīng yīnyuè, yībiān kàn Huǒxīng lánsè rìluò.',
        crewReplyEn: 'I will bring my analog synth! Music, warm tea, and blue Martian sunsets.',
        crewReplySr: 'Doneću analogni sintisajzer! Muzika, topli čaj i plavi zalasci sunca.',
        createdChapter: {
          id: 'ch_03_d_symphony',
          dialogueId: 'dlg_03_engineer',
          branchLetter: 'D',
          chapterCode: 'CHAPTER III-D',
          titleZh: '日落茶室',
          titlePinyin: 'Rìluò cháshì',
          titleEn: 'The Blue Sunset Tea Room',
          titleSr: 'Čajdžinica Plavog Zalaska',
          toneLabel: 'Human Culture',
          summaryEn: 'The panoramic window bay becomes the heart of Ares-9—where the crew shares tea, Chinese books, and sunset music.',
          summarySr: 'Prostor kraj panoramskog prozora postaje srce stanice — mesto čaja, knjiga i večernje muzike.',
          epilogueZh: '肉体靠氧气生存，灵魂靠美与陪伴长存。',
          epiloguePinyin: 'Ròutǐ kào yǎngqì shēngcún, línghún kào měi yǔ péibàn chángcún.',
          epilogueEn: 'The body lives on oxygen; the soul lives on beauty and companionship.',
          epilogueSr: 'Telo živi od kiseonika, a duša od lepote i prijateljstva.',
        },
      },
    ],
  },

  {
    id: 'dlg_04_council',
    order: 4,
    unlockAtLevel: 6,
    crewClassId: 'paladin',
    settingEn: 'Ares-9 Panoramic Window · Full Awakened Crew Council',
    settingSr: 'Panoramski Prozor Ares-9 · Veće Cele Probuđene Posade',
    titleEn: 'Our Future Together on Mars',
    titleSr: 'Naša Zajednička Budućnost na Marsu',
    titleZh: '全员圆桌对话：火星的明天',
    crewLineEmoji: '🌅',
    crewLineZh: '全员都已醒来，站在火星窗前。总指挥，你希望火星九号成为怎样的地方？',
    crewLinePinyin: 'Quányuán dōu yǐ xǐnglái, zhàn zài Huǒxīng chuāngqián. Zǒngzhǐhuī, nǐ xīwàng Huǒxīng Jiǔhào chéngwéi zěnyàng de dìfang?',
    crewLineVuk: 'Ćuanjuan dou i śinglai, džan dzai Huośing čuangćjen. Dzungdžihuej, ni śivang Huośing Đuhao čengvej dzenjang de difang?',
    crewLineEn: 'The whole crew is awake beside the Mars window. Chief Commander, what should Ares-9 become?',
    crewLineSr: 'Cela posada je budna pored prozora. Glavni Komandante, kakvo mesto želiš da stanica Mars 9 postane?',
    keyWords: [
      { emoji: '👥', zh: '全员', pinyin: 'quányuán', vuk: 'ćuanjuan', sr: 'cela posada', en: 'all crew' },
      { emoji: '🌅', zh: '醒来', pinyin: 'xǐnglái', vuk: 'śinglai', sr: 'probuditi se', en: 'wake up' },
      { emoji: '✨', zh: '希望', pinyin: 'xīwàng', vuk: 'śivang', sr: 'nadati se', en: 'hope' },
      { emoji: '🏡', zh: '地方', pinyin: 'dìfang', vuk: 'difang', sr: 'mesto', en: 'place' },
    ],
    choices: [
      {
        id: 'dlg_04_a',
        letter: 'A',
        emoji: '🎓',
        zh: '成为人类学习语言与科学的第一座火星学院。',
        pinyin: 'Chéngwéi rénlèi xuéxí yǔyán yǔ kēxué de dì yī zuò Huǒxīng xuéyuàn.',
        vuk: 'Čengvej renlej śueśi jujan ju keśue de di i dzuo Huośing śuejuan.',
        en: 'Become humanity’s first Mars Academy of language and science.',
        sr: 'Neka postane prva marsovska akademija jezika i nauke.',
        crewReplyZh: '从你学的第一声“开灯”开始，这里就是新文明的起点！',
        crewReplyPinyin: 'Cóng nǐ xué de dì yī shēng "kāi dēng" kāishǐ, zhèlǐ jiùshì xīn wénmíng de qǐdiǎn!',
        crewReplyEn: 'Beginning with your very first “kāi dēng”, this is where a new civilization starts!',
        crewReplySr: 'Od tvoje prve reči „开灯”, ovde počinje nova civilizacija!',
        createdChapter: {
          id: 'ch_04_a_eternal',
          dialogueId: 'dlg_04_council',
          branchLetter: 'A',
          chapterCode: 'CHAPTER IV-A',
          titleZh: '火星学院',
          titlePinyin: 'Huǒxīng xuéyuàn',
          titleEn: 'The First Academy of Mars',
          titleSr: 'Prva Akademija na Marsu',
          toneLabel: 'Scholarly Legacy',
          summaryEn: 'Ares-9 becomes a beacon of learning where future Mars settlers study science, philosophy, and Mandarin together.',
          summarySr: 'Ares-9 postaje svetionik znanja gde budući doseljenici zajedno uče nauku, filozofiju i jezike.',
          epilogueZh: '知识跨越亿万公里，连接地球与火星。',
          epiloguePinyin: 'Zhīshi kuàyuè yìwàn gōnglǐ, liánjiē Dìqiú yǔ Huǒxīng.',
          epilogueEn: 'Knowledge crosses millions of kilometers, uniting Earth and Mars.',
          epilogueSr: 'Znanje prelazi milione kilometara i spaja Zemlju i Mars.',
        },
      },
      {
        id: 'dlg_04_b',
        letter: 'B',
        emoji: '🏡',
        zh: '成为温暖和平的第一座火星小镇。',
        pinyin: 'Chéngwéi wēnnuǎn hépíng de dì yī zuò Huǒxīng xiǎozhèn.',
        vuk: 'Čengvej vennuan heping de di i dzuo Huośing śaodžen.',
        en: 'Become the first warm, peaceful town on Mars.',
        sr: 'Neka postane prvi topao i miran gradić na Marsu.',
        crewReplyZh: '等下一艘飞船降落时，我们会端出热茶迎接新邻居！',
        crewReplyPinyin: 'Děng xià yī sōu fēichuán jiàngluò shí, wǒmen huì duānchū rèchá yíngjiē xīn línjū!',
        crewReplyEn: 'When the next ship lands, we will greet our new neighbors with hot tea!',
        crewReplySr: 'Kada sleti sledeći brod, dočekaćemo nove komšije toplim čajem!',
        createdChapter: {
          id: 'ch_04_b_home',
          dialogueId: 'dlg_04_council',
          branchLetter: 'B',
          chapterCode: 'CHAPTER IV-B',
          titleZh: '红星小镇',
          titlePinyin: 'Hóngxīng xiǎozhèn',
          titleEn: 'First Town Under a Blue Sunset',
          titleSr: 'Prvi Grad pod Plavim Zalaskom',
          toneLabel: 'Community Path',
          summaryEn: 'Around Ares-9’s glowing domes grows humanity’s first permanent neighborhood on another planet.',
          summarySr: 'Oko svetlih kupola stanice Ares-9 izrasta prvo trajno ljudsko naselje na drugoj planeti.',
          epilogueZh: '有爱与烟火气的地方，就是故乡。',
          epiloguePinyin: 'Yǒu ài yǔ yānhuǒqì de dìfang, jiùshì gùxiāng.',
          epilogueEn: 'Wherever warmth and kindness gather, there is home.',
          epilogueSr: 'Gde god se okupe toplina i dobrota, tu je dom.',
        },
      },
      {
        id: 'dlg_04_c',
        letter: 'C',
        emoji: '🌿',
        zh: '成为守护绿色生态的火星植物方舟。',
        pinyin: 'Chéngwéi shǒuhù lǜsè shēngtài de Huǒxīng zhíwù fāngzhōu.',
        vuk: 'Čengvej šouhu ljuse šengtai de Huośing dživu fangdžou.',
        en: 'Become a living botanical ark protecting Earth’s seeds on Mars.',
        sr: 'Neka postane živa botanička arka koja čuva semena Zemlje na Marsu.',
        crewReplyZh: '让地球的森林与花香，在另一颗星球上延续生命。',
        crewReplyPinyin: 'Ràng Dìqiú de sēnlín yǔ huāxiāng, zài lìng yī kē xīngqiú shàng yánxù shēngmìng.',
        crewReplyEn: 'Let Earth’s forests and blossoms continue their story on a second world.',
        crewReplySr: 'Neka šume i cvetovi Zemlje nastave svoju priču na novoj planeti.',
        createdChapter: {
          id: 'ch_04_c_pal',
          dialogueId: 'dlg_04_council',
          branchLetter: 'C',
          chapterCode: 'CHAPTER IV-C',
          titleZh: '绿色方舟',
          titlePinyin: 'Lǜsè fāngzhōu',
          titleEn: 'The Botanical Ark of Mars',
          titleSr: 'Zelena Arka Marsa',
          toneLabel: 'Ecological Ark',
          summaryEn: 'Ares-9 safeguards thousands of Earth seeds in vaulted greenhouses—a living bridge between two worlds.',
          summarySr: 'Ares-9 čuva hiljade semena sa Zemlje u zaštićenim kupolama — živi most između dva sveta.',
          epilogueZh: '一粒种子，藏着整颗星球的春天。',
          epiloguePinyin: 'Yī lì zhǒngzi, cángzhe zhěng kē xīngqiú de chūntiān.',
          epilogueEn: 'Inside a single seed sleeps the spring of an entire world.',
          epilogueSr: 'U jednom jedinom semenu spava proleće čitave planete.',
        },
      },
      {
        id: 'dlg_04_d',
        letter: 'D',
        emoji: '🔭',
        zh: '成为人类走向更深宇宙的静谧港口。',
        pinyin: 'Chéngwéi rénlèi zǒuxiàng gèng shēn yǔzhòu de jìngmì gǎngkǒu.',
        vuk: 'Čengvej renlej dzouśang geng šen judžou de đingmi gangkou.',
        en: 'Become a quiet harbor launching humanity toward deeper worlds.',
        sr: 'Neka postane tiha luka iz koje čovečanstvo kreće ka dubljem svemiru.',
        crewReplyZh: '火星是我们的第一个落脚点，星辰大海就在头顶！',
        crewReplyPinyin: 'Huǒxīng shì wǒmen de dì yī gè luòjiǎodiǎn, xīngchén dàhǎi jiù zài tóudǐng!',
        crewReplyEn: 'Mars is our first harbor—and the ocean of stars shines right above us!',
        crewReplySr: 'Mars je naša prva luka — a more zvezda sija pravo iznad nas!',
        createdChapter: {
          id: 'ch_04_d_beacon',
          dialogueId: 'dlg_04_council',
          branchLetter: 'D',
          chapterCode: 'CHAPTER IV-D',
          titleZh: '星海前哨',
          titlePinyin: 'Xīnghǎi qiánshào',
          titleEn: 'Harbor to the Stars',
          titleSr: 'Luka ka Zvezdama',
          toneLabel: 'Frontier Harbor',
          summaryEn: 'Ares-9’s beacon lights the crater floor for generations of future explorers bound for the outer planets.',
          summarySr: 'Svetionik stanice Ares-9 osvetljava krater budućim generacijama istraživača na putu ka dalekim svetovima.',
          epilogueZh: '今晚看火星日落，明日启程星海。',
          epiloguePinyin: 'Jīnwǎn kàn Huǒxīng rìluò, míngrì qǐchéng xīnghǎi.',
          epilogueEn: 'Tonight we watch Mars’s blue sunset; tomorrow we sail the stars.',
          epilogueSr: 'Večeras gledamo plavi zalazak Marsa, a sutra plovimo ka zvezdama.',
        },
      },
    ],
  },

  {
    id: 'dlg_05_psych_loneliness',
    order: 5,
    unlockAtLevel: 1,
    crewClassId: 'counselor',
    settingEn: 'Ares-9 Quiet Lounge · Mars Loneliness & Apathy Counseling',
    settingSr: 'Mirni Salon Ares-9 · Savetovanje: Usamljenost i Apatija na Marsu',
    titleEn: 'Healing Mars Loneliness & Apathy',
    titleSr: 'Prevazilaženje Usamljenosti i Apatije',
    titleZh: '与林心理官对话：走出孤独与冷漠',
    crewLineEmoji: '🧠',
    crewLineZh: '总指挥，火星很安静，人很容易感到孤独和累。你心里难过时，想听哪一种智慧？',
    crewLinePinyin: 'Zǒngzhǐhuī, Huǒxīng hěn ānjìng, rén hěn róngyì gǎndào gūdú hé lèi. Nǐ xīnlǐ nánguò shí, xiǎng tīng nǎ yī zhǒng zhìhuì?',
    crewLineVuk: 'Dzungdžihuej, Huośing hen anđing, ren hen rungi gandao gudu he lej. Ni śinli nanguo ši, śang ting na i džung džihuej?',
    crewLineEn: 'Chief Commander, Mars is very quiet—it is easy to feel lonely or apathetic. When your heart feels heavy, which wisdom anchor shall we practice?',
    crewLineSr: 'Glavni Komandante, Mars je veoma tih i lako se javljaju usamljenost i apatija. Kada ti je teško, na koju mudrost želiš da se oslonimo?',
    keyWords: [
      { emoji: '🧠', zh: '心理官', pinyin: 'xīnlǐguān', vuk: 'śinliguan', sr: 'psiholog', en: 'psychologist' },
      { emoji: '🌒', zh: '孤独', pinyin: 'gūdú', vuk: 'gudu', sr: 'usamljenost', en: 'loneliness' },
      { emoji: '😔', zh: '难过', pinyin: 'nánguò', vuk: 'nanguo', sr: 'tužan / teško', en: 'sad / heavy-hearted' },
      { emoji: '✨', zh: '智慧', pinyin: 'zhìhuì', vuk: 'džihuej', sr: 'mudrost', en: 'wisdom' },
    ],
    choices: [
      {
        id: 'dlg_05_a',
        letter: 'A',
        emoji: '🏛️',
        zh: '听斯多葛哲学：管好自己的心。',
        pinyin: 'Tīng Sīduōgé zhéxué: guǎnhǎo zìjǐ de xīn.',
        vuk: 'Ting Siduoge džeśue: guanhao dziđi de śin.',
        en: 'Stoic Philosophy: Master what lives inside your own mind.',
        sr: 'Stoička filozofija: Ovladaj onim što je u tvom umu.',
        crewReplyZh: '马可·奥勒留说：“你掌控着自己的心灵，而非外界的境遇。”——认知心理学也证明，重塑想法就能战胜孤独。',
        crewReplyPinyin: 'Mǎkě Àolèliú shuō: "Nǐ zhǎngkòngzhe zìjǐ de xīnlíng, ér fēi wàijiè de jìngyù."',
        crewReplyEn: 'Marcus Aurelius wrote: “You have power over your mind—not outside events. Realize this, and you will find strength.” In CBT psychology, reframing solitude turns isolation into quiet inner sovereignty.',
        crewReplySr: 'Marko Aurelije kaže: „Imaš vlast nad svojim umom, a ne nad spoljnim događajima. Shvati to i naći ćeš snagu.” Kognitivna psihologija potvrđuje da promena ugla gledanja pobeđuje usamljenost.',
        createdChapter: {
          id: 'ch_05_a_stoic_citadel',
          dialogueId: 'dlg_05_psych_loneliness',
          branchLetter: 'A',
          chapterCode: 'CHAPTER V-A',
          titleZh: '内心城堡',
          titlePinyin: 'Nèixīn chéngbǎo',
          titleEn: 'The Inner Citadel on Mars',
          titleSr: 'Unutrašnja Tvrđava na Marsu',
          toneLabel: 'Stoic · CBT',
          summaryEn: 'Dr. Sofia Lin leads nightly Stoic cognitive-reframing sessions, teaching the crew that Martian silence is not emptiness—it is space for mental clarity.',
          summarySr: 'Dr. Sofia Lin vodi večernje stoičke i KBT seanse, učeći posadu da tišina Marsa nije praznina već prostor za bistrinu uma.',
          epilogueZh: '心静如水，红沙之外亦有安宁。',
          epiloguePinyin: 'Xīn jìng rú shuǐ, hóngshā zhī wài yì yǒu ānníng.',
          epilogueEn: 'When the mind is still like water, peace lives even beyond the red desert.',
          epilogueSr: 'Kada je um miran poput vode, spokoj živi i usred crvene pustinje.',
        },
      },
      {
        id: 'dlg_05_b',
        letter: 'B',
        emoji: '📜',
        zh: '听孔子智慧：有礼有序，不孤单。',
        pinyin: 'Tīng Kǒngzǐ zhìhuì: yǒulǐ yǒuxù, bù gūdān.',
        vuk: 'Ting Kungdzi džihuej: jouli jouśu, bu gudan.',
        en: 'Confucius: Daily ritual and virtue keep us never truly alone.',
        sr: 'Konfučije: Svakodnevni red i vrlina čuvaju nas od usamljenosti.',
        crewReplyZh: '孔子说：“德不孤，必有邻。”每天好好泡茶、问候伙伴，行为激活心理学告诉我们，小仪式能治愈冷漠。',
        crewReplyPinyin: 'Kǒngzǐ shuō: "Dé bù gū, bì yǒu lín."',
        crewReplyEn: 'Confucius taught: “Virtue is never left to stand alone; it will always have neighbors” (Analects 4.25). Behavioral activation psychology confirms that small daily rituals dissolve apathy.',
        crewReplySr: 'Konfučije uči: „Vrlina nikada nije usamljena — ona uvek ima susede” (Razgovori 4.25). Bihejvioralna psihologija potvrđuje da mali dnevni rituali razbijaju apatiju.',
        createdChapter: {
          id: 'ch_05_b_confucius_ritual',
          dialogueId: 'dlg_05_psych_loneliness',
          branchLetter: 'B',
          chapterCode: 'CHAPTER V-B',
          titleZh: '德不孤，必有邻',
          titlePinyin: 'Dé bù gū, bì yǒu lín',
          titleEn: 'Virtue Never Stands Alone',
          titleSr: 'Vrlina Nikada Nije Sama',
          toneLabel: 'Confucian · Ritual',
          summaryEn: 'Ares-9 adopts gentle Confucian morning greetings and tea rituals—dissolving monotony and building warm fellowship across the station.',
          summarySr: 'Stanica Ares-9 uvodi mirne Konfučijeve jutarnje pozdrave i rituale čaja koji brišu monotoniju i zbližavaju posadu.',
          epilogueZh: '每日一小礼，心与心便不再遥远。',
          epiloguePinyin: 'Měirì yī xiǎo lǐ, xīn yǔ xīn biàn bù zài yáoyuǎn.',
          epilogueEn: 'One small daily ritual brings distant hearts close together.',
          epilogueSr: 'Jedan mali dnevni ritual spaja i najudaljenija srca.',
        },
      },
      {
        id: 'dlg_05_c',
        letter: 'C',
        emoji: '🕯️',
        zh: '听犹太智慧：这一切也会过去。',
        pinyin: 'Tīng Yóutài zhìhuì: zhè yīqiè yě huì guòqù.',
        vuk: 'Ting Joutai džihuej: dže iće je huej guoću.',
        en: 'Jewish Wisdom: “This too shall pass” — light conquers darkness.',
        sr: 'Jevrejska mudrost: „I ovo će proći” — mala svetlost pobeđuje tamu.',
        crewReplyZh: '犹太箴言说：“גם זה יעבור — 这也会过去”，又说：“一点微光，能驱散大片黑暗。”不要小看你今天的坚持！',
        crewReplyPinyin: 'Yóutài zhēnyán shuō: "Zhè yě huì guòqù", "Yīdiǎn wēiguāng, néng qūsàn dàpiàn hēi’àn."',
        crewReplyEn: 'Jewish wisdom reminds us: “Gam Zeh Ya’avor — This too shall pass,” and from the Tanya: “A little bit of light pushes away a great deal of darkness.” Never underestimate one quiet act of courage today.',
        crewReplySr: 'Jevrejska mudrost podseća: „Gam Ze Ja’avor — I ovo će proći” i „Malo svetlosti rasteruje mnogo tame.” Nikad ne potcenjuj jedan tihi čin hrabrosti danas.',
        createdChapter: {
          id: 'ch_05_c_jewish_light',
          dialogueId: 'dlg_05_psych_loneliness',
          branchLetter: 'C',
          chapterCode: 'CHAPTER V-C',
          titleZh: '一点微光',
          titlePinyin: 'Yīdiǎn wēiguāng',
          titleEn: 'A Little Light in the Martian Dark',
          titleSr: 'Malo Svetlosti u Marsovskoj Tami',
          toneLabel: 'Jewish Wisdom',
          summaryEn: 'Whenever a crewmate feels weighed down by dark Martian weeks, Dr. Sofia Lin lights a small table lamp—remembering that one spark outshines vast darkness.',
          summarySr: 'Kad god nekoga pritisne teška marsovska sedmica, Dr. Sofia pali malu lampu — podsećajući da jedna iskra pobeđuje tamu.',
          epilogueZh: '哪怕一盏小灯，也能照亮整个长夜。',
          epiloguePinyin: 'Nǎpà yī zhǎn xiǎodēng, yě néng zhàoliàng zhěnggè chángyè.',
          epilogueEn: 'Even a single small lamp can illuminate an entire long night.',
          epilogueSr: 'Čak i jedna mala svetiljka može obasjati čitavu dugu noć.',
        },
      },
      {
        id: 'dlg_05_d',
        letter: 'D',
        emoji: '🧭',
        zh: '听意义心理学：找到每天的意义。',
        pinyin: 'Tīng yìyì xīnlǐxué: zhǎodào měitiān de yìyì.',
        vuk: 'Ting ii śinliśue: džaodao mejtjen de ii.',
        en: 'Logotherapy (Viktor Frankl): Find meaning in today’s task.',
        sr: 'Logoterapija (Viktor Frankl): Pronađi smisao u današnjem zadatku.',
        crewReplyZh: '心理学家维克多·弗兰克尔说：“在刺激与回应之间，存在一片自由的空间。”给每一天一个意义，冷漠就会消失。',
        crewReplyPinyin: 'Fúlánkè’ěr shuō: "Zài cìjī yǔ huíyìng zhījiān, cúnzài yī piàn zìyóu de kōngjiān."',
        crewReplyEn: 'Psychiatrist Viktor Frankl wrote: “Between stimulus and response there is a space. In that space is our power to choose our response.” Apathy fades the moment we choose why our work matters.',
        crewReplySr: 'Psihijatar Viktor Frankl piše: „Između podražaja i odgovora postoji prostor — u njemu je naša sloboda izbora.” Apatija nestaje čim izaberemo smisao svog rada.',
        createdChapter: {
          id: 'ch_05_d_frankl_meaning',
          dialogueId: 'dlg_05_psych_loneliness',
          branchLetter: 'D',
          chapterCode: 'CHAPTER V-D',
          titleZh: '意义之锚',
          titlePinyin: 'Yìyì zhī máo',
          titleEn: 'Anchor of Meaning on Mars',
          titleSr: 'Sidro Smisla na Marsu',
          toneLabel: 'Logotherapy',
          summaryEn: 'Inspired by Viktor Frankl, every crew member writes one clear purpose each morning on the galley board—turning survival into meaningful vocation.',
          summarySr: 'Po uzoru na Viktora Frankla, svaki član posade svakog jutra upisuje jednu jasnu svrhu dana — pretvarajući preživljavanje u poziv.',
          epilogueZh: '心中有为何而生，便能承受任何境遇。',
          epiloguePinyin: 'Xīnzhōng yǒu wèihé ér shēng, biàn néng chéngshòu rènhé jìngyù.',
          epilogueEn: 'Whoever has a “why” to live can bear almost any “how”.',
          epilogueSr: 'Onaj ko zna „zašto” živi, može podneti gotovo svako „kako”.',
        },
      },
    ],
  },

  {
    id: 'dlg_06_psych_disorientation',
    order: 6,
    unlockAtLevel: 3,
    crewClassId: 'counselor',
    settingEn: 'Ares-9 Observation Bay · Mars Disorientation & Homesickness',
    settingSr: 'Osmatrački Salon · Dezorijentacija i Nostalgija za Zemljom',
    titleEn: 'Overcoming Disorientation & Homesickness',
    titleSr: 'Dezorijentacija i Čežnja za Zemljom',
    titleZh: '与林心理官对话：安住当下，不迷茫',
    crewLineEmoji: '🌌',
    crewLineZh: '看窗外没有蓝天和大海，船员有时会迷茫、想家。总指挥，我们怎么帮助大家？',
    crewLinePinyin: 'Kàn chuāngwài méiyǒu lántiān hé dàhǎi, chuányuán yǒushí huì mímáng, xiǎngjiā. Zǒngzhǐhuī, wǒmen zěnme bāngzhù dàjiā?',
    crewLineVuk: 'Kan čuangvai mejjou lantjen he dahai, čuanjuan jouši huej mimang, śangđa. Dzungdžihuej, vomen dzenme bangdžu dađa?',
    crewLineEn: 'Seeing no blue ocean outside sometimes causes spatial disorientation and homesickness. Chief Commander, how shall we ground the crew?',
    crewLineSr: 'Bez plavog neba i mora napolju, posada ponekad oseća dezorijentaciju i čežnju za Zemljom. Kako da ih umirimo?',
    keyWords: [
      { emoji: '😵‍💫', zh: '迷茫', pinyin: 'mímáng', vuk: 'mimang', sr: 'zbunjenost / dezorijentacija', en: 'disorientation / lost' },
      { emoji: '🏡', zh: '想家', pinyin: 'xiǎngjiā', vuk: 'śangđa', sr: 'nedostaje kuća', en: 'homesick' },
      { emoji: '🤝', zh: '帮助', pinyin: 'bāngzhù', vuk: 'bangdžu', sr: 'pomoći', en: 'help' },
      { emoji: '🧘', zh: '当下', pinyin: 'dāngxià', vuk: 'dangśa', sr: 'sadašnji trenutak', en: 'present moment' },
    ],
    choices: [
      {
        id: 'dlg_06_a',
        letter: 'A',
        emoji: '🌬️',
        zh: '先慢慢呼吸，用五感回到现在。',
        pinyin: 'Xiān mànmàn hūxī, yòng wǔgǎn huídào xiànzài.',
        vuk: 'Śjen manman huśi, jung vugan huejdao śjendzai.',
        en: 'Breathe slowly and use somatic 5-sense grounding right now.',
        sr: 'Polako diši i vrati se u sadašnji trenutak tehnikom 5 čula.',
        crewReplyZh: '非常专业！塞涅卡说：“我们受苦于想象多于现实。”感受脚下的地板、手中的热杯，大脑立刻找回方向感。',
        crewReplyPinyin: 'Sāinièkǎ shuō: "Wǒmen shòukǔ yú xiǎngxiàng duō yú xiànshí."',
        crewReplyEn: 'Clinically spot-on! Seneca wrote: “We suffer more often in imagination than in reality.” Feeling your feet on the deck and a warm cup in your hands instantly resets spatial disorientation.',
        crewReplySr: 'Klinički besprekorno! Seneka kaže: „Češće patimo u mašti nego u stvarnosti.” Osećaj tla pod stopalima i tople šolje u rukama odmah vraća ravnotežu i orijentaciju.',
        createdChapter: {
          id: 'ch_06_a_somatic_ground',
          dialogueId: 'dlg_06_psych_disorientation',
          branchLetter: 'A',
          chapterCode: 'CHAPTER VI-A',
          titleZh: '呼吸归位',
          titlePinyin: 'Hūxī guīwèi',
          titleEn: 'Grounded Breath Beneath a Red Sky',
          titleSr: 'Uzemljeni Dah pod Crvenim Nebom',
          toneLabel: 'Somatic · Seneca',
          summaryEn: 'Dr. Sofia teaches the 5-4-3-2-1 grounding protocol before every EVA, eliminating vertigo and keeping every officer steady.',
          summarySr: 'Dr. Sofia uvodi 5-4-3-2-1 tehniku uzemljenja pred svaki izlazak, uklanjajući vrtoglavicu i nemir.',
          epilogueZh: '一呼一吸之间，心就落回了地面。',
          epiloguePinyin: 'Yī hū yī xī zhījiān, xīn jiù luòhuí le dìmiàn.',
          epilogueEn: 'Between one calm breath and the next, the mind returns to solid ground.',
          epilogueSr: 'Između jednog mirnog udaha i izdaha, um se vraća na čvrsto tlo.',
        },
      },
      {
        id: 'dlg_06_b',
        letter: 'B',
        emoji: '🙏',
        zh: '每天说一件值得感恩的小事。',
        pinyin: 'Měitiān shuō yī jiàn zhídé gǎn’ēn de xiǎoshì.',
        vuk: 'Mejtjen šuo i đjen džide ganen de śaoši.',
        en: 'Share one small gratitude every evening (Pirkei Avot 4:1).',
        sr: 'Svake večeri podeli jednu stvar na kojoj si zahvalan (Pirkej Avot 4:1).',
        crewReplyZh: '犹太《先贤伦理》说：“איזהו עשיר? השמח בחלקו — 谁是富有的人？知足常乐的人。”积极心理学证明感恩是最好的抗抑郁药。',
        crewReplyPinyin: 'Yóutài zhìhuì shuō: "Shéi shì fùyǒu de rén? Zhīzú chánglè de rén."',
        crewReplyEn: 'Pirkei Avot 4:1 asks: “Who is rich? One who rejoices in their portion” (איזהו עשיר? השמח בחלקו). Positive psychology shows daily gratitude rewires homesickness into quiet joy.',
        crewReplySr: 'Pirkej Avot 4:1 pita: „Ko je bogat? Onaj ko se raduje onome što ima.” Pozitivna psihologija dokazuje da svakodnevna zahvalnost pretvara nostalgiju u radost.',
        createdChapter: {
          id: 'ch_06_b_gratitude_table',
          dialogueId: 'dlg_06_psych_disorientation',
          branchLetter: 'B',
          chapterCode: 'CHAPTER VI-B',
          titleZh: '知足常乐',
          titlePinyin: 'Zhīzú chánglè',
          titleEn: 'The Evening Gratitude Table',
          titleSr: 'Večernji Sto Zahvalnosti',
          toneLabel: 'Pirkei Avot · PosPsych',
          summaryEn: 'At sunset, each crew member names one gift—warm soup, a green tomato leaf, or a friend’s laugh—turning homesickness into abundance.',
          summarySr: 'U sumrak svaki član posade imenuje po jedan dar dana — toplu supu, list u stakleniku ili osmeh prijatelja.',
          epilogueZh: '感恩之心，让亿万公里外也有温暖。',
          epiloguePinyin: 'Gǎn’ēn zhī xīn, ràng yìwàn gōnglǐ wài yě yǒu wēnnuǎn.',
          epilogueEn: 'A grateful heart carries warmth across millions of kilometers.',
          epilogueSr: 'Zahvalno srce nosi toplinu preko miliona kilometara.',
        },
      },
      {
        id: 'dlg_06_c',
        letter: 'C',
        emoji: '👂',
        zh: '多听彼此说话，不独自憋在心里。',
        pinyin: 'Duō tīng bǐcǐ shuōhuà, bù dúzì biē zài xīnlǐ.',
        vuk: 'Duo ting bici šuohua, bu dudzi bje dzai śinli.',
        en: 'Listen deeply to one another so nobody hides pain alone.',
        sr: 'Pažljivo slušajmo jedni druge da niko ne nosi teret sam.',
        crewReplyZh: '人本主义心理学家卡尔·罗杰斯说：“被真正倾听，本身就是治愈。”孔子也说：“己所不欲，勿施于人。”',
        crewReplyPinyin: 'Kǒngzǐ shuō: "Jǐ suǒ bù yù, wù shī yú rén."',
        crewReplyEn: 'Psychologist Carl Rogers taught that being deeply heard is itself healing—echoing Confucius’s empathy: “Do not impose on others what you yourself do not desire.”',
        crewReplySr: 'Psiholog Karl Rodžers uči da biti istinski saslušan već leči — u skladu sa Konfučijevom empatijom: „Ne čini drugome ono što ne želiš sebi.”',
        createdChapter: {
          id: 'ch_06_c_deep_listening',
          dialogueId: 'dlg_06_psych_disorientation',
          branchLetter: 'C',
          chapterCode: 'CHAPTER VI-C',
          titleZh: '真诚倾听',
          titlePinyin: 'Zhēnchéng qīngtīng',
          titleEn: 'The Listening Circle of Ares-9',
          titleSr: 'Krug Iskrenog Slušanja',
          toneLabel: 'Carl Rogers · Confucius',
          summaryEn: 'Weekly honest listening circles dissolve unspoken crew tension long before it can grow into conflict.',
          summarySr: 'Nedeljni krugovi iskrenog slušanja rastvaraju napetost među posadom pre nego što preraste u sukob.',
          epilogueZh: '有人倾听的地方，心就不会迷路。',
          epiloguePinyin: 'Yǒurén qīngtīng de dìfang, xīn jiù bù huì mílù.',
          epilogueEn: 'Where someone truly listens, the human heart never loses its way.',
          epilogueSr: 'Tamo gde neko iskreno sluša, ljudsko srce se nikada ne izgubi.',
        },
      },
      {
        id: 'dlg_06_d',
        letter: 'D',
        emoji: '👣',
        zh: '不看太远，只做好眼前的第一步。',
        pinyin: 'Bù kàn tài yuǎn, zhǐ zuòhǎo yǎnqián de dì yī bù.',
        vuk: 'Bu kan tai juan, dži dzuohao janćjen de di i bu.',
        en: 'Do not stare at the whole mountain—just take the very next step.',
        sr: 'Ne gledaj u celu planinu — učini samo prvi korak pred sobom.',
        crewReplyZh: '犹太《塔木德》说：“完成全部工作不是你的义务，但你也不可以放弃开始。”爱比克泰德也提醒我们专注当下可控的一步。',
        crewReplyPinyin: 'Tǎmùdé shuō: "Wánchéng quánbù gōngzuò bùshì nǐ de yìwù, dàn nǐ yě bù kěyǐ fàngqì kāishǐ."',
        crewReplyEn: 'Pirkei Avot 2:16 teaches: “It is not your duty to finish the work, yet neither are you free to desist from it”—and Epictetus reminds us to focus solely on the single step within our control.',
        crewReplySr: 'Pirkej Avot 2:16 uči: „Nije tvoja dužnost da završiš ceo posao, ali nemaš pravo ni da odustaneš od njega” — a Epiktet nas uči da se posvetimo samo jednom koraku koji je u našoj moći.',
        createdChapter: {
          id: 'ch_06_d_next_step',
          dialogueId: 'dlg_06_psych_disorientation',
          branchLetter: 'D',
          chapterCode: 'CHAPTER VI-D',
          titleZh: '脚下第一步',
          titlePinyin: 'Jiǎoxià dì yī bù',
          titleEn: 'The Power of One Small Step',
          titleSr: 'Snaga Jednog Malog Koraka',
          toneLabel: 'Talmud · Epictetus',
          summaryEn: 'Whenever Mars feels too vast, the crew breaks every daunting task into one calm, manageable 5-minute step.',
          summarySr: 'Kad god Mars deluje prevelik, posada svaki težak zadatak deli na jedan miran korak od pet minuta.',
          epilogueZh: '一步虽小，行之不辍，终达星辰。',
          epiloguePinyin: 'Yī bù suī xiǎo, xíngzhī bùchuò, zhōng dá xīngchén.',
          epilogueEn: 'Small as one step is, taken steadily it reaches the stars.',
          epilogueSr: 'Koliko god korak bio mali, ponavljan mirno vodi sve do zvezda.',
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
  { emoji: '😴', zh: '休眠舱', pinyin: 'xiūmiáncāng', vuk: 'śumjencang', sr: 'kapsula za hibernaciju', en: 'hibernation pod' },
  { emoji: '🌅', zh: '醒来', pinyin: 'xǐnglái', vuk: 'śinglai', sr: 'probuditi se', en: 'wake up' },
  { emoji: '🏠', zh: '房间', pinyin: 'fángjiān', vuk: 'fangđjen', sr: 'soba', en: 'room' },
  { emoji: '🌑', zh: '很黑', pinyin: 'hěn hēi', vuk: 'hen hej', sr: 'veoma mračno', en: 'very dark' },
  { emoji: '💧', zh: '口渴', pinyin: 'kǒukě', vuk: 'kouke', sr: 'žedan', en: 'thirsty' },
  { emoji: '🚰', zh: '饮水机', pinyin: 'yǐnshuǐjī', vuk: 'inšuejđi', sr: 'aparat za vodu', en: 'water dispenser' },
  { emoji: '🪟', zh: '窗边', pinyin: 'chuāngbiān', vuk: 'čuangbjen', sr: 'pored prozora', en: 'by the window' },
  { emoji: '🔴', zh: '红色', pinyin: 'hóngsè', vuk: 'hungse', sr: 'crvena boja', en: 'red color' },
  { emoji: '🏜️', zh: '沙漠', pinyin: 'shāmò', vuk: 'šamo', sr: 'pustinja', en: 'desert' },
  { emoji: '❓', zh: '哪里', pinyin: 'nǎlǐ', vuk: 'nali', sr: 'gde', en: 'where' },
  { emoji: '🔴', zh: '火星', pinyin: 'Huǒxīng', vuk: 'Huośing', sr: 'Mars', en: 'Mars' },
  { emoji: '🌅', zh: '清晨', pinyin: 'qīngchén', vuk: 'ćingčen', sr: 'rano jutro', en: 'early morning' },
  { emoji: '🥶', zh: '很冷', pinyin: 'hěn lěng', vuk: 'hen leng', sr: 'veoma hladno', en: 'very cold' },
  { emoji: '🌡️', zh: '温控器', pinyin: 'wēnkòngqì', vuk: 'venkungći', sr: 'termostat', en: 'thermostat' },
  { emoji: '🍽️', zh: '饿了', pinyin: 'è le', vuk: 'e le', sr: 'gladan', en: 'hungry' },
  { emoji: '🍳', zh: '厨房', pinyin: 'chúfáng', vuk: 'čufang', sr: 'kuhinja', en: 'kitchen / galley' },
  { emoji: '🔘', zh: '按钮', pinyin: 'ànniǔ', vuk: 'annju', sr: 'dugme', en: 'button' },
  { emoji: '💬', zh: '中文', pinyin: 'Zhōngwén', vuk: 'Džungven', sr: 'kineski jezik', en: 'Chinese' },
  { emoji: '⌚', zh: '手环', pinyin: 'shǒuhuán', vuk: 'šouhuan', sr: 'narukvica', en: 'wristband' },
  { emoji: '🩺', zh: '体检', pinyin: 'tǐjiǎn', vuk: 'tiđjen', sr: 'zdravstveni pregled', en: 'health checkup' },
  { emoji: '👥', zh: '船员', pinyin: 'chuányuán', vuk: 'čuanjuan', sr: 'posada / članovi posade', en: 'crew' },
  { emoji: '📊', zh: '仪表盘', pinyin: 'yíbiǎopán', vuk: 'ibjaopan', sr: 'kontrolna tabla', en: 'dashboard / panel' },
  { emoji: '🚨', zh: '警报', pinyin: 'jǐngbào', vuk: 'đingbao', sr: 'alarm / uzbuna', en: 'alert / alarm' },
  { emoji: '💨', zh: '氧气', pinyin: 'yǎngqì', vuk: 'jangći', sr: 'kiseonik', en: 'oxygen' },
  { emoji: '📉', zh: '不足', pinyin: 'bùzú', vuk: 'budzu', sr: 'nedovoljno', en: 'insufficient / low' },
  { emoji: '🌿', zh: '温室', pinyin: 'wēnshì', vuk: 'venši', sr: 'staklenik', en: 'greenhouse' },
  { emoji: '⚡', zh: '电力', pinyin: 'diànlì', vuk: 'djenli', sr: 'električna energija', en: 'power / electricity' },
  { emoji: '🌱', zh: '植物', pinyin: 'zhíwù', vuk: 'dživu', sr: 'biljke', en: 'plants' },
  { emoji: '🪴', zh: '土壤', pinyin: 'tǔrǎng', vuk: 'turang', sr: 'zemljište / tlo', en: 'soil' },
  { emoji: '🧊', zh: '冰块', pinyin: 'bīngkuài', vuk: 'bingkuai', sr: 'led / komadi leda', en: 'ice blocks' },
  { emoji: '💧', zh: '清水', pinyin: 'qīngshuǐ', vuk: 'ćingšuej', sr: 'čista voda', en: 'clean water' },
  { emoji: '🍅', zh: '番茄', pinyin: 'fānqié', vuk: 'fanće', sr: 'paradajz', en: 'tomatoes' },
  { emoji: '🌿', zh: '香草', pinyin: 'xiāngcǎo', vuk: 'śangcao', sr: 'začinsko bilje', en: 'herbs' },
  { emoji: '🌪️', zh: '沙尘暴', pinyin: 'shāchénbào', vuk: 'šačenbao', sr: 'peščana oluja', en: 'dust storm' },
  { emoji: '🚪', zh: '外门', pinyin: 'wàimén', vuk: 'vaimen', sr: 'spoljna vrata', en: 'outer hatch' },
  { emoji: '☀️', zh: '太阳能板', pinyin: 'tàiyángnéngbǎn', vuk: 'tajjangnengban', sr: 'solarni paneli', en: 'solar panels' },
  { emoji: '🔋', zh: '电量', pinyin: 'diànliàng', vuk: 'djenljang', sr: 'nivo baterije', en: 'battery level' },
  { emoji: '🪟', zh: '观察窗', pinyin: 'guāncháchuāng', vuk: 'guančačuang', sr: 'osmatrački prozor', en: 'observation window' },
  { emoji: '🛡️', zh: '外壳', pinyin: 'wàiké', vuk: 'vaike', sr: 'spoljni oklop', en: 'outer shell' },
  { emoji: '🟢', zh: '指标', pinyin: 'zhǐbiāo', vuk: 'džibjao', sr: 'pokazatelji', en: 'gauges / metrics' },
  { emoji: '❄️', zh: '解冻', pinyin: 'jiědòng', vuk: 'đjedung', sr: 'odmrzavanje / buđenje', en: 'thaw / wake sequence' },
  { emoji: '👀', zh: '眼睛', pinyin: 'yǎnjīng', vuk: 'janđing', sr: 'oči', en: 'eyes' },
  { emoji: '🤝', zh: '问候', pinyin: 'wènhòu', vuk: 'venhou', sr: 'pozdraviti', en: 'greet' },
  { emoji: '🍵', zh: '热茶', pinyin: 'rèchá', vuk: 'reča', sr: 'topao čaj', en: 'hot tea' },
  { emoji: '💪', zh: '体力', pinyin: 'tǐlì', vuk: 'tili', sr: 'fizička snaga', en: 'strength / stamina' },
  { emoji: '🚪', zh: '气闸', pinyin: 'qìzhá', vuk: 'ćidža', sr: 'vazdušna komora', en: 'airlock' },
  { emoji: '🔴', zh: '红土', pinyin: 'hóngtǔ', vuk: 'hungtu', sr: 'crveno tlo', en: 'red soil' },
  { emoji: '📡', zh: '天线', pinyin: 'tiānxiàn', vuk: 'tjenśjen', sr: 'antena', en: 'antenna' },
  { emoji: '⛰️', zh: '山脊', pinyin: 'shānjǐ', vuk: 'šanđi', sr: 'greben', en: 'ridge' },
  { emoji: '🛞', zh: '车辙', pinyin: 'chēzhé', vuk: 'čedže', sr: 'tragovi točkova', en: 'rover tracks' },
  { emoji: '💨', zh: '灰尘', pinyin: 'huīchén', vuk: 'huejčen', sr: 'prašina', en: 'dust' },
  { emoji: '🌅', zh: '日落', pinyin: 'rìluò', vuk: 'riluo', sr: 'zalazak sunca', en: 'sunset' },
  { emoji: '🌍', zh: '地球', pinyin: 'Dìqiú', vuk: 'Dićju', sr: 'Zemlja', en: 'Earth' },
  { emoji: '📶', zh: '信号', pinyin: 'xìnhào', vuk: 'śinhao', sr: 'signal', en: 'signal' },
  { emoji: '🏛️', zh: '基地', pinyin: 'jīdì', vuk: 'đidi', sr: 'baza / stanica', en: 'station / base' },
  { emoji: '📝', zh: '标题', pinyin: 'biāotí', vuk: 'bjaoti', sr: 'naslov', en: 'title' },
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
