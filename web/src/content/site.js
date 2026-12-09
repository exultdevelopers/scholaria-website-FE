// Site content, carried over from the original prototype (index.html).
// Placeholders are marked; real values still to come from the Scholaria team.

export const BRAND={name:'Scholaria Eduzone',wordmark:'scholaria',sub:'eduzone',tagline:'Building scholars of the future',pillars:['Education','Creation','Exploration'],
 hero:{word:'Curious?',q:'Every scholar begins with a question.',lead:'Scholaria Eduzone nurtures young minds through experiential learning, creative exploration and life skills, so the next generation can learn, grow and lead.'},
 about:{h:"We don't fill minds. We <em>open skies.</em>",lead:'An educational initiative shaping well-rounded young scholars through structured programmes in life skills, creative arts and general awareness.'},
 programmesLead:'Each programme blends structured learning with hands-on experiences that spark curiosity and build lasting skills.',
 skillsLead:'Akam and our other programmes build the skills that light the way.',
 contactLead:'Programme enquiries, registrations or collaborations: message us on Instagram, give us a call, or launch an enquiry. We respond quickly.'};
export const STATS=[{n:3,suf:'+',label:'Programmes',sub:'Each one a different way to learn'},{n:100,suf:'+',label:'Young scholars',sub:'And counting, every season'},{n:Infinity,suf:'',label:'Curiosity',sub:'The one thing we never run out of'}];
export const CONTACT=[
 {k:'call',label:'Call us',value:'+91 89215 65598',href:'tel:+918921565598',color:'#3DBE7A'},
 {k:'email',label:'Email',value:'Scholariaeduzone@gmail.com',href:'mailto:Scholariaeduzone@gmail.com',color:'#4FB3FF'},
 {k:'instagram',label:'Instagram',value:'@scholaria_eduzone',href:'https://www.instagram.com/scholaria_eduzone/',color:'#FF5E8A'},
 {k:'youtube',label:'YouTube',value:'@ScholariaEduzone',href:'https://www.youtube.com/@ScholariaEduzone',color:'#FF5E57'}];
export const STORIES=[ // placeholders until real quotes arrive
 {quote:"A parent's own words go here: one honest line about what changed for their child.",who:"Parent name · child's age · programme"},
 {quote:"A student's quote goes here, in their voice: the moment something clicked.",who:'Student first name · age · programme'},
 {quote:"A teacher or partner school's line goes here, about the difference they've seen.",who:'Name · role · school'}];
export const SESSION=[['Hook','A question to chase'],['Explore','Hands-on activity'],['Make','Build, draw or solve'],['Share','Reflect together']];
export const FAQ=[['Which ages is it for?','Age range to be added.'],['When and where are sessions?','Batch timings, mode and location to be added.'],['How do we register?','Tap Enquire now, call +91 89215 65598, or message @scholaria_eduzone on Instagram.']];
export const PROG=[
 {k:'JSSP',name:'Junior Skill Seed Program',obj:'o-seed',isl:'#7FD38E',c:'#2FAE6B',tag:'Plant the skills that grow for life.',
  desc:'General awareness, life skills, activities and experiential learning. Children explore new concepts, build practical knowledge and gain confidence with real-life situations through interactive sessions, hands-on experiences and collaborative activities.',
  bars:[['Awareness',4],['Life skills',5],['Confidence',4],['Teamwork',3]],wx:'linear-gradient(170deg,#BFE6FF 0%,#E4F8EA 60%,#FFF6DA 100%)',ink:'#0E2A1E'},
 {k:'Akam',name:'Akam',obj:'o-comp',isl:'#B9A6FF',c:'#7B5CFF',tag:'Discover who you are, and who you could be.',
  desc:'A social initiative focused on self-discovery and life skills. Children discover their potential and build self-awareness early: communication, creativity, critical thinking, emotional intelligence, problem-solving, teamwork and decision-making.',
  bars:[['Self-awareness',5],['Empathy',5],['Communication',4],['Decisions',4]],wx:'linear-gradient(170deg,#2E2A6E 0%,#6B55B8 55%,#C79AD8 100%)',ink:'#F6F2FF'},
 {k:'Art',name:'The Art of Learning',obj:'o-kite',isl:'#FFB68A',c:'#F0602E',tag:'Learn by doing. Make glorious mistakes.',
  desc:'Creative, hands-on workshops built on art, crafts, group projects, creative challenges and practical experiences. Children experiment, make mistakes and collaborate, so learning stays enjoyable, meaningful and memorable.',
  bars:[['Creativity',5],['Making',5],['Collaboration',4],['Problem-solving',3]],wx:'linear-gradient(170deg,#FF9A6B 0%,#FFD58A 50%,#9ED2FF 100%)',ink:'#2A1406'}];
