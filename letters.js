// Every letter lives here. Fields: k = Kannada letter, r = simple English spelling of its sound,
// like/as = English helper word, tip = mouth tip (tongue | puff | teeth), w = Kannada word,
// wr = how to say it, en = meaning, pic = emoji or an inline SVG name, inside = letter sits inside the word.
const SVGS = {
  stamp: '<svg viewBox="0 0 100 100"><circle cx="50" cy="20" r="15" fill="#c2500a"/><path d="M42 30h16l5 28H37z" fill="#e07a1f"/><rect x="18" y="56" width="64" height="16" rx="6" fill="#8a3606"/><rect x="24" y="72" width="52" height="6" fill="#c8202f"/><path d="M20 90h60" stroke="#c8202f" stroke-width="7" stroke-linecap="round" stroke-dasharray="16 11"/></svg>',
  laddu: '<svg viewBox="0 0 100 100"><ellipse cx="50" cy="84" rx="46" ry="9" fill="#1560b0"/><g fill="#f59a12" stroke="#c96a00" stroke-width="3"><circle cx="30" cy="62" r="21"/><circle cx="70" cy="62" r="21"/><circle cx="50" cy="32" r="21"/></g><g fill="#ffd257"><circle cx="24" cy="55" r="3"/><circle cx="35" cy="65" r="3"/><circle cx="64" cy="55" r="3"/><circle cx="76" cy="66" r="3"/><circle cx="44" cy="25" r="3"/><circle cx="56" cy="35" r="3"/></g><path d="M46 13q5-7 9 0-4 5-9 0z" fill="#1b7a3d"/></svg>',
  hexagon: '<svg viewBox="0 0 100 100"><path d="M50 6l39 22v44L50 94 11 72V28z" fill="#ffc21a" stroke="#c2500a" stroke-width="7" stroke-linejoin="round"/></svg>'
};

