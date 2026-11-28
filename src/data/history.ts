export interface HistoryChapter {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  readMinutes: number;
  summary: string;
  paragraphs: string[];
  keyTakeaway: string;
}

export interface TimelineEra {
  id: string;
  period: string;
  name: string;
  region: string;
  writingTool: string;
  sampleWord: string;
  description: string;
  innovation: string;
}

export interface HistoricalSpecimen {
  id: string;
  title: string;
  year: string;
  sourceContext: string;
  cursiveExcerpt: string;
  hint: string;
  explanation: string;
}

export const HISTORY_CHAPTERS: HistoryChapter[] = [
  {
    id: 'why-cursive-exists',
    number: 'Chapter I',
    title: 'Why Cursive Exists: Ink, Speed, and Flow',
    subtitle: 'How physical writing tools shaped the way letters connect',
    readMinutes: 3,
    summary:
      'Cursive was not invented to look fancy—it was an engineering solution to write faster and cleaner with reed, quill, and dip pens.',
    paragraphs: [
      'The word "cursive" comes from the Medieval Latin word cursivus, rooted in currere, meaning "to run." Simply put, cursive is a running hand—writing in which the pen glides forward across the page rather than stopping and starting after every single letter.',
      'For more than a thousand years before ballpoint pens existed, writers used split reed pens, carved goose quills, and later metal dip nibs dipped into liquid ink. Every time a writer lifted a wet quill off parchment or paper and set it back down, two problems occurred: writing slowed dramatically, and fresh ink could pool into a messy blot.',
      'Joining letters into continuous strokes solved both problems at once. Keeping the nib in smooth motion reduced ink splatters, preserved delicate feather tips, and allowed clerks, scientists, and correspondents to record ideas nearly as quickly as they thought them.',
    ],
    keyTakeaway:
      'Cursive emerged as a practical technology: continuous movement prevented ink blots and increased writing speed.',
  },
  {
    id: 'evolution-of-script',
    number: 'Chapter II',
    title: 'From Roman Tablets to Modern Classrooms',
    subtitle: 'How handwriting standards changed across empires and centuries',
    readMinutes: 4,
    summary:
      'Every letterform you practice today carries echoes of Roman merchants, medieval monks, Renaissance scholars, and American penmanship teachers.',
    paragraphs: [
      'In ancient Rome, carved stone inscriptions used crisp, separate capital letters—what we still see on monuments today. Yet Roman merchants, soldiers, and letter-writers needed something far faster for wax tablets and papyrus. They developed Roman cursive, simplifying rigid capitals into quick, connected strokes.',
      'Centuries later, around 800 CE, the scholar Alcuin of York under Emperor Charlemagne standardized Carolingian minuscule—clear, rounded lowercase letters with generous spacing between words. During the Italian Renaissance, humanist scribes refined this clarity into a slightly slanted, swift script called cancellaresca, the direct ancestor of both modern italic type and flowing cursive.',
      'In the nineteenth and twentieth centuries, American educators formalized penmanship for schools and business offices. Ornate Spencerian script gave way to the brisk Palmer Method (1888), which emphasized whole-arm motion. Later, educators such as Charles Zaner and Elmer Bloser (and subsequently Donald Thurber with D’Nealian) simplified letterforms and organized letters into clear stroke families so Grade 1–3 students could learn legible cursive without undue hand strain.',
    ],
    keyTakeaway:
      'Zaner-Bloser cursive combines centuries of legibility research—retaining smooth joins while removing unnecessary flourishes.',
  },
  {
    id: 'writing-and-the-brain',
    number: 'Chapter III',
    title: 'How Handwriting Shapes Learning and Memory',
    subtitle: 'What neuroscience and educational psychology tell us about writing by hand',
    readMinutes: 3,
    summary:
      'Typing presses identical keys for every letter, whereas writing by hand creates a distinct movement signature in the brain for every letter and word.',
    paragraphs: [
      'When you type the letters a, b, and g on a keyboard, your finger performs essentially the same tapping motion on different buttons. When you write them by hand—especially in continuous cursive—your hand executes a unique geometric path for every letter and blends whole spelling patterns into connected motor sequences.',
      'Educational researchers and neuroscientists (including studies by Karin James, Audrey van der Meer, and Steve Graham) have observed that handwriting activates interconnected visual, motor, and language regions of the brain more broadly than passive viewing or typing. Linking the physical shape of a word to its sound and meaning strengthens spelling recall and reading recognition.',
      'Just as importantly, learning to write cursive trains your eyes to read cursive effortlessly. Without this skill, original historical documents—from the U.S. Declaration of Independence and ship logs to family letters and field journals—remain locked behind printed transcriptions.',
    ],
    keyTakeaway:
      'Practicing cursive connects hand movement, spelling structure, and primary-source reading literacy.',
  },
];