export const LOOPX=[
 {c:'#E8453F',bg:'#FFE4DC',p:'Every session opens with a question worth chasing, not an answer to memorise. A puzzle, a mystery object or a "what if?" gets everyone leaning in.',l:['A mystery object on the table','A "what would happen if…?" question','Everyone guesses before anyone explains'],w:'Curiosity switches attention on.'},
 {c:'#2F6FD0',bg:'#DDEBFF',p:'Children investigate through interactive sessions and real experiences, so big ideas become something they can see, touch and test for themselves.',l:['Hands-on activities and experiments','Small-group discussion','Real-life situations to work through'],w:'Ideas stick when you discover them.'},
 {c:'#21945A',bg:'#DDF5E6',p:'Art, crafts, group projects and creative challenges. Children experiment, get it wrong, adjust and try again until it works.',l:['Build, draw or design something real','Mistakes are part of the plan','One project, the whole team'],w:'Making turns understanding into confidence.'},
 {c:'#6A4BE0',bg:'#EAE3FF',p:'Children present what they made and what they noticed, reflect on what worked, and cheer on each other\'s progress.',l:['Show-and-tell to the group','Reflection: what would I change?','Celebrating every small win'],w:'Speaking up builds self-belief.'}];
export const LOOP=[['Wonder','Every session opens with a question worth chasing, not an answer to memorise.','<circle cx="75" cy="50" r="40" fill="#FF5E57"/><ellipse cx="60" cy="34" rx="12" ry="8" fill="#fff" opacity=".35"/><text x="75" y="66" text-anchor="middle" font-family="Unbounded" font-weight="700" font-size="44" fill="#fff">?</text><path d="M75 90c-6 10 6 18 0 34" stroke="#0E1A3A" stroke-opacity=".5" stroke-width="2" fill="none"/>'],
 ['Explore','Interactive sessions and real experiences turn big ideas into something children can touch.','<circle cx="64" cy="56" r="32" fill="#fff" fill-opacity=".55" stroke="#3A73C9" stroke-width="10"/><path d="M88 80l30 30" stroke="#3A73C9" stroke-width="14" stroke-linecap="round"/><path d="M64 40l4.5 11.5L80 56l-11.5 4.5L64 72l-4.5-11.5L48 56l11.5-4.5z" fill="#FFC23D"/>'],
 ['Make','Art, crafts, group projects and creative challenges. Experiment, get it wrong, try again.','<rect x="30" y="84" width="90" height="30" rx="8" fill="#4FB3FF"/><rect x="42" y="52" width="52" height="30" rx="8" fill="#FF6A3D"/><rect x="64" y="20" width="40" height="30" rx="8" fill="#3DBE7A" transform="rotate(8 84 35)"/><rect x="30" y="84" width="90" height="8" rx="4" fill="#fff" opacity=".3"/>'],
 ['Share','Children present, reflect and celebrate, building confidence one conversation at a time.','<path d="M14 24h78a12 12 0 0 1 12 12v30a12 12 0 0 1-12 12H44l-18 16v-16H14A12 12 0 0 1 2 66V36a12 12 0 0 1 12-12z" fill="#7B5CFF"/><path d="M60 58h76a12 12 0 0 1 12 12v26a12 12 0 0 1-12 12h-8v14l-16-14H60a12 12 0 0 1-12-12V70a12 12 0 0 1 12-12z" fill="#FFE27A"/><circle cx="82" cy="84" r="4" fill="#0E1A3A"/><circle cx="98" cy="84" r="4" fill="#0E1A3A"/><circle cx="114" cy="84" r="4" fill="#0E1A3A"/>']];
