/**
 * All editable website copy that is rendered by JavaScript.
 * Static copy (headings, contact cards, testimonials) lives in index.html.
 */
import jsspHall from '../assets/images/photos/jssp-hall.webp';
import akamMic from '../assets/images/photos/akam-mic.webp';
import artPainting from '../assets/images/photos/art-painting.webp';
import noteDinner from '../assets/images/notes/dinner.webp';
import noteSar from '../assets/images/notes/note-sar.webp';
import noteRoshan from '../assets/images/notes/note-roshan.webp';
import { LOOP_ICONS, PILLAR_ART } from './illustrations.js';

/** The seven life skills, in spectrum order (see SPECTRUM). */
export const SKILLS = [
  {
    name: 'Communication',
    meaning: 'Saying what you think clearly, and listening as well as you speak.',
  },
  {
    name: 'Creativity',
    meaning: 'Seeing more than one answer, and having the nerve to try a new one.',
  },
  { name: 'Critical thinking', meaning: 'Asking "how do we know?" before deciding what is true.' },
  {
    name: 'Emotional intelligence',
    meaning: "Naming feelings, yours and other people's, and handling them with care.",
  },
  { name: 'Problem-solving', meaning: 'Breaking a big puzzle into small, solvable steps.' },
  { name: 'Teamwork', meaning: 'Sharing the work, the credit and the mistakes.' },
  { name: 'Decision-making', meaning: 'Weighing the options, choosing, and owning the choice.' },
];

/** One colour per skill, red → violet. Used by the prism rays, labels and chips. */
export const SPECTRUM = [
  '#ff5a52',
  '#ff9a3c',
  '#ffd43b',
  '#4fd88a',
  '#3fb6f5',
  '#7a7cff',
  '#c06bff',
];

/** Short quotes shown on programme pages. Indexed from PROGRAMMES[].quotes. */
export const QUOTES = [
  { text: 'Best class, I ever attended.', by: 'Daksh, Class 5' },
  {
    text: 'I really felt like I was a seller! I wish I had 1 more class like this.',
    by: 'Akshara, Class 6',
  },
  { text: 'Today I learnt a great lesson for life.', by: 'Aaron, Class 9' },
  { text: 'It was great to have such a fun teacher.', by: 'Adheena, Class 8' },
  {
    text: 'She made it so exciting and we studied with fun. We had spooky stories!',
    by: 'A FunSkool ’26 scholar',
  },
  {
    text: 'Thank you for making class fun. Love you so much, sir.',
    by: 'A scholar, to Roshan Sir',
  },
];

/**
 * Programmes. `skills` and `quotes` are indexes into SKILLS and QUOTES.
 * `islandIcon` is a <symbol> id in index.html; `pageBackground`/`pageInk` colour the detail page.
 */