export const SCRIPT_TIMELINE: TimelineEra[] = [
  {
    id: 'roman-cursiva',
    period: '1st Century BCE – 5th Century CE',
    name: 'Roman Cursiva',
    region: 'Mediterranean & Roman Empire',
    writingTool: 'Bronze stylus on wax tablets; reed pen on papyrus',
    sampleWord: 'currere',
    description:
      'Everyday shorthand of Roman clerks, soldiers, and merchants—converting monumental stone capitals into rapid connected strokes.',
    innovation: 'Introduced the first continuous letter joins for everyday correspondence.',
  },
  {
    id: 'carolingian',
    period: 'c. 780 – 1150 CE',
    name: 'Carolingian Minuscule',
    region: 'Western Europe',
    writingTool: 'Broad-edge goose quill on parchment',
    sampleWord: 'manuscript',
    description:
      'Standardized across monasteries to make books universally legible, introducing consistent lowercase letter heights and clear word spacing.',
    innovation: 'Established clear ascenders, descenders, and spaces between words.',
  },
  {
    id: 'renaissance-italic',
    period: '15th – 16th Century',
    name: 'Renaissance Italic (Cancellaresca)',
    region: 'Florence, Venice & Rome',
    writingTool: 'Fine-cut quill pen on handmade rag paper',
    sampleWord: 'eloquent',
    description:
      'Created by Italian humanist scholars and papal secretaries, blending clarity with a gentle rightward slant and swift diagonal joins.',
    innovation: 'Direct ancestor of both slanted cursive and italic printing type.',
  },
  {
    id: 'spencerian-palmer',
    period: '1850 – 1930s',
    name: 'Spencerian & Palmer Method',
    region: 'United States',
    writingTool: 'Flexible steel dip nib & fountain pen',
    sampleWord: 'chronicle',
    description:
      'Spencerian admired shaded, nature-inspired curves; A. N. Palmer stripped away shading to teach rapid, tireless business penmanship using whole-arm rhythm.',
    innovation: 'Brought systematic penmanship drills to public schools nationwide.',
  },
  {
    id: 'zaner-bloser',
    period: '20th Century – Present',
    name: 'Zaner-Bloser & Modern Simplified Cursive',
    region: 'North America & International Schools',
    writingTool: 'Pencil, pen, and modern stylus',
    sampleWord: 'lantern',
    description:
      'Refined cursive into four transparent stroke families—undercurve, downcurve, overcurve, and slant—with minimal ornate loops for younger fine-motor learners.',
    innovation: 'Balanced developmental ergonomics with clean, readable continuous script.',
  },
];

export const HISTORICAL_SPECIMENS: HistoricalSpecimen[] = [
  {
    id: 'spec-1',
    title: 'Botanist’s Field Notebook Entry',
    year: 'c. 1848',
    sourceContext: 'Naturalists recorded plant discoveries in ink journals while traveling by foot and ship.',
    cursiveExcerpt: 'birch lantern',
    hint: 'Two concrete nature words—look closely at the tall loops of b, l, and h.',
    explanation:
      'Field naturalists relied on steady, upright-slanted cursive so labels on pressed plant specimens stayed readable a century later.',
  },
  {
    id: 'spec-2',
    title: 'Maritime Navigation Log',
    year: 'c. 1872',
    sourceContext: 'Harbor masters and ship captains logged daily bearing readings in bound ledgers.',
    cursiveExcerpt: 'calm harbor',
    hint: 'Two words: the first describes quiet water; the second has two top-exit joins (b-o and o-r).',
    explanation:
      'Notice how top-exit bridges from b and o stay near the midline so words remain crisp even when written swiftly.',
  },
  {
    id: 'spec-3',
    title: 'Cartographer’s Margin Note',
    year: 'c. 1894',
    sourceContext: 'Mapmakers hand-lettered geographic features along coastlines and mountain ranges.',
    cursiveExcerpt: 'meridian map',
    hint: 'An eight-letter geography term followed by a three-letter word.',
    explanation:
      'Consistent midline height makes long technical words like "meridian" effortless to scan on crowded charts.',
  },
  {
    id: 'spec-4',
    title: 'Archivist’s Ledger Heading',
    year: 'c. 1910',
    sourceContext: 'Library archivists cataloged original handwritten documents with disciplined script.',
    cursiveExcerpt: 'Clear script',
    hint: 'Starts with an uppercase connecting C followed by two words.',
    explanation:
      'Clean word spacing—about the width of one lowercase o—keeps multi-word entries legible across generations.',
  },
];