export const SKILLS=[['Communication','Saying what you think clearly, and listening as well as you speak.',.15,.2],['Creativity','Seeing more than one answer, and having the nerve to try a new one.',.38,.08],['Critical thinking','Asking "how do we know?" before deciding what is true.',.58,.3],['Emotional intelligence','Naming feelings, yours and other people\'s, and handling them with care.',.85,.12],['Problem-solving','Breaking a big puzzle into small, solvable steps.',.24,.62],['Teamwork','Sharing the work, the credit and the mistakes.',.52,.74],['Decision-making','Weighing the options, choosing, and owning the choice.',.82,.6]];
export const EDGES=[[0,1],[1,2],[2,3],[0,4],[4,5],[5,6],[2,5],[3,6],[1,4]];
export const FACTS=['A fluffy cumulus cloud can hold around 500 tonnes of water, spread so thin that it floats.','The sky is blue because air scatters short blue light far more than red light.','Children who ask "why?" usually keep asking until they get a real explanation. Questions are how young minds collect data.','Every time you learn something new, your brain builds and strengthens connections between neurons.','A mistake that gets corrected is often remembered better than an answer you got right first time.','Sunsets glow orange because the light crosses so much air that most of the blue is scattered away.','Some starlight you see tonight left its star hundreds of years ago. You are looking into the past.'];

export const PILLARS=[
 {n:'Education',v:'Learn',c:'#1E6FD9',g:'linear-gradient(160deg,#D6EEFF,#7DB8F5)',gb:'linear-gradient(160deg,#2E7FE0,#1B3F9E)',pow:'Understand the world around you.',
  back:'Structured programmes in life skills, creative arts and general awareness, so children know how things work and why.',list:['General awareness','Everyday life skills','Tools for thinking'],
  art:'<ellipse cx="80" cy="104" rx="58" ry="8" fill="#fff" opacity=".5"/><path d="M80 42C62 32 40 32 22 38v56c18-6 40-6 58 4z" fill="#fff"/><path d="M80 42c18-10 40-10 58-4v56c-18-6-40-6-58 4z" fill="#EEF5FF"/><path d="M80 42v56" stroke="#1E4FB8" stroke-width="3"/><path d="M32 52c12-4 26-4 38 0M32 62c12-4 26-4 38 0M32 72c12-4 26-4 38 0M90 52c12-4 26-4 38 0M90 62c12-4 26-4 38 0" stroke="#9CC6F5" stroke-width="3" stroke-linecap="round"/><path d="M104 14l18-6 5 16-18 6z" fill="#fff"/><path d="M84 6l10-2 2 10-10 2z" fill="#fff" opacity=".7"/><path d="M136 22l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#FFE27A"/>'},
 {n:'Creation',v:'Make',c:'#D9461F',g:'linear-gradient(160deg,#FFE6CF,#FF9E7A)',gb:'linear-gradient(160deg,#F06A35,#A8301A)',pow:'Turn ideas into real things.',
  back:'Hands-on making where mistakes are part of the plan. Children build, paint and invent, then try again.',list:['Art and crafts','Group projects','Creative challenges'],
  art:'<ellipse cx="80" cy="104" rx="58" ry="8" fill="#fff" opacity=".5"/><circle cx="50" cy="80" r="22" fill="#FF5E8A"/><circle cx="80" cy="92" r="12" fill="#FFC23D"/><circle cx="34" cy="54" r="9" fill="#4FB3FF"/><circle cx="96" cy="70" r="6" fill="#3DBE7A"/><path d="M72 70L124 18" stroke="#7A4B2A" stroke-width="10" stroke-linecap="round"/><path d="M76 66l-6-6" stroke="#C9CED8" stroke-width="12"/><path d="M66 62c-8 0-16 8-16 20 10 0 18-6 20-14z" fill="#FF5E57"/><path d="M130 40l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#fff"/>'},
 {n:'Exploration',v:'Discover',c:'#5A3FE0',g:'linear-gradient(160deg,#ECE4FF,#A58BFF)',gb:'linear-gradient(160deg,#7A5BF0,#3A238F)',pow:'Follow a question wherever it goes.',
  back:'Experiential learning beyond the classroom. Children test ideas in real situations and find out who they are.',list:['Real-world experiences','Interactive sessions','Self-discovery'],
  art:'<ellipse cx="80" cy="104" rx="58" ry="8" fill="#fff" opacity=".5"/><circle cx="120" cy="32" r="14" fill="#FFC23D"/><ellipse cx="120" cy="32" rx="25" ry="6" fill="none" stroke="#fff" stroke-width="3" transform="rotate(-20 120 32)"/><path d="M62 70l-16 32M62 70l2 34M62 70l18 30" stroke="#fff" stroke-width="4" stroke-linecap="round"/><rect x="34" y="54" width="62" height="20" rx="7" fill="#fff" transform="rotate(-28 65 64)"/><rect x="88" y="38" width="16" height="24" rx="5" fill="#FF5E57" transform="rotate(-28 96 50)"/><circle cx="30" cy="24" r="2.5" fill="#fff"/><circle cx="52" cy="14" r="2" fill="#fff"/><circle cx="146" cy="66" r="2.5" fill="#fff"/>'}];