const GROUPS = [
  { name: 'Vowels', kn: 'ಸ್ವರಗಳು', color: '#c8202f', letters: [
    { k:'ಅ', r:'a',   like:'u',  as:'up',      w:'ಅಳಿಲು',   wr:'a-li-lu',      en:'squirrel', pic:'🐿️' },
    { k:'ಆ', r:'aa',  like:'a',  as:'father',  w:'ಆನೆ',     wr:'aa-ne',        en:'elephant', pic:'🐘' },
    { k:'ಇ', r:'i',   like:'i',  as:'ink',     w:'ಇಲಿ',     wr:'i-li',         en:'mouse',    pic:'🐁' },
    { k:'ಈ', r:'ee',  like:'ee', as:'eel',     w:'ಈರುಳ್ಳಿ', wr:'ee-rul-li',    en:'onion',    pic:'🧅' },
    { k:'ಉ', r:'u',   like:'u',  as:'put',     w:'ಉಂಗುರ',  wr:'un-gu-ra',     en:'ring',     pic:'💍' },
    { k:'ಊ', r:'oo',  like:'oo', as:'moon',    w:'ಊಟ',      wr:'oo-ta',        en:'meal',     pic:'🍛' },
    { k:'ಋ', r:'ru',  like:'ru', as:'ruby',    w:'ಋಷಿ',     wr:'ru-shi',       en:'sage',     pic:'🧘' },
    { k:'ಎ', r:'e',   like:'e',  as:'egg',     w:'ಎಲೆ',     wr:'e-le',         en:'leaf',     pic:'🍃' },
    { k:'ಏ', r:'ay',  like:'a',  as:'ape',     w:'ಏಣಿ',     wr:'ay-ni',        en:'ladder',   pic:'🪜' },
    { k:'ಐ', r:'ai',  like:'i',  as:'ice',     w:'ಐದು',     wr:'ai-du',        en:'five',     pic:'🖐️' },
    { k:'ಒ', r:'o',   like:'o',  as:'original',w:'ಒಂಟೆ',   wr:'on-te',        en:'camel',    pic:'🐪' },
    { k:'ಓ', r:'oh',  like:'o',  as:'open',    w:'ಓಡು',     wr:'oh-du',        en:'run',      pic:'🏃' },
    { k:'ಔ', r:'au',  like:'ow', as:'owl',     w:'ಔತಣ',     wr:'au-ta-na',     en:'feast',    pic:'🍽️' },
    { k:'ಅಂ', r:'am', like:'um', as:'umbrella',w:'ಅಂಗಡಿ',  wr:'an-ga-di',     en:'shop',     pic:'🏪' },
    { k:'ಅಃ', r:'aha', like:'uh', as:'uh-ha',  tip:'puff', w:'ದುಃಖ', wr:'duh-kha', en:'sadness', pic:'😢', inside:'ದುಃ' }
  ]},
  { name: 'ಕ family', kn: 'made at the back of the mouth', color: '#b8480a', letters: [
    { k:'ಕ', r:'ka',  like:'k',  as:'skate',   w:'ಕಪ್ಪೆ',    wr:'kap-pe',      en:'frog',     pic:'🐸' },
    { k:'ಖ', r:'kha', like:'k',  as:'kite',    tip:'puff', w:'ಖಡ್ಗ', wr:'khad-ga', en:'sword', pic:'🗡️' },
    { k:'ಗ', r:'ga',  like:'g',  as:'gum',     w:'ಗಡಿಯಾರ',  wr:'ga-di-yaa-ra', en:'clock',   pic:'⏰' },
    { k:'ಘ', r:'gha', like:'g',  as:'gum',     tip:'puff', w:'ಘಂಟೆ', wr:'ghan-te', en:'bell',  pic:'🔔' },
    { k:'ಙ', r:'nga', like:'ng', as:'sing',    en:'sing',     pic:'🎤', rare:true }
  ]},
  { name: 'ಚ family', kn: 'made at the roof of the mouth', color: '#1b7a3d', letters: [
    { k:'ಚ', r:'cha', like:'ch', as:'chin',    w:'ಚಮಚ',     wr:'cha-ma-cha',  en:'spoon',    pic:'🥄' },
    { k:'ಛ', r:'chha',like:'ch', as:'chin',    tip:'puff', w:'ಛತ್ರಿ', wr:'chhat-ri', en:'umbrella', pic:'☂️' },
    { k:'ಜ', r:'ja',  like:'j',  as:'jump',    w:'ಜಗತ್ತು',   wr:'ja-gat-tu',   en:'world',    pic:'🌍' },
    { k:'ಝ', r:'jha', like:'j',  as:'jump',    tip:'puff', w:'ಝರಿ', wr:'jha-ri', en:'stream',  pic:'🏞️' },
    { k:'ಞ', r:'nya', like:'ny', as:'canyon',  en:'canyon',   pic:'🏜️', rare:true }
  ]},
  { name: 'ಟ family', kn: 'curl your tongue back', color: '#1560b0', letters: [
    { k:'ಟ', r:'ta',  like:'t',  as:'stop',    tip:'tongue', w:'ಟಗರು', wr:'ta-ga-ru',   en:'ram',    pic:'🐏' },
    { k:'ಠ', r:'tha', like:'t',  as:'top',     tip:'tongue puff', w:'ಠಸ್ಸೆ', wr:'thas-se', en:'stamp', pic:'stamp' },
    { k:'ಡ', r:'da',  like:'d',  as:'dog',     tip:'tongue', w:'ಡಬ್ಬ', wr:'dab-ba',     en:'box',    pic:'📦' },
    { k:'ಢ', r:'dha', like:'d',  as:'dog',     tip:'tongue puff', w:'ಢಕ್ಕೆ', wr:'dhak-ke', en:'drum', pic:'🥁' },
    { k:'ಣ', r:'na',  like:'n',  as:'corn',    tip:'tongue', w:'ಬಣ್ಣ', wr:'ban-na',     en:'colour', pic:'🎨', inside:'ಣ್ಣ' }
  ]},
  { name: 'ತ family', kn: 'tongue touches your teeth', color: '#7a2e94', letters: [
    { k:'ತ', r:'ta',  like:'t',  as:'pasta',   tip:'teeth', w:'ತರಕಾರಿ', wr:'ta-ra-kaa-ri', en:'vegetables', pic:'🥦' },
    { k:'ಥ', r:'tha', like:'th', as:'thumb',   tip:'teeth puff', w:'ಥರ್ಮಾಮೀಟರ್', wr:'thar-maa-mee-tar', en:'thermometer', pic:'🌡️' },
    { k:'ದ', r:'da',  like:'th', as:'this',    tip:'teeth', w:'ದನ', wr:'da-na',          en:'cow',    pic:'🐄' },
    { k:'ಧ', r:'dha', like:'th', as:'this',    tip:'teeth puff', w:'ಧನುಸ್ಸು', wr:'dha-nus-su', en:'bow', pic:'🏹' },
    { k:'ನ', r:'na',  like:'n',  as:'nut',     w:'ನರಿ',      wr:'na-ri',       en:'fox',      pic:'🦊' }
  ]},
  { name: 'ಪ family', kn: 'press your lips together', color: '#b8226a', letters: [
    { k:'ಪ', r:'pa',  like:'p',  as:'spin',    w:'ಪಕ್ಷಿ',     wr:'pak-shi',     en:'bird',     pic:'🐦' },
    { k:'ಫ', r:'pha', like:'p',  as:'pot',     tip:'puff', w:'ಫಲ', wr:'pha-la',  en:'fruit',    pic:'🍇' },
    { k:'ಬ', r:'ba',  like:'b',  as:'bus',     w:'ಬಸ್ಸು',     wr:'bas-su',      en:'bus',      pic:'🚌' },
    { k:'ಭ', r:'bha', like:'b',  as:'bus',     tip:'puff', w:'ಭಲ್ಲೂಕ', wr:'bhal-loo-ka', en:'bear', pic:'🐻' },
    { k:'ಮ', r:'ma',  like:'m',  as:'mum',     w:'ಮರ',       wr:'ma-ra',       en:'tree',     pic:'🌳' }
  ]},
  { name: 'More letters', kn: 'ಯ to ಳ', color: '#0b6f6d', letters: [
    { k:'ಯ', r:'ya',  like:'y',  as:'yummy',   w:'ಯಂತ್ರ',    wr:'yan-tra',     en:'machine',  pic:'⚙️' },
    { k:'ರ', r:'ra',  like:'r',  as:'run',     w:'ರಸ್ತೆ',     wr:'ras-te',      en:'road',     pic:'🛣️' },
    { k:'ಲ', r:'la',  like:'l',  as:'lunch',   w:'ಲಡ್ಡು',     wr:'lad-du',      en:'laddu',    pic:'laddu' },
    { k:'ವ', r:'va',  like:'v',  as:'vulture', w:'ವಜ್ರ',      wr:'vaj-ra',      en:'diamond',  pic:'💎' },
    { k:'ಶ', r:'sha', like:'sh', as:'shut',    w:'ಶಂಖ',      wr:'shan-kha',    en:'conch shell', pic:'🐚' },
    { k:'ಷ', r:'sha', like:'sh', as:'shut',    tip:'tongue', w:'ಷಟ್ಕೋನ', wr:'shat-koh-na', en:'hexagon', pic:'hexagon' },
    { k:'ಸ', r:'sa',  like:'s',  as:'sun',     w:'ಸಮುದ್ರ',   wr:'sa-mud-ra',   en:'sea',      pic:'🌊' },
    { k:'ಹ', r:'ha',  like:'h',  as:'hut',     w:'ಹಡಗು',     wr:'ha-da-gu',    en:'ship',     pic:'🚢' },
    { k:'ಳ', r:'la',  like:'l',  as:'curl',    tip:'tongue', w:'ಕೋಳಿ', wr:'koh-li', en:'hen',    pic:'🐔', inside:'ಳಿ' }
  ]}
];
const LETTERS = GROUPS.flatMap(g => g.letters.map(l => ({ ...l, color: g.color })));

// Vowel signs that attach to a consonant: [sign, sound, matching vowel]
const SIGNS = [['','a','ಅ'],['ಾ','aa','ಆ'],['ಿ','i','ಇ'],['ೀ','ee','ಈ'],['ು','u','ಉ'],['ೂ','oo','ಊ'],['ೃ','ru','ಋ'],['ೆ','e','ಎ'],['ೇ','ay','ಏ'],['ೈ','ai','ಐ'],['ೊ','o','ಒ'],['ೋ','oh','ಓ'],['ೌ','au','ಔ'],['ಂ','am','ಅಂ'],['ಃ','aha','ಅಃ']];
