// Alle inhoud van het eerste gebied staat hier als data: nieuwe levels = nieuw bestand.
export const LEVEL = {
  area: 'bos', train: 7800,
  width: 7900,
  start: { x: 160, y: 430 },
  solids: [
    { x: -100, y: 430, w: 1500, h: 300 },
    { x: 760, y: 376, w: 130, h: 54, block: 'blockA' },
    { x: 1760, y: 430, w: 740, h: 300 },
    { x: 2900, y: 430, w: 660, h: 300 },
    { x: 3360, y: 235, w: 140, h: 195, block: 'blockC' },   // oefenmuur: alleen met de vlindersprong
    { x: 3890, y: 430, w: 4110, h: 300 },
    { x: 5850, y: 130, w: 270, h: 60, hidden: true },    // dak van de rots met de grot
    { x: 5850, y: 190, w: 60, h: 240, hidden: true },
    { x: 6830, y: 370, w: 120, h: 60, block: 'blockB' },
  ],
  // platforms waar je van onderaf doorheen springt
  ledges: [
    { x: 935, y: 350, w: 165, kind: 'shroom' },
    { x: 1105, y: 270, w: 165, kind: 'shroom' },
    { x: 930, y: 190, w: 150, kind: 'branch' },
    { x: 690, y: 150, w: 220, kind: 'branch' },   // geheime boomholte
    { x: 1530, y: 420, w: 120, kind: 'stone' },
    { x: 6965, y: 300, w: 150, kind: 'branch' },
    { x: 4605, y: 300, w: 150, kind: 'branch' },     // spiegels
    { x: 4830, y: 300, w: 150, kind: 'branch' },
    { x: 6135, y: 300, w: 150, kind: 'branch' },     // terug omhoog op de rots
    { x: 6780, y: 225, w: 150, kind: 'branch' },
    { x: 3690, y: 420, w: 120, kind: 'stone' },     // rustpunt in de brede vijver
    { x: 1290, y: 72, w: 150, kind: 'branch' },    // pas bereikbaar met de vlindersprong
  ],
  bridge: { x: 2500, y: 430, w: 400 },
  // volgorde niet wijzigen: opgeslagen spellen bewaren het nummer. Nieuwe punten achteraan.
  checkpoints: [160, 1340, 1800, 2430, 2960, 7130, 3530, 3965, 4510, 5130, 6330],
  sparks: [[420,360],[825,320],[1015,300],[1175,220],[1010,140],[1615,350],[1900,380],[2440,370],[2700,350],[3040,380],[7035,255],[7830,370],[3430,178],[3745,270],[1320,28],[1370,28],[4680,190],[5985,90],[5960,390]],
  crown: { x: 750, y: 120 },
  seed: { x: 6860, y: 190 },
  tree: { x: 7560, y: 430 },
  windflower: { x: 3160, y: 430 },
  shade: { x: 4180, from: 4000, to: 4400 },
  // lichtpuzzel: tik een spiegel om, stuur de straal naar de bloemknop
  light: { from: [4530, 388], flower: [4905, 430], gate: 5030,
    mirrors: [{ x: 4680, y: 388, feet: 430 }, { x: 4680, y: 262, feet: 300 }, { x: 4905, y: 262, feet: 300 }], start: [1, 1, 0], goal: [0, 0, 1] },   // 0 = '/', 1 = '\\'
  // waterrad: rol de eikel in de kuil, dan kantelt de goot en draait het rad de lift omhoog
  mill: { acorn: 5290, from: 5215, bowl: 5520, gutter: [5560, 150], wheel: [5662, 338], lift: { x: 5730, w: 115, low: 424, high: 128 } },
  cave: { x: 5985, y: 430 },
  plush: { x: 1410, y: 40 },
  cloud: { from: 7180, to: 7820, up: 105 },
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
    { id: 'mouse', name: 'Moe Muis', x: 2412, y: 430 },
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
  mouse: [['Mijn kleintje is haar knuffel kwijt. Hij hangt vast op een hoge tak.', '🧸 ⬆️ 🌳'], ['Met vleugels kun je erbij, vlak bij de paddenstoelen.', '🦋 🍄 ⬅️']],
  mouseThanks: [['Haar knuffel! Wat ben je lief. Nu steken we de lampjes aan!', '🧸 💛 🏮']],
  mouseDone: [['Kijk eens hoe mooi ons dorp nu is!', '🏮 🍄 🏮']],
  cloudStart: [['Brom! Niemand wil met mij spelen. Dan blijft alles maar grijs!', '☁️ 😠'], ['Kijk naar de schaduw op de grond. Stap opzij!', '⚫ ➡️']],
  cloudEnd: [['Hihi! Jij speelt met mij! Ik voel me al veel lichter.', '☁️ 😄'], ['Maak de Hartboom maar wakker. Ik help mee!', '🌱 ➜ 🌳']],
  cloudDone: [['Zullen we nog eens spelen?', '☁️ 💛']],
  treeSleep: [['De Hartboom slaapt nog. Hij heeft een lichtzaadje nodig.', '🌱 ❓']],
};