export const HOW=[['Show-and-tell rounds, group discussions and presenting projects.','Akam','JSSP'],['Open-ended art challenges where there is no single right answer.','The Art of Learning','Akam'],['Puzzles and "how do we know?" questions about everyday things.','Akam','JSSP'],['Feelings check-ins, role-play and reflection circles.','Akam'],['Real-life scenarios that children break down step by step.','Akam','JSSP'],['Group builds and projects where every role matters.','The Art of Learning','JSSP','Akam'],['Small choices with real outcomes, then a talk about what happened.','Akam']]; // per skill (same order as SKILLS): how it's practised, then programmes that build it
export const ALTS=[0,500,1200,2000,3500,5000,8000,12000],ALBL=['0 m','500 m','1.2 km','2 km','3.5 km','5 km','8 km','∞'];
export const STOPS=[['Dawn','#9FC7F0','#FCE3D2','#FFF1E8',.95],['Morning','#6FB2F2','#DFF1FF','#FFFFFF',.95],['Noon','#3E8EEA','#BFE3FF','#FFFFFF',.9],['Afternoon','#3A73C9','#F6E2B8','#FFF8EC',.85],['Golden hour','#4B5FA8','#F7B98B','#FFDCC4',.8],['Dusk','#2B2D6B','#C9789A','#E7B2CC',.55],['Twilight','#121436','#3B2C5E','#6E62A0',.28],['Night','#05060D','#0B0E1F','#2C2F52',.12]];
export const BADGES={cloud:['Badge: Cloud Chaser','You left the ground. Keep climbing.'],wind:['Badge: Wind Maker','You have moved a lot of sky today.'],owl:['Badge: Night Owl','You reached the stars. Questions welcome.'],star:['Badge: Star Scholar','All 7 sparks found. That is real curiosity.']};

/* Photos from the current scholariaeduzone.com, kept in /public/photos so the particle effect can read their colours.
   Swap in more as they arrive. */
export const SANITY='https://cdn.sanity.io/images/eca9himn/production/'; // original source
export const PHOTOS={
 crowd:'/photos/jssp-hall.webp',    // JSSP: hall full of smiling students
 mic:  '/photos/akam-mic.webp',     // Akam: child speaking into a mic
 paint:'/photos/art-painting.webp'}; // The Art of Learning: girl painting
/* One row per letter of "Curious?". When a letter is hovered it turns into a photo card.
   [photo, focus x (0–1 across the photo), focus y (0–1 down the photo), zoom (photo height ÷ card height), tilt in degrees] */
