// Alle inhoud van het eerste gebied staat hier als data: nieuwe levels = nieuw bestand.
export const LEVEL = {
  width: 5800,
  start: { x: 160, y: 430 },
  solids: [
    { x: -100, y: 430, w: 1600, h: 300 },
    { x: 760, y: 376, w: 130, h: 54, block: 'blockA' },
    { x: 1690, y: 430, w: 810, h: 300 },
    { x: 2900, y: 430, w: 720, h: 300 },
    { x: 3360, y: 235, w: 140, h: 195, block: 'blockC' },   // oefenmuur: alleen met de vlindersprong
    { x: 3870, y: 430, w: 2030, h: 300 },
    { x: 4730, y: 370, w: 120, h: 60, block: 'blockB' },
  ],
  // platforms waar je van onderaf doorheen springt
  ledges: [
    { x: 935, y: 350, w: 165, kind: 'shroom' },
    { x: 1105, y: 270, w: 165, kind: 'shroom' },
    { x: 930, y: 190, w: 150, kind: 'branch' },
    { x: 690, y: 150, w: 220, kind: 'branch' },   // geheime boomholte
    { x: 1530, y: 420, w: 130, kind: 'stone' },
    { x: 4865, y: 300, w: 150, kind: 'branch' },
    { x: 4680, y: 225, w: 150, kind: 'branch' },
    { x: 3680, y: 424, w: 130, kind: 'stone' },     // rustpunt in de brede vijver
    { x: 1290, y: 72, w: 150, kind: 'branch' },    // pas bereikbaar met de vlindersprong
  ],
  bridge: { x: 2500, y: 430, w: 400 },
  // volgorde niet wijzigen: opgeslagen spellen bewaren het nummer. Nieuwe punten achteraan.
  checkpoints: [160, 1360, 1800, 2430, 2960, 5250, 3560, 3920],
  sparks: [[420,360],[825,320],[1015,300],[1175,220],[1010,140],[1615,350],[1900,380],[2440,370],[2700,350],[3040,380],[4935,255],[5730,370],[3430,178],[3745,270],[1320,28],[1370,28]],
  crown: { x: 750, y: 120 },
  seed: { x: 4760, y: 190 },
  tree: { x: 5460, y: 430 },
  windflower: { x: 3160, y: 430 },
  shade: { x: 4180, from: 4000, to: 4400 },
  sign: { x: 2040, y: 430 },
  mushrooms: [
    { x: 2160, y: 430, symbol: 'star',  color: '#f2b63c', note: 523 },
    { x: 2260, y: 430, symbol: 'leaf',  color: '#5bbb62', note: 659 },
    { x: 2360, y: 430, symbol: 'drop',  color: '#4aa3e8', note: 784 },
  ],
  order: ['drop', 'star', 'leaf'],
  npcs: [
    { id: 'owl', name: 'Oma Uil', x: 520, y: 430 },
    { id: 'hog', name: 'Stekel', x: 1860, y: 430 },
  ],
  houses: [1790, 1970, 2420],
};

export const TALK = {
  owlStart: [
    ['Ah, je bent wakker! Het bos is zijn kleur kwijt.', '🌳 ➜ ⬜'],
    ['De oude Hartboom slaapt. Hij heeft een lichtzaadje nodig.', '🌱 ➜ 🌳'],
    ['Ga naar rechts. Spring over wat in de weg ligt!', '➡️ ⤒'],
  ],
  owlAgain: [['Zoek het lichtzaadje voorbij de brug. Kijk goed rond!', '🌉 🌱 👀']],
  owlDone: [['Je hebt de Hartboom wakker gemaakt. Dank je wel!', '🌳 💚']],
  hog: [
    ['De brug is weg... De toverpaddenstoelen kunnen hem laten groeien.', '🍄 ➜ 🌉'],
    ['Het bord vertelt in welke volgorde.', '🪧 👀'],
  ],
  hogDone: [['De brug staat er weer. Knap gedaan!', '🌉 ⭐']],
  wind: [
    ['De windbloem geeft je vlindervleugels!', '🌸 ➜ 🦋'],
    ['Spring, en spring dan nog een keer in de lucht!', '⤒ ⤒'],
  ],
  shade: [['Hihihi! Dat kietelt! Nu zijn we vriendjes.', '😄 💛']],
  treeSleep: [['De Hartboom slaapt nog. Hij heeft een lichtzaadje nodig.', '🌱 ❓']],
};