export const PROGRAMMES = [
  {
    shortName: 'JSSP',
    name: 'Junior Skill Seed Program',
    tagline: 'Plant the skills that grow for life.',
    description:
      'General awareness, life skills, activities and experiential learning. Children explore new concepts, build practical knowledge and gain confidence with real-life situations through interactive sessions, hands-on experiences and collaborative activities.',
    covers:
      'Interactive sessions, hands-on work and group activities that build practical knowledge, and the confidence to handle real-life situations.',
    highlights: ['General awareness', 'Life skills', 'Experiential learning', 'Group activities'],
    skills: [0, 2, 5],
    quotes: [0, 1],
    photo: {
      src: jsspHall,
      alt: 'A hall full of students in school uniform, listening during a session',
    },
    note: {
      src: noteDinner,
      alt: 'A plate of ragi roti, green gram, beans, egg, vegetables and curry',
    },
    islandIcon: 'o-seed',
    islandColor: '#7FD38E',
    color: '#3D7A20',
    pageBackground: 'linear-gradient(170deg,#BFE6FF 0%,#E4F8EA 60%,#FFF6DA 100%)',
    pageInk: '#0E2A1E',
  },
  {
    shortName: 'Akam',
    name: 'Akam',
    gloss: 'അകം · the self within',
    tagline: 'Discover who you are, and who you could be.',
    description:
      'A social initiative focused on self-discovery and life skills. Children discover their potential and build self-awareness early: communication, creativity, critical thinking, emotional intelligence, problem-solving, teamwork and decision-making.',
    covers:
      'Activities, interactive learning and practical challenges that help children discover their potential and grow confident, independent and responsible, learning far beyond the textbook.',
    highlights: [
      'Self-discovery',
      'Interactive learning',
      'Practical challenges',
      'Beyond the textbook',
    ],
    skills: [0, 1, 2, 3, 4, 5, 6],
    quotes: [2, 5],
    photo: { src: akamMic, alt: 'A child speaking into a microphone' },
    note: { src: noteSar, alt: 'A handwritten note in Malayalam' },
    islandIcon: 'o-comp',
    islandColor: '#B9A6FF',
    color: '#9211A7',
    pageBackground: 'linear-gradient(170deg,#2E2A6E 0%,#6B55B8 55%,#C79AD8 100%)',
    pageInk: '#F6F2FF',
  },
  {
    shortName: 'Art',
    name: 'The Art of Learning',
    tagline: 'Learn by doing. Make glorious mistakes.',
    description:
      'Creative, hands-on workshops built on art, crafts, group projects, creative challenges and practical experiences. Children experiment, make mistakes and collaborate, so learning stays enjoyable, meaningful and memorable.',
    covers:
      'Art, crafts, group projects and creative challenges where children learn by doing, exploring and experimenting, so learning becomes enjoyable, meaningful and memorable.',
    highlights: ['Art and crafts', 'Group projects', 'Creative challenges', 'Learning by doing'],
    skills: [1, 2, 4],
    quotes: [4, 3],
    photo: { src: artPainting, alt: 'A girl painting' },
    note: { src: noteRoshan, alt: 'A handwritten note in Malayalam to Roshan Sir' },
    islandIcon: 'o-kite',
    islandColor: '#FFB68A',
    color: '#C2410C',
    pageBackground: 'linear-gradient(170deg,#FF9A6B 0%,#FFD58A 50%,#9ED2FF 100%)',
    pageInk: '#2A1406',
  },
];

/** Who-we-are flip cards. */
export const PILLARS = [
  {
    name: 'Education',
    verb: 'Learn',
    color: '#1E6FD9',
    window: 'linear-gradient(160deg,#D6EEFF,#7DB8F5)',
    back: 'linear-gradient(160deg,#2E7FE0,#1B3F9E)',
    promise: 'Understand the world around you.',
    detail:
      'Structured programmes in life skills, creative arts and general awareness, so children know how things work and why.',
    list: ['General awareness', 'Everyday life skills', 'Tools for thinking'],
    art: PILLAR_ART.education,
  },
  {
    name: 'Creation',
    verb: 'Make',
    color: '#B93A16',
    window: 'linear-gradient(160deg,#FFE6CF,#FF9E7A)',
    back: 'linear-gradient(160deg,#F06A35,#A8301A)',
    promise: 'Turn ideas into real things.',
    detail:
      'Hands-on making where mistakes are part of the plan. Children build, paint and invent, then try again.',
    list: ['Art and crafts', 'Group projects', 'Creative challenges'],
    art: PILLAR_ART.creation,
  },
  {
    name: 'Exploration',
    verb: 'Discover',
    color: '#5A3FE0',
    window: 'linear-gradient(160deg,#ECE4FF,#A58BFF)',
    back: 'linear-gradient(160deg,#7A5BF0,#3A238F)',
    promise: 'Follow a question wherever it goes.',
    detail:
      'Experiential learning beyond the classroom. Children test ideas in real situations and find out who they are.',
    list: ['Real-world experiences', 'Interactive sessions', 'Self-discovery'],
    art: PILLAR_ART.exploration,
  },
];