export const HERO_LETTERS=[
 ['crowd',.71,.57,3.2,-4], // C
 ['mic',  .36,.30,2.0, 3], // u
 ['crowd',.49,.70,3.2,-3], // r
 ['crowd',.585,.44,3.4,4], // i
 ['crowd',.22,.58,3.0,-3], // o
 ['crowd',.85,.82,3.0, 3], // u
 ['paint',.30,.42,1.15,-4], // s
 ['mic',  .40,.42,1.1, 5]]; // ?

/* Hero subtitle: "Every scholar begins with …" cycles through these */
/* The line under “Curious?”: …why every kid / parent / teacher / scholar loves Scholaria. */
export const HERO_WHO=['kid','parent','teacher','scholar'];

/* Background "field of ideas": what children learn, drifting across exercise-book paper.
   f = font: 'ser' (handwritten feel), 'sf' (clean), 'mono' (formula) */
export const IDEAS=[
 {t:'π',f:'ser'},{t:'√x',f:'ser'},{t:'∑',f:'sf'},{t:'x²',f:'ser'},{t:'∞',f:'sf'},{t:'½',f:'sf'},{t:'△',f:'sf'},{t:'7 × 8',f:'mono'},
 {t:'E = mc²',f:'ser'},{t:'H₂O',f:'sf'},{t:'⚛︎',f:'sf'},{t:'DNA',f:'mono'},
 {t:'A',f:'ser'},{t:'അ',f:'sf'},{t:'abc',f:'ser'},{t:'“ ”',f:'ser'},{t:'Aa',f:'sf'},
 {t:'♪',f:'sf'},{t:'✎',f:'sf'},{t:'✦',f:'sf'},{t:'N ↑',f:'mono'},
 {t:'why?',f:'ser'},{t:'what if?',f:'ser'},{t:'how?',f:'ser'},{t:'?',f:'ser'},{t:'!',f:'ser'},{t:'idea',f:'ser'}];

/* "Curio·us": the last letters of the hero word double as a link to the About us section */
export const HERO_US = { from: 5, to: 7, href: '#us', label: 'About us' };

/* Navigation in the Dynamic Island (top bar) */
export const NAV = [
 { href: '#stories', label: 'Their words' },
 { href: '#programmes', label: 'Programmes' },
 { href: '#us', label: 'About us' },
 { href: '#contact', label: 'Contact' }];
export const NAV_CTA = { href: '#contact', label: 'Enquire' };


/* ---------- "Their words": the answer to “Curious why everyone loves Scholaria?” ----------
   Notes from scholars, written out on screen one per scroll.
   kind 'text'  = a message from the class WhatsApp group, set in a handwriting font and written out word by word.
                  {heart} and {smile} are hand-drawn doodles (they stand in for the emojis the kids used).
   kind 'photo' = the child's real handwritten note. 'paper' is the same photo with the ink removed; the ink is
                  revealed along 'rows' (in image pixels: [x0, x1, top-left, bottom-left, top-right, bottom-right]),
                  so their own handwriting appears as if being written.
   Names are first names only. Quotes are the children's words, lightly tidied for typos. */
export const NOTES_HEAD = {
 kick: 'Curious? Here’s why.',
 h: 'Don’t take our word for it. <em>Take theirs.</em>',
};
export const NOTES = [
 { id: 'daksh', kind: 'text', paper: 'sticky', font: 'gochi', ink: '#1b3a9e', w: 380,
  text: 'Best class, I ever attended.',
  pull: 'Five words. No hesitation.', who: 'Daksh, Class 5', via: 'On the class WhatsApp group' },
 { id: 'akshara', kind: 'text', paper: 'lined', font: 'school', ink: '#1d2f8c', w: 560,
  text: "Today's class was very amazing and I loved it. This is the first time I am doing marketing. It was a new experience and I understood many things from this session. I was so excited to have my turn. My teacher Nina miss told what all things should be done. I really felt like I was a seller! I wish I had 1 more class like this. Thank you my teacher and my friends for this amazing class {heart}{heart}{heart}",
  pull: '“I really felt like I was a seller.”', who: 'Akshara, Class 6', via: 'After her first marketing session' },
 { id: 'sar', kind: 'photo', src: '/notes/note-sar.webp', paper: '/notes/note-sar-paper.webp', W: 1224, H: 645, w: 640, lang: 'ml',
  rows: [[40,1105,8,66,12,66],[30,995,60,124,62,118],[28,1198,108,178,92,160],[28,1145,168,230,172,234],[28,1210,220,284,215,275],[28,1218,276,334,272,330],[28,1060,330,388,330,385],[28,1172,378,432,370,425],[28,1090,428,492,428,490],[28,1065,490,552,488,550],[8,500,545,600,545,600]],
  original: 'സാറിന്റെ ക്ലാസ്സുകൾ എനിക്ക് ഒരുപാട് ഇഷ്ടപ്പെട്ടു. സാർ ഈ എടുത്തുതന്ന ക്ലാസ്സുകൾ എനിക്ക് കൂടുതൽ അറിവുകൾ നേടിത്തന്നു. സാർ എടുത്തുതരുന്ന ക്ലാസ്സുകൾ എനിക്ക് നന്നായി മനസ്സിലായി. എനിക്ക് ക്ലാസ്സുകളിൽ പങ്കെടുത്തതൊക്കെ വളരെ ഉപകാരമായി. സാറിനെ എനിക്ക് മുമ്പേ പരിചയമുണ്ട്. അതുകൊണ്ടാണ് ഞാൻ ഈ ക്ലാസ്സിന് join ചെയ്യാൻ കാരണം. Thank you sir',
  pull: '“I loved Sir’s classes so much. They gave me so much more to know, and I understood every one of them. I already knew Sir, and that’s the reason I joined. Thank you, sir.”',
  who: 'A scholar, in Malayalam', via: 'Handwritten · translated from Malayalam' },
 { id: 'aaron', kind: 'text', paper: 'card', font: 'caveat', ink: '#22232b', w: 560,
  text: "Today's class: I learnt to ask, take and use only the quantity I need. A right principle in life. There will barely be anything left for wasting. My parents always tell me, but when I heard this in class, I realised how little attention I paid to my dear parents' words… Today I learnt a great lesson for life. Thanks to Shalin Ma'am and the entire team Scholaria.",
  pull: '“Today I learnt a great lesson for life.”', who: 'Aaron, Class 9', via: 'On the class WhatsApp group' },
 { id: 'roshan', kind: 'photo', src: '/notes/note-roshan.webp', paper: '/notes/note-roshan-paper.webp', W: 1458, H: 650, w: 680, lang: 'ml',
  rows: [[12,1352,75,155,0,110],[27,1342,208,275,150,212],[12,1312,268,322,208,268],[12,1242,325,380,302,362],[12,1427,380,435,352,405],[12,1454,440,495,410,465],[12,1422,510,565,475,530],[12,182,585,635,580,630]],
  original: 'ഞങ്ങളുടെ സ്വന്തം Roshan സാറിന്. സർ, ഈ ഒരു മാസം ഞങ്ങളെ പഠിപ്പിച്ചതിന് ആദ്യം ഒരു വലിയ Thanks. ഇത്രേം അടിപൊളിയായിട്ട് ഞങ്ങൾക്ക് അറിവ് പകർന്ന് തന്നതിനും Thanks. സർ പഠിപ്പിച്ച ഓരോ കാര്യങ്ങളും എനിക്ക് മനസ്സിലായി. ഓരോ fun activities ഞങ്ങളെക്കൊണ്ട് ചെയ്യിപ്പിച്ച് class fun ആക്കിയതിനും Thanks. ഇത്രയും പറഞ്ഞുകൊണ്ട് നിറുത്തുന്നു. Love you so much sir.',
  pull: '“To our very own Roshan Sir: a big thanks for teaching us this month, for sharing knowledge in such an awesome way, and for making class fun. Love you so much, sir.”',
  who: 'A scholar, to Roshan Sir', via: 'Handwritten · translated from Malayalam' },
];
/* More notes, kept out of the page to keep it short. Move any of them into NOTES above to show it. */
export const NOTES_MORE = [
 { id: 'dinner', kind: 'text', paper: 'polaroid', font: 'caveat', ink: '#22232b', w: 400, photo: '/notes/dinner.webp', photoAlt: 'A plate of ragi roti, green gram, beans, egg, vegetables and curry',
  text: 'My dinner today… made extra nutritious after the Scholaria sessions {smile}',
  pull: 'The lesson didn’t stay in the classroom.', who: 'Aaron, Class 9', via: 'A photo sent to the class group that evening' },
 { id: 'spooky', kind: 'text', paper: 'torn', font: 'indie', ink: '#5a2a91', w: 540,
  text: "I enjoyed the class very much. It was the best class I have experienced till now. I wish I could have one more class with miss. She made it so exciting and we studied with fun. I hadn't had a class before with this much fun with knowledge. My teacher was very funny. We had spooky stories! Such a wonderful class {heart}",
  pull: '“Fun with knowledge.”', who: 'A FunSkool ’26 scholar', via: 'On the FunSkool ’26 group' },
 { id: 'adheena', kind: 'text', paper: 'grid', font: 'patrick', ink: '#0f6a5c', w: 500,
  text: "The class was good, I liked it very much. It was great to have such a fun teacher. I'm very happy to have her. I'm looking forward to her future classes. — Adheena",
  pull: '“It was great to have such a fun teacher.”', who: 'Adheena, Class 8', via: 'On the class WhatsApp group' },
];