/** The four-step learning loop. `summary` is the short version used on programme pages. */
export const LOOP_STEPS = [
  {
    title: 'Wonder',
    summary: 'Every session opens with a question worth chasing, not an answer to memorise.',
    text: 'Every session opens with a question worth chasing, not an answer to memorise. A puzzle, a mystery object or a "what if?" gets everyone leaning in.',
    points: [
      'A mystery object on the table',
      'A "what would happen if…?" question',
      'Everyone guesses before anyone explains',
    ],
    takeaway: 'Curiosity switches attention on.',
    color: '#C8322C',
    tint: '#FFE4DC',
    icon: LOOP_ICONS.wonder,
  },
  {
    title: 'Explore',
    summary:
      'Interactive sessions and real experiences turn big ideas into something children can touch.',
    text: 'Children investigate through interactive sessions and real experiences, so big ideas become something they can see, touch and test for themselves.',
    points: [
      'Hands-on activities and experiments',
      'Small-group discussion',
      'Real-life situations to work through',
    ],
    takeaway: 'Ideas stick when you discover them.',
    color: '#2F6FD0',
    tint: '#DDEBFF',
    icon: LOOP_ICONS.explore,
  },
  {
    title: 'Make',
    summary:
      'Art, crafts, group projects and creative challenges. Experiment, get it wrong, try again.',
    text: 'Art, crafts, group projects and creative challenges. Children experiment, get it wrong, adjust and try again until it works.',
    points: [
      'Build, draw or design something real',
      'Mistakes are part of the plan',
      'One project, the whole team',
    ],
    takeaway: 'Making turns understanding into confidence.',
    color: '#1A7A48',
    tint: '#DDF5E6',
    icon: LOOP_ICONS.make,
  },
  {
    title: 'Share',
    summary:
      'Children present, reflect and celebrate, building confidence one conversation at a time.',
    text: "Children present what they made and what they noticed, reflect on what worked, and cheer on each other's progress.",
    points: [
      'Show-and-tell to the group',
      'Reflection: what would I change?',
      'Celebrating every small win',
    ],
    takeaway: 'Speaking up builds self-belief.',
    color: '#6A4BE0',
    tint: '#EAE3FF',
    icon: LOOP_ICONS.share,
  },
];

/** "Good to know" answers on every programme page. */
export const FAQ = [
  {
    question: 'Who are the programmes for?',
    answer:
      'School children. Tell us your child’s age or class when you enquire, and we’ll tell you which programme fits best.',
  },
  {
    question: 'When and where are the sessions?',
    answer:
      'We share the upcoming batches, timings and venues when you enquire. Ask about the next one.',
  },
  {
    question: 'How much does it cost?',
    answer: 'We share the fees along with the batch details when you enquire.',
  },
  {
    question: 'How do I register?',
    answer:
      'Tap Enquire now, call +91 89215 65598, chat with us on WhatsApp, or message @scholaria_eduzone on Instagram.',
  },
];

/** Fact revealed by each of the seven hidden sparks, in page order. */
export const SPARK_FACTS = [
  'A fluffy cumulus cloud can hold around 500 tonnes of water, spread so thin that it floats.',
  'The sky is blue because air scatters short blue light far more than red light.',
  'Children who ask "why?" usually keep asking until they get a real explanation. Questions are how young minds collect data.',
  'Every time you learn something new, your brain builds and strengthens connections between neurons.',
  'A mistake that gets corrected is often remembered better than an answer you got right first time.',
  'Sunsets glow orange because the light crosses so much air that most of the blue is scattered away.',
  'Some starlight you see tonight left its star hundreds of years ago. You are looking into the past.',
];

/** Badges earned while exploring. */
export const BADGES = {
  cloud: { title: 'Badge: Cloud Chaser', text: 'You left the ground. Keep climbing.' },
  wind: { title: 'Badge: Wind Maker', text: 'You have moved a lot of sky today.' },
  owl: { title: 'Badge: Night Owl', text: 'You reached the stars. Questions welcome.' },
  star: { title: 'Badge: Star Scholar', text: 'All 7 sparks found. That is real curiosity.' },
};

/** Children's words that travel along the prism's light beam. */
export const BEAM_WORDS = [
  'best class',
  'so much fun',
  'a lesson for life',
  'I felt like a seller',
  'spooky stories',
  'such a fun teacher',
  'I understood',
  'thank you, sir',
  'love you so much',
  'one more class!',
];

/**
 * Symbols drifting faintly behind the hero headline.
 * style: 'serif' (italic accent font), 'sans' (body font), 'bold' (small heavy body font).
 */
export const IDEAS = [
  ['π', 'serif'],
  ['√x', 'serif'],
  ['∑', 'sans'],
  ['x²', 'serif'],
  ['∞', 'sans'],
  ['½', 'sans'],
  ['△', 'sans'],
  ['7 × 8', 'bold'],
  ['E = mc²', 'serif'],
  ['H₂O', 'sans'],
  ['⚛', 'sans'],
  ['DNA', 'bold'],
  ['A', 'serif'],
  ['അ', 'sans'],
  ['abc', 'serif'],
  ['Aa', 'sans'],
  ['♪', 'sans'],
  ['✎', 'sans'],
  ['✦', 'sans'],
  ['N ↑', 'bold'],
  ['why?', 'serif'],
  ['what if?', 'serif'],
  ['how?', 'serif'],
  ['?', 'serif'],
  ['!', 'serif'],
  ['idea', 'serif'],
];