/* ---------- Programmes: "why do they write like that?" ----------
   A beam of light (carrying the children's words) enters a prism and splits into seven colours:
   the seven life skills. Each programme lights up the skills it builds and its photo appears in that light.
   Programme wording follows scholariaeduzone.com/programmes; skills per programme follow each programme's own page. */
export const SPECTRUM = ['#ff5a52', '#ff9a3c', '#ffd43b', '#4fd88a', '#3fb6f5', '#7a7cff', '#c06bff']; // one colour per skill, in SKILLS order
export const BEAM_WORDS = ['best class', 'so much fun', 'a lesson for life', 'I felt like a seller', 'spooky stories', 'such a fun teacher', 'I understood', 'thank you, sir', 'love you so much', 'one more class!'];
export const PRISM_HEADS = [
 { kick: 'So why do they write like that?', h: 'Because a light <em>switched on.</em>', lead: 'Every child walks in with a question. What happens to it next is the part we design.' },
 { kick: 'One beam · seven colours', h: 'Curiosity goes in. <em>Life skills come out.</em>', lead: 'Like light through a prism, one curious mind opens into seven skills, colours a child carries for life.' },
];
export const PROGRAMMES = [
 { id: 'jssp', name: 'Junior Skill Seed Program', short: 'JSSP', photo: '/photos/jssp-hall.webp',
  tagline: 'General awareness, life skills, activities and experiential learning.',
  desc: 'Interactive sessions, hands-on work and group activities that build practical knowledge, and the confidence to handle real-life situations.',
  skills: [0, 2, 5], note: 'where skills take root', doodle: 'sprout' },
 { id: 'akam', name: 'Akam', gloss: 'അകം · the self within', photo: '/photos/akam-mic.webp',
  tagline: 'A social initiative for self-discovery and life skills.',
  desc: 'Activities, interactive learning and practical challenges that help children discover their potential and grow confident, independent and responsible, learning far beyond the textbook.',
  skills: [0, 1, 2, 3, 4, 5, 6], note: 'finding the self within', doodle: 'heart' },
 { id: 'art', name: 'The Art of Learning', photo: '/photos/art-painting.webp',
  tagline: 'Creative, hands-on workshops.',
  desc: 'Art, crafts, group projects and creative challenges where children learn by doing, exploring and experimenting, so learning becomes enjoyable, meaningful and memorable.',
  skills: [1, 2, 4], note: 'learning by making!', doodle: 'brush' },
];

/* ---------- About us: a sunrise over the logo ----------
   Facts from scholariaeduzone.com ("Who We Are", the stats block and the tagline). Nothing else is claimed. */
export const ABOUT = [
 { kick: 'About us · who we are', h: 'We don’t fill minds. <em>We open skies.</em>',
  lead: 'Scholaria Eduzone is an educational initiative shaping well-rounded young scholars. Structured programmes in life skills, creative arts and general awareness, in places where children discover, explore and thrive.' },
 { kick: 'What we stand for', h: 'Education. Creation. <em>Exploration.</em>',
  pillars: [['Learn', 'Education', 'Understand the world around you.'], ['Make', 'Creation', 'Turn ideas into real things.'], ['Discover', 'Exploration', 'Follow a question wherever it goes.']] },
 { kick: 'So far', h: 'Building scholars <em>of the future.</em>',
  stats: [['3+', 'Programmes'], ['100+', 'Young scholars'], ['∞', 'Curiosity']], cta: 'Get in touch' },
];
/* the programmes scrapbook: its cover */
export const SCRAPBOOK = { title: 'Our programmes', sub: 'a scrapbook by Scholaria Eduzone', count: '3 chapters' };

/* ---------- Contact: send Scholaria a postcard ----------
   The postcard is delivered by FormSubmit (free form-to-email service, formsubmit.co) to POSTCARD_TO.
   The very first postcard triggers a one-time activation email to that address; after activating, every
   postcard arrives as an email. If the service can't be reached, the visitor can email it instead. */
export const CONTACT_HEAD = { kick: 'Contact', h: 'What will you <em>wonder</em> about next?', lead: BRAND.contactLead };
export const POSTCARD = {
 dear: 'Dear Scholaria,',
 placeholder: 'Write your question here… which programme, which age, anything at all.',
 curious: 'I’m curious about',
 from: 'your name',
 age: 'child’s age',
 to: 'Scholaria Eduzone',
 send: 'Send postcard',
 reach: 'phone or email, so we can reply',
 sending: 'Sending…',
 sent: 'Thank you! Your postcard is on its way. We’ll write back soon.',
 activate: 'One-time setup: an activation email has gone to the form’s inbox. Activate it, then send the postcard again.',
 failed: 'We couldn’t send it just now. You can email it instead:',
 empty: 'Write a line or two first.',
 needReach: 'Add a phone number or email, so we can reply.',
};
/* WhatsApp. TESTING number for now (+91 79946 14848).
   TODO before launch: switch to Scholaria's real WhatsApp number (e.g. '918921565598' if "Call us" is on WhatsApp). */
/* Where postcards are delivered (via FormSubmit). TESTING address for now.
   TODO before launch: switch back to Scholaria's address ('Scholariaeduzone@gmail.com'). */
export const POSTCARD_TO = 'jikkuvijay21@gmail.com';
export const WHATSAPP = { number: '917994614848', label: 'Send on WhatsApp' };
/* "Good to know". Only facts the site already states are claimed; the rest says it is shared on enquiry.
   TODO (Scholaria team): replace with real ages, timings, venues and fees once confirmed. */
export const FAQ_HEAD = 'Good to know';
export const GOOD_TO_KNOW = [
 ['Who are the programmes for?', 'School children. Tell us your child’s age or class on the postcard, and we’ll tell you which programme fits best.'],
 ['When and where are the sessions?', 'We share the upcoming batches, timings and venues when you enquire. Ask about the next one.'],
 ['How much does it cost?', 'We share the fees along with the batch details when you enquire.'],
 ['How do I register?', 'Send the postcard above, call +91 89215 65598, or message @scholaria_eduzone on Instagram. We respond quickly.'],
 ['Can schools collaborate with Scholaria?', 'Yes, collaborations are welcome. Write to us or call, and tell us a little about your school.'],
];
export const FOOTER = { copy: '© 2026 Scholaria Eduzone. All rights reserved.', credit: 'Designed & built by', by: 'Exai' };
