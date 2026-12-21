const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const FONT = '"Segoe UI", system-ui, sans-serif';

const WORLD = { w: 2400, h: 1800 };
const WALL = 192;
const T = 96;
const BOUNDS = {
  x0: WALL - 20,
  y0: WALL - 20,
  x1: WORLD.w - WALL + 20,
  y1: WORLD.h - WALL + 20,
};

const DIR = { DOWN: 0, LEFT: 1, RIGHT: 2, UP: 3 };
const WALK = [0, 1, 2, 1];
const COLORS = {
  bg: '#06060c',
  floor: '#0c0e1d',
  grid: 'rgba(100,140,255,0.07)',
  gridMajor: 'rgba(120,170,255,0.15)',
};

const assets = {};
const ASSET_LIST = [
  ['actor1', 'Imagenes/characters/Actor1.png'],
  ['monster', 'Imagenes/characters/Monster.png'],
  ['evil', 'Imagenes/characters/Evil.png'],
  ['people1', 'Imagenes/characters/People1.png'],
  ['people2', 'Imagenes/characters/People2.png'],
  ['bigMonster1', 'Imagenes/characters/$BigMonster1.png'],
  ['bigMonster2', 'Imagenes/characters/$BigMonster2.png'],
  ['bigIron', 'Imagenes/characters/BigMonster_Irongiant.png'],
  ['bigCock', 'Imagenes/characters/BigMonster_Cockatrice.png'],
  ['bigDeath', 'Imagenes/characters/BigMonster_Death.png'],
  ['bigDemon', 'Imagenes/characters/BigMonster_Demon.png'],
  ['faceActor1', 'Imagenes/faces/Actor1.png'],
  ['faceEvil', 'Imagenes/faces/Evil.png'],
  ['faceMonster', 'Imagenes/faces/Monster.png'],
  ['facePeople1', 'Imagenes/faces/People1.png'],
  ['facePeople2', 'Imagenes/faces/People2.png'],
  ['sfA4', 'Imagenes/SF_Outside_A4.png'],
  ['sfA5', 'Imagenes/SF_Outside_A5.png'],
  ['sfB', 'Imagenes/SF_Outside_B.png'],
  ['wp1', 'Imagenes/Weapons1.png'],
  ['wp2', 'Imagenes/Weapons2.png'],
  ['fxExplosion1', 'Imagenes/animations/Explosion1.png'],
  ['fxExplosion2', 'Imagenes/animations/Explosion2.png'],
  ['fxMeteor', 'Imagenes/animations/Meteor.png'],
  ['fxGun2', 'Imagenes/animations/Gun2.png'],
  ['fxLight4', 'Imagenes/animations/Light4.png'],
  ['fxStateUp1', 'Imagenes/animations/StateUp1.png'],
  ['fxThunder2', 'Imagenes/animations/Thunder2.png'],
  ['fxHit2', 'Imagenes/animations/Hit2.png'],
  ['fxHitThunder', 'Imagenes/animations/HitThunder.png'],
  ['sfC', 'Imagenes/SF_Outside_C.png'],
  ['sfInA4', 'Imagenes/SF_Inside_A4.png'],
  ['sfInB', 'Imagenes/SF_Inside_B.png'],
  ['dgnA4', 'Imagenes/Dungeon_A4.png'],
  ['dgnB', 'Imagenes/Dungeon_B.png'],
  ['worldA2', 'Imagenes/World_A2.png'],
];

const WEAPONS = [
  {
    id: 'pistol', name: 'Pistola', price: 0,
    sheet: 'wp2', sx: 300, sy: 96, sw: 43, sh: 14,
    dmg: 1, cd: 0.13, speed: 980, life: 1.1, r: 4, pellets: 1, spread: 0.02,
    kb: 210, color: '#9ffcff', trail: 3.5,
    desc: 'Equilibrada y fiable',
  },
  {
    id: 'crossbow', name: 'Ballesta', price: 250,
    sheet: 'wp1', sx: 306, sy: 88, sw: 49, sh: 26,
    dmg: 1, cd: 0.44, speed: 820, life: 0.62, r: 4, pellets: 5, spread: 0.32,
    kb: 150, color: '#ffd166', trail: 3,
    desc: '5 virotes en abanico',
  },
  {
    id: 'rifle', name: 'Rifle', price: 450,
    sheet: 'wp2', sx: 296, sy: 154, sw: 57, sh: 20,
    dmg: 2, cd: 0.27, speed: 1450, life: 1.15, r: 4, pellets: 1, spread: 0.012,
    kb: 260, pierce: 1, color: '#ffb703', trail: 4.5,
    desc: 'Potente, preciso y perfora 1 enemigo',
  },
  {
    id: 'taser', name: 'Táser', price: 650,
    sheet: 'wp2', sx: 400, sy: 339, sw: 30, sh: 30,
    dmg: 1, cd: 0.22, speed: 1300, life: 0.85, r: 4, pellets: 1, spread: 0.025,
    kb: 120, slow: 1.5, color: '#4de8ff', trail: 5,
    desc: 'Ralentiza a los enemigos 1,5 s',
  },
  {
    id: 'launcher', name: 'Lanzabombas', price: 850,
    sheet: 'wp1', sx: 401, sy: 288, sw: 30, sh: 19,
    dmg: 3, cd: 0.62, speed: 560, life: 1.1, r: 7, pellets: 1, spread: 0.012,
    kb: 0, explode: 95, color: '#ff8a3d', trail: 4,
    desc: 'Explosión en área',
  },
  {
    id: 'harpoon', name: 'Arpón', price: 1100,
    sheet: 'wp1', sx: 481, sy: 354, sw: 67, sh: 16,
    dmg: 5, cd: 0.5, speed: 1650, life: 0.9, r: 5, pellets: 1, spread: 0,
    kb: 320, pierce: 4, color: '#7df9ff', trail: 9,
    desc: 'Atraviesa hasta 5 enemigos',
  },
];
const WEAPON_MAP = Object.fromEntries(WEAPONS.map((w) => [w.id, w]));

const UPGRADES = [
  { id: 'dmg', name: 'DAÑO', desc: '+1 de daño por nivel', costs: [200, 380, 620] },
  { id: 'rate', name: 'CADENCIA', desc: '-13% de recarga por nivel', costs: [160, 300, 480] },
  { id: 'range', name: 'ALCANCE', desc: '+20% velocidad y distancia', costs: [140, 260, 420] },
];

const ENEMY_DEFS = {
  grunt: {
    img: 'monster', bx: 288, by: 0, scale: 1.8, r: 18,
    speed: (w) => 92 + w * 4, hp: (w) => 2 + Math.floor(w / 3),
    color: '#8ee05a', glow: '#6fdc3c', score: 100, cash: 12, drop: 0.08,
  },
  fast: {
    img: 'monster', bx: 0, by: 0, scale: 1.7, r: 14,
    speed: (w) => 168 + w * 4, hp: (w) => 1 + Math.floor(w / 4),
    color: '#c46bff', glow: '#a64dff', score: 150, cash: 16, drop: 0.08,
  },
  tank: {
    img: 'monster', bx: 432, by: 0, scale: 2.4, r: 30,
    speed: (w) => 56 + w * 2.5, hp: (w) => 6 + Math.floor(w * 1.6),
    color: '#b388ff', glow: '#8c4dff', score: 250, cash: 45, drop: 0.35,
  },
  wraith: {
    img: 'monster', bx: 288, by: 192, scale: 1.9, r: 20,
    speed: (w) => 85 + w * 2.5, hp: (w) => 3 + Math.floor(w * 0.6),
    color: '#ff5a6e', glow: '#ff2d55', score: 220, cash: 28, drop: 0.2, ranged: true,
  },
  bandit: {
    img: 'evil', bx: 0, by: 0, scale: 1.8, r: 18,
    speed: (w) => 118 + w * 3, hp: (w) => 3 + Math.floor(w * 0.5),
    color: '#ffd166', glow: '#ffb703', score: 140, cash: 16, drop: 0.12,
  },
  thug: {
    img: 'evil', bx: 144, by: 0, scale: 2.1, r: 26,
    speed: (w) => 72 + w * 2.2, hp: (w) => 8 + Math.floor(w * 1.3),
    color: '#7ff0a0', glow: '#3dff8a', score: 280, cash: 40, drop: 0.3,
  },
  reaper: {
    img: 'evil', bx: 432, by: 0, scale: 1.9, r: 20,
    speed: (w) => 80 + w * 2, hp: (w) => 4 + Math.floor(w * 0.7),
    color: '#ff8a3d', glow: '#ff6b1a', score: 300, cash: 34, drop: 0.22, ranged: true,
  },
  ninja: {
    img: 'evil', bx: 0, by: 192, scale: 1.7, r: 14,
    speed: (w) => 180 + w * 3.4, hp: (w) => 2 + Math.floor(w / 3),
    color: '#ff5a7a', glow: '#ff2d55', score: 190, cash: 20, drop: 0.1,
  },
};

const BOSS_ORDER = ['knight', 'queen', 'mage', 'demon'];
const BOSSES = {
  knight: {
    name: 'CABALLERO CARMESÍ', img: 'evil', bx: 144, by: 192, scale: 1.8, r: 22,
    speed: (w) => 92 + w * 2.2, hp: (w) => 45 + w * 8,
    color: '#ff4d6d', glow: '#ff2d55', score: 1500, cash: 250, drop: 1,
  },
  queen: {
    name: 'REINA ESCARLATA', img: 'evil', bx: 288, by: 192, scale: 1.8, r: 20,
    speed: (w) => 100 + w * 2.2, hp: (w) => 52 + w * 9,
    color: '#ff5a8a', glow: '#ff2a7a', score: 2200, cash: 340, drop: 1,
  },
  mage: {
    name: 'ARQUIMAGO SOMBRÍO', img: 'evil', bx: 288, by: 0, scale: 1.8, r: 20,
    speed: (w) => 104 + w * 2.2, hp: (w) => 48 + w * 8,
    color: '#c084fc', glow: '#a855f7', score: 2000, cash: 320, drop: 1,
  },
  demon: {
    name: 'SEÑOR DEL ABISMO', img: 'monster', bx: 432, by: 192, scale: 1.8, r: 24,
    speed: (w) => 84 + w * 2, hp: (w) => 80 + w * 12,
    color: '#ff6b3d', glow: '#ff4d1a', score: 3000, cash: 480, drop: 1,
  },
};

function bossForWave(w) {
  return BOSS_ORDER[(((Math.floor(w / 5) - 1) % 4) + 4) % 4];
}

const BIG_FOR_BOSS = { knight: 'iron', queen: 'cock', mage: 'death', demon: 'demon' };
const BIGS = {
  iron: {
    name: 'COLOSO DE HIERRO', img: 'bigMonster1', row: 2, cell: 96, scale: 1.8, r: 48,
    speed: (w) => 44 + w * 1.0, hp: (w) => 75 + w * 10,
    color: '#9fd8ff', glow: '#4db8ff', score: 2800, cash: 420, drop: 1, art: 'bigIron',
  },
  cock: {
    name: 'COCATRIZ REAL', img: 'bigMonster2', row: 0, cell: 120, scale: 1.45, r: 46,
    speed: (w) => 48 + w * 1.0, hp: (w) => 85 + w * 10,
    color: '#7dffb0', glow: '#3dff8a', score: 2800, cash: 420, drop: 1, art: 'bigCock',
  },
  death: {
    name: 'LA PARCA ARCANA', img: 'bigMonster1', row: 0, cell: 96, scale: 1.8, r: 46,
    speed: (w) => 50 + w * 1.1, hp: (w) => 85 + w * 10,
    color: '#ff7aa8', glow: '#ff2d7a', score: 3200, cash: 460, drop: 1, art: 'bigDeath',
  },
  demon: {
    name: 'DEMONIO PRIMIGENIO', img: 'bigMonster1', row: 1, cell: 96, scale: 1.8, r: 50,
    speed: (w) => 52 + w * 1.1, hp: (w) => 95 + w * 11,
    color: '#c084fc', glow: '#a855f7', score: 3800, cash: 540, drop: 1, art: 'bigDemon',
  },
};

const POWERS = [
  { id: 'meteor', key: 'KeyQ', label: 'Q', name: 'METEORITO', cd: 20, color: '#ff8a3d' },
  { id: 'shield', key: 'KeyF', label: 'F', name: 'ESCUDO', cd: 24, color: '#7df9ff' },
  { id: 'turbo', key: 'KeyG', label: 'G', name: 'TURBO', cd: 24, color: '#ffd166' },
];
const POWER_MAP = Object.fromEntries(POWERS.map((p) => [p.id, p]));
const POWER_DUR = { shield: 6, turbo: 5 };
const POWER_PASSIVE = 0.55;
const POWER_CHARGE = {
  grunt: 1.8, fast: 1.8, bandit: 2.0, ninja: 2.0, tank: 2.8, thug: 2.6,
  wraith: 2.4, reaper: 2.6, boss: 5, big: 10,
};

const GRENADE_MAX = 3;
const GRENADE_RADIUS = 155;
const GRENADE_DMG = 9;
const GRENADE_DROP = {
  grunt: 0.09, fast: 0.09, bandit: 0.14, ninja: 0.12,
  tank: 0.3, thug: 0.26, wraith: 0.16, reaper: 0.18,
};
const ENEMY_POWERS = {
  grunt: { cd: [3.6, 5.2], range: 470, wind: 0.34 },
  fast: { cd: [3.4, 4.8], range: 410, wind: 0.26 },
  tank: { cd: [5.0, 6.8], range: 520, wind: 0.5 },
  bandit: { cd: [3.0, 4.4], range: 490, wind: 0.28 },
  thug: { cd: [4.6, 6.2], range: 330, wind: 0.45 },
  ninja: { cd: [3.2, 4.6], range: 470, wind: 0.24 },
};

const SPEAKERS = {
  kai: { name: 'KAÍ', role: 'PILOTO', face: 'faceActor1', fi: 2, color: '#ffd166' },
  vega: { name: 'VEGA', role: 'OPERADORA', face: 'facePeople1', fi: 1, color: '#7df9ff' },
  tomas: { name: 'TOMÁS', role: 'CHATARRERO', face: 'facePeople1', fi: 6, color: '#ffb703' },
  iris: { name: 'IRIS', role: 'MÉDICA', face: 'facePeople2', fi: 5, color: '#5dff9b' },
  knight: { name: 'CABALLERO CARMESÍ', role: 'JEFE', face: 'faceEvil', fi: 5, color: '#ff4d6d' },
  queen: { name: 'REINA ESCARLATA', role: 'JEFA', face: 'faceEvil', fi: 6, color: '#ff5a8a' },
  mage: { name: 'ARQUIMAGO SOMBRÍO', role: 'JEFE', face: 'faceEvil', fi: 2, color: '#c084fc' },
  demon: { name: 'SEÑOR DEL ABISMO', role: 'JEFE', face: 'faceMonster', fi: 7, color: '#ff6b3d' },
  bigIron: { name: 'COLOSO DE HIERRO', role: 'BIG MONSTER', art: 'bigIron', color: '#9fd8ff' },
  bigCock: { name: 'COCATRIZ REAL', role: 'BIG MONSTER', art: 'bigCock', color: '#7dffb0' },
  bigDeath: { name: 'LA PARCA ARCANA', role: 'BIG MONSTER', art: 'bigDeath', color: '#ff7aa8' },
  bigDemon: { name: 'DEMONIO PRIMIGENIO', role: 'BIG MONSTER', art: 'bigDemon', color: '#c084fc' },
};

function dlg(who, text) {
  const s = SPEAKERS[who];
  return {
    who, name: s.name, role: s.role, face: s.face || null,
    art: s.art || null, fi: s.fi || 0, color: s.color, text,
  };
}

const NPCS0 = [
  { id: 'tomas', x: 700, y: 520, img: 'people1', bx: 288, by: 192, scale: 1.7, dir: DIR.DOWN, i: 0 },
  { id: 'iris', x: 1900, y: 1090, img: 'people2', bx: 144, by: 192, scale: 1.7, dir: DIR.DOWN, i: 0 },
];
let NPCS = NPCS0;

const NPC_TALK = {
  tomas: [
    ['tomas', '¿Ves los barriles azules? Un par de tiros y ¡pum! Llévate por delante a todo bicho que ronde cerca.'],
    ['tomas', 'Los autos rojos y el camión también revientan. Los blancos y negros no: esos solo estorban.'],
    ['tomas', 'Ojo al aviso ámbar sobre lo que va a explotar. Cuando parpadee en rojo... ¡corre!'],
    ['tomas', '¿Y los Big Monster? Cuando un jefe cae, su engendro sale de la chatarra: lento, pero aguanta como muro.'],
    ['tomas', 'A esos grandotes no les tires de frente: esquiva su golpe al suelo y dispara cuando se recuperan.'],
  ],
  iris: [
    ['iris', 'Pulsa F y levantaré un escudo a tu alrededor. Aguanta unos segundos y repele a los que se acerquen.'],
    ['iris', 'Con G activas el turbo: corres más, disparas más rápido y esquivas antes.'],
    ['iris', 'Y no olvides la Q: un meteorito cae sobre tu mira. Ideal para abrir la pelea... o para cerrarla.'],
    ['iris', 'Los poderes ya no se recargan solos tan rápido: la energía vuelve de a poco, pero cada enemigo que derribes la acelera.'],
    ['iris', 'Así que no los espamees: guarda la Q para el jefe, y bordea con disparos normales hasta que el medidor vuelva a brillar.'],
  ],
};

const BOSS_TALK = {
  knight: [
    ['knight', '¿Otra vez tú? Mi espada lleva tu nombre grabado desde la última vez.'],
    ['kai', 'Pues hoy le toca cambiarse de nombre. ¡Vamos!'],
    ['knight', '¡No pasarás de mi lado! Y si esta armadura cae... algo mucho más grande despertará.'],
    ['kai', '¿Más grande que tu ego? Difícil. ¡Dispara, que tengo prisa!'],
  ],
  queen: [
    ['queen', 'Pequeño piloto... mis orbes eclipsarán hasta tu sombra.'],
    ['kai', 'Habla menos y dispara más, majestad.'],
    ['queen', 'Si mi corona rueda por el suelo, mi bestia saldrá a reclamarla. ¡Y tiene hambre!'],
    ['kai', 'Perfecto: dos blancos por el precio de uno. ¡Allá voy!'],
  ],
  mage: [
    ['mage', 'El cielo es mío. Cada relámpago que veas llevará tu firma.'],
    ['kai', 'Pues voy a apagar tu tormenta.'],
    ['mage', 'Este cuerpo es solo un disfraz, piloto. La Parca que llevo dentro no perdona.'],
    ['kai', 'Disfraces o no, hoy el mago se jubila. ¡Rayos los míos!'],
  ],
  demon: [
    ['demon', 'La grieta se abre... ¡tiembla, insecto!'],
    ['kai', 'He tumbado cosas más grandes que tú. ¡Vamos!'],
    ['demon', 'Este caparazón es mi cárcel. Al romperlo, el Demonio Primigenio te devorará.'],
    ['kai', 'Entonces lo rompo yo y peleo con los dos. ¡A ver qué tienes!'],
  ],
};

const BIG_TALK = {
  iron: [
    ['bigIron', 'Ese caballero era mi armadura. Ahora respira el COLOSO DE HIERRO.'],
    ['kai', '¿Se rompió el traje y salió el dueño? Voy a desarmarte pieza por pieza.'],
    ['bigIron', 'Mis puños pesan como montañas, insecto.'],
    ['kai', 'Y yo corro más que tu sombra. ¡Ni me vas a rozar!'],
  ],
  cock: [
    ['bigCock', '¡KREEEE! La Reina cae... y la COCATRIZ REAL abre sus alas.'],
    ['kai', '¿Una gallina gigante? Bueno, gallina con muy mal carácter.'],
    ['bigCock', 'Mi pico parte blindajes y mi cola envenena el aire.'],
    ['kai', 'Pues apunto a la cresta. ¡A ver si vuelas sin cabeza!'],
  ],
  death: [
    ['bigDeath', 'El Arquimago era mi máscara. Soy LA PARCA ARCANA y hoy vengo a cobrar.'],
    ['kai', '¿La huesuda? ¿Y esos orbes rosados tan bonitos?'],
    ['bigDeath', 'Cada uno es un alma que ya te está reclamando.'],
    ['kai', 'Pues devuélvelas. Tengo otras cosas que enterrar hoy.'],
  ],
  demon: [
    ['bigDemon', 'Ese demonio era solo mi uña. Bienvenido al DEMONIO PRIMIGENIO.'],
    ['kai', '¿Tu uña? ¿Y yo soy un callo? Ofensivo.'],
    ['bigDemon', 'Lento como el abismo, pero ni mil disparos me raspan la piel.'],
    ['kai', 'Veremos cuánto aguanta tu piel cuando caiga el meteorito. ¡Vamos!'],
  ],
};

const INTRO_TALK = [
  ['vega', 'Kaí, ¿me oyes? Los drones han vuelto a salir de la niebla.'],
  ['kai', 'Te oigo alto y claro, Vega. ¿Cuántos son esta vez?'],
  ['vega', 'Demasiados. Recolecta efectivo, compra armas con E y aguanta.'],
  ['kai', 'Tranquila. Con el meteorito, el escudo y el turbo que me instalaste... van a tener fiesta.'],
  ['vega', 'Y ojo: si un jefe cae, su Big Monster despertará. Guarda energía para ese momento.'],
];

const TOASTS = {
  1: 'Los barriles azules y los autos rojos explotan. ¡Dispárales desde lejos!',
  3: 'Cuidado: los espectros lanzan orbes. Derriba los proyectiles o esquívalos.',
  7: '¡Bulevar peligroso! Los autos cruzan y atropellan a quien pillen.',
  12: 'El caos se multiplica: Q, F y G se recargan con cada baja. ¡Los jefes no perdonan!',
};

const EXPLOSIVE = {
  barrelBlue: { hp: 2, radius: 165, dmg: 5, fuse: 0.22, big: 0.62 },
  redCar: { hp: 9, radius: 235, dmg: 8, fuse: 0.35, big: 0.95 },
  truck: { hp: 12, radius: 245, dmg: 9, fuse: 0.4, big: 1.0 },
  toxicTank: { hp: 3, radius: 190, dmg: 6, fuse: 0.26, big: 0.74 },
};

const SCENE0_LANES = [471, 890];
let LANES = SCENE0_LANES;
const TRAFFIC_KINDS = {
  redCar: { sheet: 'sfB', sx: 624, sy: 432, cw: 172, ch: 52, r: 66, hp: 16, speed: [500, 560] },
  blackCar: { sheet: 'sfB', sx: 624, sy: 384, cw: 172, ch: 52, r: 66, hp: 18, speed: [480, 540] },
  whiteCar: { sheet: 'sfB', sx: 624, sy: 336, cw: 172, ch: 52, r: 66, hp: 18, speed: [490, 550] },
  truck: { sheet: 'sfB', sx: 480, sy: 432, cw: 172, ch: 54, r: 76, hp: 26, speed: [410, 450] },
};
const FX_BLEND = ['source-over', 'lighter', 'multiply', 'screen'];
const SCORCH_MAX = 40;

const PROP_KINDS = {
  vendingBlue: { sheet: 'sfB', sx: 528, sy: 48, sw: 48, sh: 96, w: 96, h: 192, cw: 78, ch: 44 },
  vendingBeige: { sheet: 'sfB', sx: 576, sy: 48, sw: 48, sh: 96, w: 96, h: 192, cw: 78, ch: 44 },
  crate: { sheet: 'sfB', sx: 480, sy: 0, sw: 48, sh: 48, w: 96, h: 96, cw: 76, ch: 50 },
  barrelWood: { sheet: 'sfB', sx: 528, sy: 0, sw: 48, sh: 48, w: 96, h: 96, cw: 58, ch: 40 },
  barrelBlue: { sheet: 'sfB', sx: 576, sy: 0, sw: 48, sh: 48, w: 96, h: 96, cw: 58, ch: 40 },
  plant: { sheet: 'sfB', sx: 384, sy: 48, sw: 48, sh: 96, w: 96, h: 192, cw: 58, ch: 38 },
  palm: { sheet: 'sfB', sx: 432, sy: 48, sw: 48, sh: 96, w: 96, h: 192, cw: 54, ch: 38 },
  lamp: { sheet: 'sfB', sx: 240, sy: 480, sw: 48, sh: 48, w: 96, h: 96, cw: 28, ch: 20 },
  redCar: { sheet: 'sfB', sx: 624, sy: 432, sw: 96, sh: 48, w: 192, h: 96, cw: 172, ch: 52 },
  blackCar: { sheet: 'sfB', sx: 624, sy: 384, sw: 96, sh: 48, w: 192, h: 96, cw: 172, ch: 52 },
  whiteCar: { sheet: 'sfB', sx: 624, sy: 336, sw: 96, sh: 48, w: 192, h: 96, cw: 172, ch: 52 },
  truck: { sheet: 'sfB', sx: 480, sy: 432, sw: 96, sh: 48, w: 192, h: 96, cw: 172, ch: 54 },
  toxicTank: { sheet: 'sfInB', sx: 48, sy: 432, sw: 48, sh: 96, w: 96, h: 192, cw: 72, ch: 46 },
  crateStack: { sheet: 'sfInB', sx: 384, sy: 480, sw: 48, sh: 96, w: 96, h: 192, cw: 72, ch: 46 },
  boiler: { sheet: 'sfInB', sx: 96, sy: 432, sw: 48, sh: 96, w: 96, h: 192, cw: 76, ch: 48 },
  shelf: { sheet: 'sfInB', sx: 432, sy: 480, sw: 48, sh: 96, w: 96, h: 192, cw: 76, ch: 46 },
  fridge: { sheet: 'sfInB', sx: 432, sy: 384, sw: 48, sh: 96, w: 96, h: 192, cw: 78, ch: 44 },
  vendingCola: { sheet: 'sfInB', sx: 528, sy: 480, sw: 48, sh: 96, w: 96, h: 192, cw: 78, ch: 44 },
  vendingSnack: { sheet: 'sfInB', sx: 384, sy: 384, sw: 48, sh: 96, w: 96, h: 192, cw: 78, ch: 44 },
  fountain1: { sheet: 'sfC', sx: 0, sy: 0, sw: 96, sh: 96, w: 192, h: 192, cw: 142, ch: 62 },
  fountainBig: { sheet: 'sfC', sx: 0, sy: 96, sw: 96, sh: 96, w: 192, h: 192, cw: 152, ch: 66 },
  slide: { sheet: 'sfC', sx: 192, sy: 0, sw: 96, sh: 96, w: 192, h: 192, cw: 128, ch: 54 },
  swing: { sheet: 'sfC', sx: 240, sy: 96, sw: 48, sh: 96, w: 96, h: 192, cw: 78, ch: 42 },
  bench: { sheet: 'sfC', sx: 144, sy: 96, sw: 96, sh: 48, w: 192, h: 96, cw: 148, ch: 34 },
  flowerbed: { sheet: 'sfC', sx: 192, sy: 192, sw: 96, sh: 48, w: 192, h: 96, cw: 176, ch: 46 },
  statueAngel: { sheet: 'sfC', sx: 48, sy: 288, sw: 48, sh: 96, w: 96, h: 192, cw: 56, ch: 38 },
  statueGarg: { sheet: 'sfC', sx: 0, sy: 288, sw: 48, sh: 96, w: 96, h: 192, cw: 56, ch: 38 },
  tree: { sheet: 'worldA2', sx: 384, sy: 0, sw: 48, sh: 48, w: 136, h: 136, cw: 38, ch: 28 },
  treePine: { sheet: 'worldA2', sx: 432, sy: 0, sw: 48, sh: 48, w: 128, h: 128, cw: 36, ch: 26 },
  treeBig: { sheet: 'worldA2', sx: 384, sy: 48, sw: 48, sh: 48, w: 172, h: 172, cw: 46, ch: 32 },
  crystalPink: { sheet: 'dgnB', sx: 288, sy: 288, sw: 48, sh: 48, w: 104, h: 104, cw: 46, ch: 30 },
  crystalViolet: { sheet: 'dgnB', sx: 336, sy: 288, sw: 48, sh: 48, w: 104, h: 104, cw: 46, ch: 30 },
  statueKnight: { sheet: 'dgnB', sx: 384, sy: 336, sw: 48, sh: 96, w: 96, h: 192, cw: 56, ch: 38 },
  statueSaint: { sheet: 'dgnB', sx: 432, sy: 336, sw: 48, sh: 96, w: 96, h: 192, cw: 56, ch: 38 },
  bones: { sheet: 'dgnB', sx: 384, sy: 672, sw: 96, sh: 48, w: 184, h: 92, cw: 128, ch: 34 },
  archStone: { sheet: 'dgnB', sx: 480, sy: 240, sw: 96, sh: 96, w: 172, h: 172, cw: 116, ch: 46 },
};

const LOT_PROPS = [
  ['vendingBlue', 420, 216], ['vendingBeige', 536, 216],
  ['vendingBlue', 2020, 216], ['vendingBeige', 2136, 216],

  ['redCar', 560, 1600], ['blackCar', 800, 1600],
  ['whiteCar', 1760, 1600], ['truck', 2010, 1600],

  ['crate', 300, 310], ['crate', 396, 310],
  ['barrelWood', 300, 418], ['barrelBlue', 396, 418],
  ['plant', 520, 392],

  ['crate', 1790, 310], ['barrelWood', 1888, 322],
  ['barrelBlue', 1978, 312], ['palm', 2110, 420],

  ['crate', 290, 1440], ['crate', 290, 1534],
  ['barrelWood', 386, 1452],
  ['palm', 400, 1360],

  ['crate', 2150, 1420], ['barrelWood', 2150, 1520],
  ['crate', 1390, 1420], ['crate', 1390, 1516],
  ['barrelWood', 1486, 1432], ['barrelBlue', 1390, 1600],
  ['palm', 1330, 1360], ['plant', 1600, 1570],

  ['crate', 820, 1180], ['barrelWood', 900, 1210],
  ['barrelBlue', 818, 1270],
  ['crate', 1590, 600], ['barrelBlue', 1500, 610],
  ['plant', 770, 560], ['plant', 1630, 1240],

  ['lamp', 1064, 560], ['lamp', 1336, 560],
  ['lamp', 1064, 1250], ['lamp', 1336, 1250],
  ['lamp', 770, 770], ['lamp', 770, 1030],
  ['lamp', 1630, 770], ['lamp', 1630, 1030],
];

const LOT_HAZARD_PADS = [[860, 700], [1540, 1120]];
const ARROW_PADS = [
  [48, 480, 1152, 208],
  [0, 480, 1152, 1480],
  [144, 480, 216, 852],
  [96, 480, 2088, 852],
];
const DECALS = [[1330, 1400], [560, 660]];

const WALL_SIGNS = [
  { sx: 0, sy: 480, sw: 48, sh: 48, x: 150, y: 96 },
  { sx: 48, sy: 480, sw: 48, sh: 48, x: 240, y: 96 },
  { sx: 96, sy: 480, sw: 48, sh: 48, x: 330, y: 96 },
  { sx: 144, sy: 480, sw: 96, sh: 48, x: 620, y: 96 },
  { sx: 0, sy: 528, sw: 48, sh: 48, x: 780, y: 96 },
  { sx: 48, sy: 528, sw: 48, sh: 48, x: 870, y: 96 },
  { sx: 144, sy: 528, sw: 96, sh: 48, x: 1010, y: 96 },
  { sx: 96, sy: 528, sw: 48, sh: 48, x: 1160, y: 96 },
  { sx: 0, sy: 480, sw: 48, sh: 48, x: 1250, y: 96 },
  { sx: 96, sy: 480, sw: 48, sh: 48, x: 1340, y: 96 },
  { sx: 624, sy: 672, sw: 96, sh: 48, x: 1490, y: 96 },
  { sx: 48, sy: 528, sw: 48, sh: 48, x: 1650, y: 96 },
  { sx: 96, sy: 528, sw: 48, sh: 48, x: 1740, y: 96 },
  { sx: 144, sy: 576, sw: 96, sh: 48, x: 1870, y: 96 },

  { sx: 0, sy: 528, sw: 48, sh: 48, x: 96, y: 470 },
  { sx: 96, sy: 480, sw: 48, sh: 48, x: 96, y: 720 },
  { sx: 48, sy: 480, sw: 48, sh: 48, x: 96, y: 1120 },
  { sx: 0, sy: 480, sw: 48, sh: 48, x: 96, y: 1380 },

  { sx: 48, sy: 528, sw: 48, sh: 48, x: 2304, y: 470 },
  { sx: 0, sy: 480, sw: 48, sh: 48, x: 2304, y: 720 },
  { sx: 96, sy: 480, sw: 48, sh: 48, x: 2304, y: 1120 },
  { sx: 0, sy: 528, sw: 48, sh: 48, x: 2304, y: 1380 },
];

const PARK_PROPS = [
  ['fountainBig', 1200, 580], ['fountain1', 1760, 1300], ['slide', 470, 1260],
  ['swing', 1960, 600], ['bench', 1000, 1130], ['bench', 1400, 1130],
  ['flowerbed', 880, 640], ['flowerbed', 1520, 640],
  ['statueAngel', 1200, 420], ['statueGarg', 1200, 1460],
  ['treeBig', 820, 560], ['treeBig', 1580, 560], ['treeBig', 820, 1250], ['treeBig', 1580, 1250],
  ['treeBig', 900, 1500], ['treeBig', 1500, 1500],
  ['tree', 640, 420], ['tree', 1740, 420], ['tree', 600, 1450], ['tree', 1800, 1450],
  ['treePine', 400, 480], ['treePine', 2000, 480], ['treePine', 350, 1140], ['treePine', 2050, 1140],
  ['palm', 1050, 400], ['palm', 1350, 400], ['plant', 1130, 1140], ['plant', 1270, 1140],
  ['crate', 700, 1540], ['crate', 796, 1540], ['barrelBlue', 716, 1430], ['barrelBlue', 812, 1430],
  ['barrelBlue', 336, 640], ['barrelBlue', 432, 640], ['barrelBlue', 384, 730],
  ['barrelBlue', 1960, 1400], ['barrelBlue', 2056, 1400], ['barrelBlue', 2008, 1490],
  ['lamp', 560, 760], ['lamp', 1840, 760], ['lamp', 560, 1040], ['lamp', 1840, 1040],
];

const FACTORY_PROPS = [
  ['boiler', 380, 430], ['boiler', 380, 630], ['toxicTank', 560, 400], ['toxicTank', 650, 400],
  ['vendingSnack', 790, 380], ['vendingCola', 900, 380], ['shelf', 1420, 420],
  ['vendingSnack', 1540, 380], ['vendingCola', 1660, 380],
  ['boiler', 1820, 430], ['boiler', 2030, 430], ['boiler', 2030, 630],
  ['toxicTank', 620, 700], ['toxicTank', 1800, 700], ['toxicTank', 600, 1230], ['toxicTank', 1800, 1230],
  ['crate', 920, 600], ['crate', 1016, 600], ['crate', 1440, 600], ['crate', 1536, 600],
  ['barrelBlue', 1450, 700], ['barrelBlue', 1550, 700],
  ['shelf', 700, 1500], ['fridge', 800, 1500], ['boiler', 380, 1420], ['boiler', 480, 1420],
  ['crateStack', 940, 1480], ['crateStack', 1030, 1480],
  ['toxicTank', 1420, 1500], ['toxicTank', 1540, 1500],
  ['crate', 1680, 1480], ['crate', 1776, 1480], ['crate', 1728, 1390],
  ['vendingCola', 1900, 1520], ['vendingSnack', 2020, 1500],
  ['barrelBlue', 420, 1180], ['barrelBlue', 520, 1180],
];

const CRYPT_PROPS = [
  ['archStone', 1200, 470], ['statueKnight', 1020, 600], ['statueSaint', 1380, 600],
  ['statueSaint', 1200, 1330],
  ['crystalPink', 600, 640], ['crystalViolet', 720, 700], ['crystalViolet', 1720, 640], ['crystalPink', 1840, 700],
  ['crystalPink', 620, 1180], ['crystalViolet', 740, 1240], ['crystalViolet', 1680, 1180], ['crystalPink', 1800, 1240],
  ['bones', 880, 740], ['bones', 1480, 1180],
  ['statueKnight', 1650, 1330], ['crystalPink', 1480, 520], ['crystalViolet', 920, 540], ['bones', 1560, 620],
  ['bones', 420, 560], ['crystalViolet', 340, 500], ['crystalPink', 360, 680], ['crystalViolet', 460, 740],
  ['bones', 1920, 1380], ['crystalPink', 2020, 1300], ['crystalViolet', 2070, 1420],
  ['bones', 760, 1480], ['crystalPink', 650, 1420], ['crystalViolet', 860, 1510],
  ['bones', 1050, 1500], ['bones', 1350, 1500],
  ['crystalPink', 450, 1400], ['crystalViolet', 550, 1460], ['crystalPink', 1880, 520], ['crystalViolet', 1980, 580],
];

const GATE_Y = 900;
const GATE_HALF = 96;

const SCENES = [
  {
    id: 'lot', name: 'ESTACIONAMIENTO NEÓN', paint: 'lot', exit: 'right',
    neon: '#7df9ff', rgb: '125,249,255', overlay: 'rgba(8, 12, 28, 0.28)',
    wall: { sheet: 'sfA4', sx: 480, sy: 144, src: 96, cell: 192, overlay: 'rgba(8, 12, 30, 0.35)' },
    props: LOT_PROPS, hazardPads: LOT_HAZARD_PADS, hazardSolid: true, signs: WALL_SIGNS,
    lanes: SCENE0_LANES, npcs: NPCS0, toast: '',
  },
  {
    id: 'park', name: 'PARQUE DE LAS SOMBRAS', paint: 'park', exit: 'left',
    neon: '#7dffc8', rgb: '125,255,200', overlay: 'rgba(8, 26, 24, 0.22)',
    wall: { sheet: 'sfA4', sx: 672, sy: 144, src: 96, cell: 192, overlay: 'rgba(10, 36, 30, 0.44)' },
    props: PARK_PROPS, hazardPads: [], signs: null,
    lanes: [], npcs: [],
    toast: 'Parque de las Sombras: los senderos ocultan emboscadas. Mantén la distancia.',
  },
  {
    id: 'factory', name: 'FÁBRICA OXIDADA', paint: 'factory', exit: 'right',
    neon: '#ffbe5a', rgb: '255,190,90', overlay: 'rgba(34, 16, 8, 0.26)',
    wall: { sheet: 'sfA4', sx: 576, sy: 144, src: 96, cell: 192, overlay: 'rgba(44, 20, 8, 0.44)' },
    props: FACTORY_PROPS, hazardPads: [[760, 700], [1640, 700], [760, 1100], [1640, 1100]], signs: null,
    lanes: [], npcs: [],
    toast: 'Fábrica Oxidada: los tanques verdes explotan en cadena. ¡Dispárales desde lejos!',
  },
  {
    id: 'crypt', name: 'CRIPTA ABISAL', paint: 'crypt', exit: 'left',
    neon: '#c39bff', rgb: '195,155,255', overlay: 'rgba(16, 6, 34, 0.44)',
    wall: { sheet: 'dgnA4', sx: 0, sy: 384, src: 96, cell: 192, overlay: 'rgba(26, 10, 48, 0.52)' },
    props: CRYPT_PROPS, hazardPads: [], signs: null,
    lanes: [], npcs: [],
    toast: 'Cripta Abisal: los cristales brillan con energía antigua. Algo enorme despierta aquí.',
  },
];

let scene = 0;
let exitGate = null;
let transition = null;

function SC() {
  return SCENES[scene];
}

const props = [];
const obstacles = [];

let W = 0, H = 0, DPR = 1, vignette = null;
let state = 'menu';
let player, bullets, enemyShots, enemies, particles, pickups, explosions, cam;
let grenades = 0, thrown = [];
let shake, score, wave, toSpawn, spawnTimer, waveTimer, banner;
let money, weapon, owned, upgrades;
let best = loadBest(), newRecord = false;
let uiTime = 0, lastHitSfx = 0;
let fx, scorch, traffic, trafficTimer, carWarn, strikes, waves, powers, flashT, powerPulseT;
let dialogue = null, toast = null, seenIntro = false, seenNadeHint = false;

let audioCtx = null;

const keys = new Set();
const mouse = { x: 0, y: 0, down: false };

function rand(a, b) {
  return a + Math.random() * (b - a);
}

function loadBest() {
  try {
    return parseInt(localStorage.getItem('sector-neon-best') || '0', 10) || 0;
  } catch (e) {
    return 0;
  }
}

function saveBest() {
  try {
    localStorage.setItem('sector-neon-best', String(best));
  } catch (e) {}
}

function ensureAudio() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    musicInit();
  } catch (e) {}
}

function sfx(f1, f2, dur, type, vol) {
  if (!audioCtx) return;
  try {
    const t = audioCtx.currentTime;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f1, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(1, f2), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(audioCtx.destination);
    o.start(t);
    o.stop(t + dur + 0.03);
  } catch (e) {}
}

function sShoot(id) {
  if (id === 'crossbow') sfx(560, 220, 0.1, 'triangle', 0.045);
  else if (id === 'rifle') sfx(1000, 260, 0.09, 'sawtooth', 0.045);
  else if (id === 'taser') sfx(1500, 480, 0.08, 'square', 0.03);
  else if (id === 'launcher') sfx(220, 70, 0.16, 'sawtooth', 0.055);
  else if (id === 'harpoon') sfx(1300, 200, 0.14, 'sawtooth', 0.05);
  else sfx(780, 320, 0.07, 'triangle', 0.03);
}

function sBuy() {
  sfx(660, 990, 0.1, 'triangle', 0.06);
  setTimeout(() => sfx(990, 1320, 0.16, 'triangle', 0.055), 90);
}

function sEquip() {
  sfx(520, 780, 0.09, 'triangle', 0.045);
}

function sDeny() {
  sfx(160, 110, 0.14, 'square', 0.045);
}

function sBoom() {
  sfx(150, 38, 0.4, 'sawtooth', 0.085);
  setTimeout(() => sfx(90, 30, 0.3, 'square', 0.05), 30);
}

function sHit() {
  const n = performance.now();
  if (n - lastHitSfx < 45) return;
  lastHitSfx = n;
  sfx(320, 170, 0.06, 'square', 0.032);
}

function sKill() {
  sfx(240, 50, 0.2, 'sawtooth', 0.05);
}

function sHurt() {
  sfx(150, 40, 0.3, 'square', 0.075);
}

function sWave() {
  sfx(440, 440, 0.12, 'triangle', 0.05);
  setTimeout(() => sfx(660, 660, 0.16, 'triangle', 0.05), 110);
}

function sOver() {
  sfx(400, 320, 0.25, 'sawtooth', 0.05);
  setTimeout(() => sfx(300, 220, 0.3, 'sawtooth', 0.05), 220);
  setTimeout(() => sfx(200, 70, 0.6, 'sawtooth', 0.06), 460);
}

function sDash() {
  sfx(540, 990, 0.12, 'sine', 0.045);
}

function sPickup() {
  sfx(660, 880, 0.12, 'sine', 0.05);
  setTimeout(() => sfx(880, 1180, 0.14, 'sine', 0.045), 80);
}

function sOrb() {
  sfx(230, 120, 0.2, 'sawtooth', 0.03);
}

function sThrow() {
  sfx(280, 880, 0.14, 'triangle', 0.04);
}

function sBomb() {
  sfx(170, 44, 0.36, 'sawtooth', 0.055);
  setTimeout(() => sfx(90, 36, 0.24, 'square', 0.04), 30);
}

function sBossWind() {
  sfx(110, 230, 0.42, 'sawtooth', 0.045);
}

function sBossDown() {
  sfx(280, 60, 0.5, 'sawtooth', 0.07);
  setTimeout(() => sfx(180, 40, 0.6, 'square', 0.06), 200);
}

function sFuse() {
  sfx(760, 1240, 0.07, 'square', 0.03);
}

function sHorn() {
  sfx(392, 392, 0.15, 'square', 0.028);
  setTimeout(() => sfx(494, 494, 0.22, 'square', 0.026), 120);
}

function sTp() {
  sfx(320, 1500, 0.16, 'sine', 0.045);
}

function sBeep() {
  sfx(700, 900, 0.04, 'triangle', 0.03);
}

function sShield() {
  sfx(300, 760, 0.28, 'sine', 0.06);
  setTimeout(() => sfx(760, 1140, 0.22, 'triangle', 0.045), 110);
}

function sShieldHit() {
  sfx(520, 210, 0.12, 'triangle', 0.055);
  setTimeout(() => sfx(880, 620, 0.1, 'sine', 0.035), 50);
}

function sShieldBreak() {
  sfx(660, 140, 0.24, 'sine', 0.05);
}

function sTurbo() {
  sfx(240, 980, 0.26, 'sawtooth', 0.045);
  setTimeout(() => sfx(480, 1320, 0.18, 'triangle', 0.035), 90);
}

function sMeteor() {
  sfx(1300, 220, 0.7, 'sawtooth', 0.04);
}

function sThunder() {
  sfx(1200, 120, 0.22, 'square', 0.05);
  setTimeout(() => sfx(180, 44, 0.36, 'sawtooth', 0.07), 40);
}

const MUSIC_VOL = 0.42;
const MUSIC_TRACKS = {
  menu: {
    bpm: 100, root: 45,
    chords: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]],
    kick: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    bass: [0, -1, -1, -1, -1, -1, -1, -1, 7, -1, -1, -1, -1, -1, 12, -1],
    arp: [0, -1, -1, -1, 2, -1, -1, -1, 1, -1, -1, -1, 3, -1, -1, -1],
    pad: true, padVol: 0.03, padOct: 12,
    bassOct: -12, bassLen: 6, bassVol: 0.1,
    arpOct: 24, arpVol: 0.045,
  },
  lot: {
    bpm: 124, root: 45,
    chords: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]],
    kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hat: [0, 0, 0.8, 0, 0, 0, 0.8, 0, 0, 0, 0.8, 0, 0, 0, 0.8, 0],
    openHat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0],
    bass: [0, -1, 0, -1, 12, -1, 0, -1, 0, -1, 7, -1, 12, -1, 7, -1],
    arp: [0, 1, 2, 3, 2, 1, 0, 1, 0, 2, 1, 3, 2, 1, 2, 3],
    pad: true, padVol: 0.022,
    bassOct: -12, bassLen: 1.6, bassVol: 0.13,
    arpOct: 24, arpVol: 0.055,
  },
  park: {
    bpm: 108, root: 50,
    chords: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]],
    kick: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
    snare: [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    hat: [0, 0.6, 0, 0.6, 0, 0.6, 0, 0.6, 0, 0.6, 0, 0.6, 0, 0.6, 0, 0.6],
    bass: [0, -1, -1, -1, -1, -1, 7, -1, 0, -1, -1, -1, -1, -1, 12, -1],
    arp: [0, -1, 2, -1, 1, -1, 3, -1, 2, -1, 1, -1, 0, -1, 2, -1],
    pad: true, padVol: 0.028,
    bassOct: -12, bassLen: 3, bassVol: 0.11,
    arpOct: 12, arpVol: 0.06,
  },
  factory: {
    bpm: 140, root: 40,
    chords: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]],
    kick: [1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hat: [0, 0.7, 0, 0.7, 0, 0.7, 0, 0.7, 0, 0.7, 0, 0.7, 0, 0.7, 0, 0.7],
    clank: [0, 0, 0, 0, 0, 0, 0.9, 0, 0, 0, 0, 0, 0, 0, 0.9, 0],
    bass: [0, 0, 12, 0, 0, 0, 10, 0, 0, 0, 12, 0, 7, 0, 12, 0],
    arp: [0, -1, -1, 1, -1, -1, 2, -1, 0, -1, -1, 1, -1, -1, 2, -1],
    stab: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
    pad: true, padVol: 0.02,
    bassOct: 0, bassLen: 1.1, bassVol: 0.12,
    arpOct: 24, arpVol: 0.045,
    stabOct: 24, stabDur: 0.16, stabVol: 0.045,
  },
  crypt: {
    bpm: 92, root: 48,
    chords: [[0, 3, 7], [-4, 0, 3], [5, 8, 12], [7, 11, 14]],
    kick: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    tom: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hat: [0, 0, 0.5, 0, 0, 0, 0.5, 0, 0, 0, 0.5, 0, 0, 0, 0.5, 0],
    bass: [0, -1, -1, -1, -1, -1, -1, -1, 0, -1, -1, -1, -1, -1, 7, -1],
    bell: [0, -1, -1, -1, 2, -1, -1, -1, 1, -1, -1, -1, 3, -1, -1, -1],
    pad: true, padVol: 0.03,
    bassOct: -12, bassLen: 4, bassVol: 0.11,
    bellOct: 24, bellVol: 0.06,
    deep: true,
  },
  boss: {
    bpm: 152, root: 42,
    chords: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]],
    kick: [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0.8],
    hat: [0.5, 0.3, 0.5, 0.3, 0.5, 0.3, 0.5, 0.3, 0.5, 0.3, 0.5, 0.3, 0.5, 0.3, 0.5, 0.3],
    bass: [0, 0, 12, 0, 0, 12, 0, 12, 0, 0, 12, 0, 7, 12, 0, 12],
    arp: [0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1, 0, 1, 2, 3],
    stab: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0],
    pad: true, padVol: 0.02,
    bassOct: 0, bassLen: 1, bassVol: 0.13,
    arpOct: 24, arpVol: 0.05,
    stabOct: 24, stabDur: 0.18, stabVol: 0.05,
  },
  bigIron: {
    bpm: 86, root: 38,
    chords: [[0, 3, 7], [-4, 0, 3], [5, 8, 12], [7, 11, 14]],
    kick: [0, 0, 0, 0, 0.8, 0, 0, 0, 0, 0, 0, 0, 0.8, 0, 0, 0],
    timp: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0],
    snare: [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
    clank: [0, 0, 0, 0, 0, 0, 0.8, 0, 0, 0, 0, 0, 0, 0, 0.8, 0],
    bass: [0, -1, -1, -1, -1, -1, 7, -1, 0, -1, -1, -1, -1, -1, 12, -1],
    stab: [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0],
    bell: [0, -1, -1, -1, -1, -1, -1, -1, 2, -1, -1, -1, -1, -1, 1, -1],
    pad: true, padVol: 0.03,
    bassOct: 0, bassLen: 3, bassVol: 0.12,
    stabOct: 12, stabDur: 0.45, stabVol: 0.055,
    bellOct: 24, bellVol: 0.055,
    deep: true,
  },
  bigCock: {
    bpm: 100, root: 40,
    chords: [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [7, 11, 14]],
    kick: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0],
    tom: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    snare: [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0.8],
    hat: [0, 0.5, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0.5],
    bass: [0, -1, -1, -1, 7, -1, -1, -1, 0, -1, -1, -1, 12, -1, 7, -1],
    bell: [0, -1, -1, -1, 2, -1, -1, -1, 1, -1, -1, -1, 3, -1, -1, -1],
    stab: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
    pad: true, padVol: 0.028, padBright: true,
    bassOct: 0, bassLen: 2, bassVol: 0.11,
    bellOct: 24, bellVol: 0.065,
    stabOct: 24, stabDur: 0.25, stabVol: 0.045,
  },
  bigDeath: {
    bpm: 76, root: 36,
    chords: [[0, 3, 7], [-4, 0, 3], [5, 8, 12], [7, 11, 14]],
    timp: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    tom: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    snare: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.7, 0],
    bass: [0, -1, -1, -1, -1, -1, -1, -1, 0, -1, -1, -1, -1, -1, 7, -1],
    bell: [0, -1, -1, -1, -1, -1, -1, -1, 2, -1, -1, -1, 1, -1, -1, -1],
    stab: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
    pad: true, padVol: 0.035,
    bassOct: 0, bassLen: 5, bassVol: 0.1,
    bellOct: 24, bellVol: 0.055,
    stabOct: 12, stabDur: 0.7, stabVol: 0.04,
    deep: true,
  },
  bigDemon: {
    bpm: 116, root: 42,
    chords: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]],
    kick: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0.8],
    hat: [0.6, 0.4, 0.6, 0.4, 0.6, 0.4, 0.6, 0.4, 0.6, 0.4, 0.6, 0.4, 0.6, 0.4, 0.6, 0.4],
    bass: [0, 0, 12, 0, 0, 12, 0, 12, 0, 0, 12, 0, 7, 12, 0, 12],
    arp: [0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1, 0, 1, 2, 3],
    stab: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0],
    pad: true, padVol: 0.03, padBright: true,
    bassOct: 0, bassLen: 1, bassVol: 0.13,
    arpOct: 24, arpVol: 0.045,
    stabOct: 24, stabDur: 0.2, stabVol: 0.05,
  },
};

const music = {
  ready: false, master: null, bus: null, comp: null, delay: null, noise: null,
  name: null, track: null, step: 0, next: 0, timer: null, intense: false, gainTarget: 0,
};

function mFreq(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

function mTone(t, midi, dur, type, vol, att, lp) {
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  const f = audioCtx.createBiquadFilter();
  o.type = type;
  o.frequency.setValueAtTime(mFreq(midi), t);
  f.type = 'lowpass';
  f.frequency.setValueAtTime(lp, t);
  f.frequency.exponentialRampToValueAtTime(Math.max(90, lp * 0.32), t + dur);
  f.Q.value = 0.8;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + att);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(f);
  f.connect(g);
  g.connect(music.bus);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function mNoise(t, dur, vol, type, freq, q) {
  const src = audioCtx.createBufferSource();
  src.buffer = music.noise;
  const f = audioCtx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q || 1;
  const g = audioCtx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f);
  f.connect(g);
  g.connect(music.bus);
  src.start(t);
  src.stop(t + dur + 0.02);
}

function mKick(t, v, deep) {
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(deep ? 120 : 160, t);
  o.frequency.exponentialRampToValueAtTime(deep ? 32 : 46, t + (deep ? 0.42 : 0.16));
  g.gain.setValueAtTime(0.55 * v, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + (deep ? 0.6 : 0.24));
  o.connect(g);
  g.connect(music.bus);
  o.start(t);
  o.stop(t + 0.65);
}

function mSnare(t, v) {
  mNoise(t, 0.16, 0.2 * v, 'bandpass', 1900, 1.1);
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type = 'triangle';
  o.frequency.setValueAtTime(190, t);
  o.frequency.exponentialRampToValueAtTime(120, t + 0.09);
  g.gain.setValueAtTime(0.16 * v, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  o.connect(g);
  g.connect(music.bus);
  o.start(t);
  o.stop(t + 0.15);
}

function mHat(t, v, open) {
  mNoise(t, open ? 0.15 : 0.04, (open ? 0.085 : 0.05) * v, 'highpass', 7600, 0.7);
}

function mTom(t, v) {
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(250, t);
  o.frequency.exponentialRampToValueAtTime(105, t + 0.2);
  g.gain.setValueAtTime(0.28 * v, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
  o.connect(g);
  g.connect(music.bus);
  o.start(t);
  o.stop(t + 0.28);
}

function mTimpani(t, v) {
  mKick(t, v * 0.85, true);
  mNoise(t, 0.28, 0.07 * v, 'lowpass', 280, 1);
}

function mClank(t, v) {
  mNoise(t, 0.09, 0.09 * v, 'bandpass', 3300, 9);
  mNoise(t, 0.04, 0.05 * v, 'highpass', 6200, 1);
}

function mBass(t, midi, dur, vol) {
  mTone(t, midi, dur, 'sawtooth', vol, 0.006, 640);
}

function mPluck(t, midi, vol, type) {
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type = type || 'triangle';
  o.frequency.setValueAtTime(mFreq(midi), t);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
  o.connect(g);
  g.connect(music.bus);
  g.connect(music.delay);
  o.start(t);
  o.stop(t + 0.28);
}

function mStab(t, notes, vol, dur) {
  for (const n of notes) mTone(t, n, dur, 'sawtooth', vol, 0.012, 1900);
}

function mBell(t, midi, vol) {
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(mFreq(midi), t);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
  o.connect(g);
  g.connect(music.bus);
  g.connect(music.delay);
  o.start(t);
  o.stop(t + 1.3);
}

function mPad(t, notes, dur, vol, bright) {
  for (const n of notes) {
    for (const det of [-5, 5]) {
      const o = audioCtx.createOscillator();
      const f = audioCtx.createBiquadFilter();
      const g = audioCtx.createGain();
      o.type = bright ? 'sawtooth' : 'triangle';
      o.frequency.setValueAtTime(mFreq(n), t);
      o.detune.value = det;
      f.type = 'lowpass';
      f.frequency.value = bright ? 1500 : 760;
      f.Q.value = 0.5;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + dur * 0.4);
      g.gain.linearRampToValueAtTime(0.0001, t + dur);
      o.connect(f);
      f.connect(g);
      g.connect(music.bus);
      o.start(t);
      o.stop(t + dur + 0.1);
    }
  }
}

function musicScheduleStep(t, s) {
  const tr = music.track;
  if (!tr) return;
  const i = s % 16;
  const bar = Math.floor(s / 16) % tr.chords.length;
  const chord = tr.chords[bar];
  const base = tr.root + chord[0];
  const spb = 60 / tr.bpm / 4;
  const kick = tr.kick ? tr.kick[i] : 0;
  if (kick) mKick(t, kick, tr.deep);
  if (tr.timp && tr.timp[i]) mTimpani(t, tr.timp[i]);
  if (tr.snare && tr.snare[i]) mSnare(t, tr.snare[i]);
  if (tr.tom && tr.tom[i]) mTom(t, tr.tom[i]);
  if (tr.hat && tr.hat[i]) mHat(t, tr.hat[i], false);
  if (tr.openHat && tr.openHat[i]) mHat(t, tr.openHat[i], true);
  if (tr.clank && tr.clank[i]) mClank(t, tr.clank[i]);
  if (tr.bass && tr.bass[i] >= 0) {
    mBass(t, base + tr.bass[i] + (tr.bassOct || 0), spb * (tr.bassLen || 1.6), tr.bassVol || 0.11);
  }
  if (tr.arp && tr.arp[i] >= 0) {
    const a = tr.arp[i];
    const n = a === 3 ? 12 : chord[a % 3];
    mPluck(t, base + n + (tr.arpOct || 0), tr.arpVol || 0.05, tr.arpType);
  }
  if (tr.stab && tr.stab[i]) {
    const notes = chord.map((n) => base + n + (tr.stabOct || 0));
    mStab(t, notes, tr.stabVol || 0.045, tr.stabDur || 0.18);
  }
  if (tr.bell && tr.bell[i] >= 0) {
    const b = tr.bell[i];
    const n = b === 3 ? 12 : chord[b % 3];
    mBell(t, base + n + (tr.bellOct || 0), tr.bellVol || 0.055);
  }
  if (tr.pad && i === 0) {
    const notes = chord.map((n) => base + n + (tr.padOct || 0));
    mPad(t, notes, (60 / tr.bpm) * 4, tr.padVol || 0.025, tr.padBright);
  }
  if (music.intense) {
    if (i % 2 === 1) mHat(t, 0.35, false);
    if (i === 6 || i === 14) mKick(t, 0.55, tr.deep);
    if (i % 4 === 2) mPluck(t, base + chord[(i >> 2) % 3] + 36, 0.035, 'sawtooth');
  }
}

function musicScheduler() {
  if (!audioCtx || !music.ready || !music.track || audioCtx.state !== 'running') return;
  const now = audioCtx.currentTime;
  if (music.next < now) music.next = now + 0.02;
  const spb = 60 / music.track.bpm / 4;
  while (music.next < now + 0.3) {
    musicScheduleStep(music.next, music.step);
    music.step++;
    music.next += spb;
  }
}

function musicInit() {
  if (music.ready || !audioCtx) return;
  try {
    const ctx = audioCtx;
    music.master = ctx.createGain();
    music.master.gain.value = 0.0001;
    music.comp = ctx.createDynamicsCompressor();
    music.comp.threshold.value = -18;
    music.comp.knee.value = 14;
    music.comp.ratio.value = 4;
    music.comp.attack.value = 0.004;
    music.comp.release.value = 0.2;
    music.bus = ctx.createGain();
    music.bus.gain.value = 1;
    music.bus.connect(music.master);
    music.master.connect(music.comp);
    music.comp.connect(ctx.destination);
    music.delay = ctx.createDelay(0.6);
    music.delay.delayTime.value = 0.27;
    const fb = ctx.createGain();
    fb.gain.value = 0.3;
    const wet = ctx.createGain();
    wet.gain.value = 0.16;
    music.delay.connect(fb);
    fb.connect(music.delay);
    music.delay.connect(wet);
    wet.connect(music.bus);
    const len = Math.floor(ctx.sampleRate * 1.2);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    music.noise = buf;
    music.next = ctx.currentTime + 0.1;
    music.timer = setInterval(musicScheduler, 90);
    music.ready = true;
  } catch (e) {}
}

function musicSet(name) {
  if (!music.ready) return;
  const t = audioCtx.currentTime;
  const g = music.bus.gain;
  g.cancelScheduledValues(t);
  g.setValueAtTime(Math.max(0.0001, g.value), t);
  g.exponentialRampToValueAtTime(0.0001, t + 0.12);
  music.name = name;
  music.track = name ? MUSIC_TRACKS[name] || null : null;
  music.step = 0;
  music.next = t + 0.18;
  if (music.track) {
    g.setValueAtTime(0.0001, t + 0.13);
    g.exponentialRampToValueAtTime(1, t + 0.35);
  }
}

function musicDesired() {
  if (state === 'menu') return 'menu';
  if (state !== 'playing' && state !== 'paused' && state !== 'shop') return null;
  if (enemies) {
    const big = enemies.find((e) => e.type === 'big');
    if (big) {
      const id = big.big || 'iron';
      return 'big' + id.charAt(0).toUpperCase() + id.slice(1);
    }
    if (enemies.some((e) => e.type === 'boss')) return 'boss';
  }
  return SC().id;
}

function musicPoll() {
  if (!audioCtx || !music.ready) return;
  const want = musicDesired();
  if (want !== music.name) musicSet(want);
  music.intense = !!(enemies && enemies.some((e) => e.type === 'big' && e.enraged));
  let duck = 1;
  if (state === 'menu') duck = 0.5;
  else if (state === 'paused' || state === 'shop') duck = 0.25;
  else if (state === 'gameover') duck = 0;
  else if (dialogue) duck = 0.3;
  else if (transition) duck = 0.55;
  const target = Math.max(0.0001, MUSIC_VOL * duck);
  if (Math.abs(music.gainTarget - target) > 0.004) {
    music.gainTarget = target;
    music.master.gain.setTargetAtTime(target, audioCtx.currentTime, 0.2);
  }
}

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = Math.floor(W * DPR);
  canvas.height = Math.floor(H * DPR);
  vignette = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.55)');
  if (cam) {
    cam.x = clampCam(cam.x, W, WORLD.w);
    cam.y = clampCam(cam.y, H, WORLD.h);
  }
}

function clampCam(v, view, world) {
  if (view >= world) return world / 2;
  return Math.max(view / 2, Math.min(world - view / 2, v));
}

function buildScene() {
  const sc = SC();
  props.length = 0;
  obstacles.length = 0;
  for (const [kind, x, y] of sc.props) {
    const k = PROP_KINDS[kind];
    const ex = EXPLOSIVE[kind] || null;
    const pr = {
      kind, x, y, k, ex, alive: true,
      hp: ex ? ex.hp : 0, maxHp: ex ? ex.hp : 0,
      fuse: 0, hitT: 0, seed: Math.random(),
    };
    const o = { x: x - k.cw / 2, y: y - k.ch, w: k.cw, h: k.ch, prop: ex ? pr : null };
    pr.obs = o;
    props.push(pr);
    obstacles.push(o);
  }
  if (sc.hazardSolid) {
    for (const [x, y] of sc.hazardPads) {
      obstacles.push({ x: x - 56, y: y - 31, w: 112, h: 62 });
    }
  }
}

function resetGame() {
  scene = 0;
  LANES = SCENES[0].lanes;
  NPCS = SCENES[0].npcs;
  exitGate = null;
  transition = null;
  buildScene();
  player = {
    x: WORLD.w / 2, y: WORLD.h / 2, r: 18, speed: 285,
    hp: 3, maxHp: 3, invuln: 0, cooldown: 0, aim: 0, dir: DIR.RIGHT,
    kx: 0, ky: 0, dashT: 0, dashCd: 0, dashMax: 0.95, dashDx: 0, dashDy: 0, grenadeCd: 0,
    walkT: 0, frame: 1, moving: false,
  };
  bullets = [];
  enemyShots = [];
  thrown = [];
  grenades = 1;
  seenNadeHint = false;
  enemies = [];
  particles = [];
  pickups = [];
  explosions = [];
  fx = [];
  scorch = [];
  traffic = [];
  trafficTimer = rand(10, 14);
  carWarn = null;
  strikes = [];
  waves = [];
  powers = { meteor: 0, shield: 0, turbo: 0, shieldT: 0, turboT: 0 };
  powerPulseT = 0;
  flashT = 0;
  dialogue = null;
  toast = null;
  cam = {
    x: clampCam(player.x, W, WORLD.w),
    y: clampCam(player.y, H, WORLD.h),
  };
  shake = 0;
  score = 0;
  money = 0;
  weapon = 'pistol';
  owned = { pistol: true };
  upgrades = { dmg: 0, rate: 0, range: 0 };
  wave = 0;
  toSpawn = 0;
  spawnTimer = 0;
  waveTimer = 0.9;
  banner = { text: '', sub: '', t: 0 };
  newRecord = false;
  keys.clear();
  mouse.down = false;
}

function startGame() {
  ensureAudio();
  resetGame();
  state = 'playing';
  startWave(1);
  if (!seenIntro) {
    seenIntro = true;
    showDialogue(INTRO_TALK.map(([who, text]) => dlg(who, text)));
  }
}

function startWave(n) {
  wave = n;
  const isBoss = n % 5 === 0;
  toSpawn = isBoss ? 2 + Math.min(16, n) : n <= 4 ? 8 + n * 3 : Math.min(40, 14 + Math.round((n - 4) * 2.2));
  spawnTimer = isBoss ? 2.2 : 0;
  waveTimer = 1.6;
  if (isBoss) {
    const bid = bossForWave(n);
    banner = { text: `OLEADA ${n}`, sub: `¡${BOSSES[bid].name}!`, t: 2.4 };
    sWave();
    spawnBoss(bid);
    showDialogue(BOSS_TALK[bid].map(([who, text]) => dlg(who, text)));
  } else {
    banner = { text: `OLEADA ${n}`, sub: '', t: 2.4 };
    sWave();
  }
  if (TOASTS[n]) showToast(TOASTS[n]);
}

function aliveCap() {
  const bossy = enemies.some((e) => e.type === 'boss' || e.type === 'big');
  return Math.min(14, 7 + Math.floor(wave / 3)) + (bossy ? 3 : 0);
}

function pickType() {
  const id = SC().id;
  const pool = [];
  const add = (type, weight) => {
    if (weight > 0) pool.push([type, weight]);
  };
  add('grunt', 3);
  add('fast', wave >= 2 ? 2.4 : 0);
  add('bandit', wave >= 3 && id === 'lot' ? 2.6 : wave >= 4 && id !== 'crypt' ? 1.6 : 0);
  add('tank', wave >= 4 ? (id === 'factory' ? 2.2 : 1.4) : 0);
  add('wraith', wave >= 3 && id !== 'lot' ? 2 : 0);
  add('thug', wave >= 6 && id !== 'lot' ? 1.8 : 0);
  add('thug', wave >= 11 && id === 'factory' ? 1.2 : 0);
  add('reaper', wave >= 11 && (id === 'factory' || id === 'crypt') ? 1.6 : 0);
  add('ninja', wave >= 16 && id === 'crypt' ? 2.2 : 0);
  let total = 0;
  for (const p of pool) total += p[1];
  let r = Math.random() * total;
  for (const p of pool) {
    r -= p[1];
    if (r <= 0) return p[0];
  }
  return 'grunt';
}

function inView(x, y, m) {
  return x > cam.x - W / 2 - m && x < cam.x + W / 2 + m &&
         y > cam.y - H / 2 - m && y < cam.y + H / 2 + m;
}

function faceDir(dx, dy) {
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? DIR.RIGHT : DIR.LEFT;
  return dy >= 0 ? DIR.DOWN : DIR.UP;
}

function aimDir(a) {
  return faceDir(Math.cos(a), Math.sin(a));
}

function circleRectOverlap(cx, cy, r, rect) {
  const nx = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
  const ny = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
  const dx = cx - nx, dy = cy - ny;
  return dx * dx + dy * dy < r * r;
}

function collideCircleRect(c, rect) {
  const nx = Math.max(rect.x, Math.min(c.x, rect.x + rect.w));
  const ny = Math.max(rect.y, Math.min(c.y, rect.y + rect.h));
  const dx = c.x - nx, dy = c.y - ny;
  const d2 = dx * dx + dy * dy;
  if (d2 >= c.r * c.r) return false;
  if (d2 > 0.0001) {
    const d = Math.sqrt(d2);
    const push = c.r - d;
    c.x += (dx / d) * push;
    c.y += (dy / d) * push;
    return true;
  }
  const l = c.x - rect.x, rr = rect.x + rect.w - c.x;
  const t = c.y - rect.y, b = rect.y + rect.h - c.y;
  const m = Math.min(l, rr, t, b);
  if (m === l) c.x = rect.x - c.r;
  else if (m === rr) c.x = rect.x + rect.w + c.r;
  else if (m === t) c.y = rect.y - c.r;
  else c.y = rect.y + rect.h + c.r;
  return true;
}

function findSpawnPoint(def) {
  const margin = 80;
  const left = cam.x - W / 2 - margin, right = cam.x + W / 2 + margin;
  const top = cam.y - H / 2 - margin, bottom = cam.y + H / 2 + margin;
  let bx = (BOUNDS.x0 + BOUNDS.x1) / 2, by = (BOUNDS.y0 + BOUNDS.y1) / 2;

  for (let i = 0; i < 40; i++) {
    const side = Math.floor(Math.random() * 4);
    let x, y;
    if (side === 0) {
      x = rand(left, right);
      y = top;
    } else if (side === 1) {
      x = rand(left, right);
      y = bottom;
    } else if (side === 2) {
      x = left;
      y = rand(top, bottom);
    } else {
      x = right;
      y = rand(top, bottom);
    }
    x = Math.max(BOUNDS.x0 + def.r, Math.min(BOUNDS.x1 - def.r, x));
    y = Math.max(BOUNDS.y0 + def.r, Math.min(BOUNDS.y1 - def.r, y));
    bx = x;
    by = y;
    if (inView(x, y, 26)) continue;
    let blocked = false;
    for (const o of obstacles) {
      if (circleRectOverlap(x, y, def.r + 6, o)) {
        blocked = true;
        break;
      }
    }
    if (!blocked) break;
  }
  return [bx, by];
}

function spawnEnemy(type) {
  if (!type) type = pickType();
  if (type === 'boss') {
    spawnBoss(bossForWave(Math.max(5, wave)));
    return;
  }
  const def = ENEMY_DEFS[type];
  const pos = findSpawnPoint(def);
  const bx = pos[0], by = pos[1];
  const hp = def.hp(wave);
  enemies.push({
    type, x: bx, y: by, r: def.r, hp, maxHp: hp,
    speed: def.speed(wave) * rand(0.92, 1.08),
    img: def.img, bx: def.bx, by: def.by, scale: def.scale,
    color: def.color, glow: def.glow || def.color, score: def.score + (def.isBoss ? wave * 100 : 0),
    cash: def.cash, drop: def.drop,
    dir: faceDir(player.x - bx, player.y - by),
    walkT: Math.random() * 4, frame: 1, seed: Math.random(),
    flash: 0, kx: 0, ky: 0, slowT: 0, carCd: 0,
    avoidSide: Math.random() < 0.5 ? 1 : -1,
    shootCd: rand(0.9, 1.8), powerCd: rand(0.9, 2.6),
    chargeCd: 1.8 + Math.random() * 0.8, wind: 0, chargeT: 0, cdx: 0, cdy: 0,
    sayText: '', sayT: 0,
  });
}

function spawnBoss(bid) {
  const def = BOSSES[bid];
  const pos = findSpawnPoint(def);
  const bx = pos[0], by = pos[1];
  const hp = def.hp(wave);
  const e = {
    type: 'boss', boss: bid, x: bx, y: by, r: def.r, hp, maxHp: hp,
    speed: def.speed(wave) * rand(0.96, 1.04),
    img: def.img, bx: def.bx, by: def.by, scale: def.scale,
    color: def.color, glow: def.glow, score: def.score + wave * 100,
    cash: def.cash, drop: def.drop,
    dir: faceDir(player.x - bx, player.y - by),
    walkT: Math.random() * 4, frame: 1, seed: Math.random(),
    flash: 0, kx: 0, ky: 0, slowT: 0, carCd: 0,
    avoidSide: Math.random() < 0.5 ? 1 : -1,
    shootCd: rand(1.2, 2.0),
    chargeCd: 1.8 + Math.random() * 0.8, wind: 0, chargeT: 0, cdx: 0, cdy: 0,
    phase2: false, tpCd: rand(2.4, 3.4), summonCd: rand(4.2, 6.0),
    boltCd: rand(1.3, 2.0), waveCd: rand(2.6, 3.4),
    sayText: '', sayT: 0,
  };
  enemies.push(e);
  return e;
}

function spawnBig(x, y, bid) {
  const def = BIGS[bid];
  const hp = def.hp(wave);
  const e = {
    type: 'big', big: bid, x, y, r: def.r, hp, maxHp: hp,
    speed: def.speed(wave),
    img: def.img, row: def.row, cell: def.cell, scale: def.scale,
    color: def.color, glow: def.glow, score: def.score + wave * 100,
    cash: def.cash, drop: def.drop,
    dir: faceDir(player.x - x, player.y - y),
    walkT: Math.random() * 4, frame: 1, seed: Math.random(),
    flash: 0, kx: 0, ky: 0, slowT: 0, carCd: 0,
    avoidSide: Math.random() < 0.5 ? 1 : -1,
    riseT: 1.0, slamCd: rand(2.6, 3.6), summonCd: rand(5.5, 7.5), enraged: false,
    sayText: '', sayT: 0,
  };
  enemies.push(e);
  banner = { text: 'BIG MONSTER', sub: def.name, t: 2.8 };
  sHorn();
  shake = Math.min(26, shake + 12);
  flashT = Math.max(flashT, 0.3);
  playFx('bigboom', x, y - 24, 1.15);
  explosions.push({ x, y, r: 170, t: 0.5, max: 0.5 });
  addParticles(x, y, def.color, 30, 70, 460, 0.3, 0.8, 5);
  showDialogue(BIG_TALK[bid].map(([who, text]) => dlg(who, text)));
  return e;
}

function steerAvoid(e, ax, ay) {
  const probe = e.r + 34;
  const blockedAt = (x, y) => {
    if (x < BOUNDS.x0 + e.r || x > BOUNDS.x1 - e.r ||
        y < BOUNDS.y0 + e.r || y > BOUNDS.y1 - e.r) return true;
    for (const o of obstacles) {
      if (x > o.x - 8 && x < o.x + o.w + 8 && y > o.y - 8 && y < o.y + o.h + 8) return true;
    }
    return false;
  };
  if (!blockedAt(e.x + ax * probe, e.y + ay * probe)) return [ax, ay];
  for (const side of [e.avoidSide, -e.avoidSide]) {
    const nx = ax * 0.35 - ay * side;
    const ny = ay * 0.35 + ax * side;
    const l = Math.hypot(nx, ny) || 1;
    if (!blockedAt(e.x + (nx / l) * probe, e.y + (ny / l) * probe)) return [nx / l, ny / l];
  }
  const side = e.avoidSide;
  const nx = ax * 0.35 - ay * side;
  const ny = ay * 0.35 + ax * side;
  const l = Math.hypot(nx, ny) || 1;
  return [nx / l, ny / l];
}

function moveEnemy(e, mvx, mvy, dt) {
  e.x += (mvx + e.kx) * dt;
  e.y += (mvy + e.ky) * dt;
  const kd = Math.exp(-10 * dt);
  e.kx *= kd;
  e.ky *= kd;
  for (const o of obstacles) collideCircleRect(e, o);
  e.x = Math.max(BOUNDS.x0 + e.r, Math.min(BOUNDS.x1 - e.r, e.x));
  e.y = Math.max(BOUNDS.y0 + e.r, Math.min(BOUNDS.y1 - e.r, e.y));
}

function enemyShot(x, y, angle, speed, r, color, kind) {
  enemyShots.push({
    x, y,
    vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
    r, life: 4.4, color: color || '#c084fc', kind: kind || 'orb',
  });
}

function fireEnemyPower(e, ux, uy, dist) {
  const p = player;
  const base = Math.atan2(uy, ux);
  const ox = e.x + ux * 14, oy = e.y - 10 + uy * 14;
  if (e.type === 'grunt') {
    enemyShot(ox, oy, base, 215, 8, '#8ee05a', 'orb');
    addParticles(ox, oy, '#8ee05a', 6, 40, 170, 0.15, 0.35, 3);
  } else if (e.type === 'fast') {
    enemyShot(ox, oy, base - 0.14, 265, 6, '#c46bff', 'orb');
    enemyShot(ox, oy, base + 0.14, 265, 6, '#c46bff', 'orb');
    addParticles(ox, oy, '#c46bff', 6, 45, 190, 0.15, 0.35, 3);
  } else if (e.type === 'bandit') {
    enemyShot(ox, oy, base, 370, 6, '#ffd166', 'knife');
    addParticles(ox, oy, '#ffd166', 5, 50, 200, 0.12, 0.3, 3);
  } else if (e.type === 'ninja') {
    for (const off of [-0.24, 0, 0.24]) {
      enemyShot(ox, oy, base + off, 310, 5, '#ff5a7a', 'shard');
    }
    addParticles(ox, oy, '#ff5a7a', 7, 50, 210, 0.12, 0.3, 3);
  } else if (e.type === 'tank') {
    strikes.push({
      kind: 'blast', x: p.x, y: p.y - 8, t: 1.0, max: 1.0,
      radius: 112, dmg: 1, color: '#b388ff',
    });
    addParticles(e.x, e.y - 16, '#b388ff', 10, 40, 180, 0.2, 0.45, 4);
    playFx('radiance', e.x, e.y - 14, 0.55);
  } else if (e.type === 'thug') {
    waves.push({
      x: e.x, y: e.y, r: 28, maxR: 260, spd: 270, dmg: 1,
      color: '#7ff0a0', hitPlayer: false,
    });
    addParticles(e.x, e.y, '#7ff0a0', 10, 50, 200, 0.2, 0.42, 4);
  } else {
    enemyShot(ox, oy, base, 220, 8, e.color || '#c084fc', 'orb');
  }
  sOrb();
}

function addParticles(x, y, color, count, speedMin, speedMax, lifeMin, lifeMax, size) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = rand(speedMin, speedMax);
    const life = rand(lifeMin, lifeMax);
    particles.push({
      x, y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      life, max: life,
      size: rand(size * 0.6, size),
      color,
    });
  }
}

function playFx(name, x, y, scale, opts) {
  const def = ANIM_DEFS[name];
  if (!def) return;
  opts = opts || {};
  fx.push({
    def, x, y, scale: scale || 1, age: 0,
    follow: opts.follow || null, ox: opts.ox || 0, oy: opts.oy || 0,
  });
}

function updateFx(dt) {
  for (let i = fx.length - 1; i >= 0; i--) {
    const f = fx[i];
    f.age += dt * f.def.fps;
    if (f.age >= f.def.frames.length) fx.splice(i, 1);
  }
}

function drawFx() {
  for (const f of fx) {
    const fi = Math.floor(f.age);
    if (fi < 0 || fi >= f.def.frames.length) continue;
    const frame = f.def.frames[fi];
    const bx = f.follow ? f.follow.x + f.ox : f.x;
    const by = f.follow ? f.follow.y + f.oy : f.y;
    for (const c of frame) {
      const sheet = assets[f.def.sheets[c[0] >= 100 ? 1 : 0]];
      if (!sheet) continue;
      const pat = c[0] % 100;
      const sx = (pat % 5) * 192, sy = Math.floor(pat / 5) * 192;
      const w = 192 * (c[3] / 100) * f.scale;
      const px = bx + c[1] * f.scale, py = by + c[2] * f.scale;
      ctx.save();
      ctx.translate(px, py);
      if (c[4]) ctx.rotate(c[4] * Math.PI / 180);
      if (c[5]) ctx.scale(-1, 1);
      ctx.globalAlpha = Math.max(0, Math.min(1, c[6] / 255));
      ctx.globalCompositeOperation = FX_BLEND[c[7]] || 'source-over';
      ctx.drawImage(sheet, sx, sy, 192, 192, -w / 2, -w / 2, w, w);
      ctx.restore();
    }
  }
}

function damageProp(pr, dmg) {
  if (!pr.alive || pr.fuse > 0) return;
  pr.hp -= dmg;
  pr.hitT = 0.16;
  addParticles(pr.x + rand(-16, 16), pr.y - rand(14, 44), '#ffd166', 4, 50, 200, 0.12, 0.3, 3);
  if (pr.hp <= 0) {
    pr.fuse = pr.ex.fuse;
    sFuse();
  }
}

function updateProps(dt) {
  for (let i = props.length - 1; i >= 0; i--) {
    const pr = props[i];
    if (pr.hitT > 0) pr.hitT -= dt;
    if (!pr.ex) continue;
    if (pr.fuse > 0) {
      pr.fuse -= dt;
      if (Math.random() < dt * 46) {
        addParticles(pr.x + rand(-22, 22), pr.y - rand(20, pr.k.h - 10), '#ffb703', 1, 40, 190, 0.12, 0.3, 3);
      }
      if (pr.fuse <= 0) detonateProp(i);
    } else if (pr.kind === 'redCar' || pr.kind === 'truck') {
      if (Math.random() < dt * 3.2) {
        particles.push({
          x: pr.x + rand(-24, 24), y: pr.y - pr.k.h * 0.55,
          vx: rand(-10, 10), vy: rand(-34, -18),
          life: 0.9, max: 0.9, size: rand(5, 8), color: 'rgba(170,180,195,0.35)',
        });
      }
    }
  }
}

function detonateProp(i) {
  const pr = props[i];
  const ex = pr.ex;
  props.splice(i, 1);
  const oi = obstacles.indexOf(pr.obs);
  if (oi >= 0) obstacles.splice(oi, 1);
  pr.alive = false;
  explodeAt(pr.x, pr.y - 22, ex.radius, ex.dmg, { big: ex.big, fxScale: ex.big });
}

function spawnTraffic(warn) {
  const k = TRAFFIC_KINDS[warn.kind];
  const dir = warn.dir;
  traffic.push({
    kind: warn.kind, k, dir,
    x: dir > 0 ? BOUNDS.x0 - 170 : BOUNDS.x1 + 170,
    y: LANES[warn.lane],
    vx: dir * rand(k.speed[0], k.speed[1]),
    r: k.r, hp: k.hp, maxHp: k.hp, flash: 0, seed: Math.random(),
  });
}

function updateTraffic(dt) {
  if (!LANES.length) return;
  const p = player;
  if (carWarn) {
    carWarn.t -= dt;
    if (carWarn.t <= 0) {
      spawnTraffic(carWarn);
      carWarn = null;
    }
  }
  if (trafficTimer > 0) {
    trafficTimer -= dt;
    if (trafficTimer <= 0) {
      if (!carWarn && traffic.length < 2 && state === 'playing') {
        const lane = Math.floor(Math.random() * LANES.length);
        const dir = Math.random() < 0.5 ? 1 : -1;
        const r = Math.random();
        const kind = r < 0.3 ? 'redCar' : r < 0.55 ? 'blackCar' : r < 0.8 ? 'whiteCar' : 'truck';
        carWarn = { lane, dir, kind, t: 1.05, max: 1.05 };
        sHorn();
        trafficTimer = Math.max(3.6, rand(4.6, 7.4) - wave * 0.05);
      } else {
        trafficTimer = 0.6;
      }
    }
  }
  for (let i = traffic.length - 1; i >= 0; i--) {
    const c = traffic[i];
    c.x += c.vx * dt;
    if (c.flash > 0) c.flash -= dt;
    if (Math.random() < dt * 16) {
      particles.push({
        x: c.x - c.dir * 88, y: c.y + rand(-6, 12),
        vx: -c.vx * 0.1 + rand(-8, 8), vy: rand(-18, 0),
        life: 0.32, max: 0.32, size: rand(4, 6), color: 'rgba(150,160,180,0.3)',
      });
    }
    if (Math.abs(c.x - cam.x) < W / 2 + 260) {
      for (let j = enemies.length - 1; j >= 0; j--) {
        const e = enemies[j];
        if (e.carCd > 0) continue;
        if (Math.abs(e.x - c.x) < 92 + e.r * 0.5 && Math.abs((e.y - 10) - c.y) < 30 + e.r * 0.5) {
          e.carCd = 0.75;
          e.hp -= 5;
          e.flash = 0.12;
          e.kx += c.dir * 640 * (16 / Math.max(16, e.r));
          e.ky += rand(-90, 90);
          addParticles(e.x, e.y - 10, '#ffd166', 8, 60, 320, 0.15, 0.35, 4);
          sHit();
          if (e.hp <= 0) killEnemy(j);
        }
      }
      const dx = p.x - c.x, dy = (p.y - 8) - c.y;
      if (Math.abs(dx) < 96 + p.r * 0.5 && Math.abs(dy) < 30 + p.r * 0.5) {
        hitPlayer(c.dir, 0);
      }
    }
    if ((c.dir > 0 && c.x > BOUNDS.x1 + 230) || (c.dir < 0 && c.x < BOUNDS.x0 - 230)) {
      traffic.splice(i, 1);
    }
  }
}

function updateStrikes(dt) {
  const p = player;
  for (let i = strikes.length - 1; i >= 0; i--) {
    const s = strikes[i];
    s.t -= dt;
    if (s.t > 0) continue;
    strikes.splice(i, 1);
    if (s.kind === 'meteor') {
      explodeAt(s.x, s.y, s.radius, s.dmg, { big: 1.05, fxScale: 1.05 });
    } else if (s.kind === 'thunder') {
      playFx('thunder', s.x, s.y, 1.0);
      sThunder();
      flashT = Math.max(flashT, 0.3);
      shake = Math.min(24, shake + 7);
      addParticles(s.x, s.y, '#c084fc', 16, 70, 360, 0.2, 0.5, 4);
      addParticles(s.x, s.y, '#ffffff', 8, 90, 340, 0.12, 0.3, 3);
      addParticles(s.x, s.y, '#ffd166', 8, 60, 300, 0.2, 0.5, 4);
      explosions.push({ x: s.x, y: s.y, r: s.radius * 0.9, t: 0.28, max: 0.28 });
      scorch.push({ x: s.x, y: s.y, r: 44 });
      if (scorch.length > SCORCH_MAX) scorch.shift();
      const dx = p.x - s.x, dy = (p.y - 8) - s.y;
      if (dx * dx + dy * dy < (s.radius + 8) * (s.radius + 8)) {
        const d = Math.hypot(dx, dy) || 1;
        hitPlayer(dx / d, dy / d);
      }
    } else if (s.kind === 'blast') {
      const col = s.color || '#b388ff';
      sBomb();
      addParticles(s.x, s.y, col, 18, 70, 360, 0.2, 0.5, 4);
      addParticles(s.x, s.y, '#ffffff', 8, 80, 320, 0.12, 0.3, 3);
      explosions.push({ x: s.x, y: s.y, r: s.radius, t: 0.3, max: 0.3 });
      shake = Math.min(22, shake + 4);
      const dx = p.x - s.x, dy = (p.y - 8) - s.y;
      if (dx * dx + dy * dy < (s.radius + 6) * (s.radius + 6)) {
        const d = Math.hypot(dx, dy) || 1;
        hitPlayer(dx / d, dy / d);
      }
    }
  }
}

function updateWaves(dt) {
  const p = player;
  for (let i = waves.length - 1; i >= 0; i--) {
    const w = waves[i];
    w.r += w.spd * dt;
    if (!w.visual && !w.hitPlayer) {
      const dx = p.x - w.x, dy = (p.y - 8) - w.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < w.r + 14 && d > w.r - 36) {
        w.hitPlayer = true;
        hitPlayer(dx / d, dy / d);
      }
    }
    if (w.r >= w.maxR) waves.splice(i, 1);
  }
}

function updatePowers(dt) {
  const p = player;
  for (const pw of POWERS) powers[pw.id] = Math.max(0, powers[pw.id] - dt * POWER_PASSIVE);
  if (powerPulseT > 0) powerPulseT = Math.max(0, powerPulseT - dt);
  if (powers.shieldT > 0) {
    powers.shieldT -= dt;
    for (const e of enemies) {
      const dx = e.x - p.x, dy = e.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      const rr = 74 + e.r;
      if (d < rr) {
        const push = (rr - d) * 10 * dt;
        e.x += (dx / d) * push;
        e.y += (dy / d) * push;
      }
    }
    if (powers.shieldT <= 0) {
      powers.shieldT = 0;
      addParticles(p.x, p.y - 8, '#7df9ff', 16, 60, 320, 0.2, 0.45, 3);
      sShieldBreak();
    }
  }
  if (powers.turboT > 0) {
    powers.turboT -= dt;
    if (powers.turboT <= 0) powers.turboT = 0;
    if (Math.random() < dt * 34) {
      particles.push({
        x: p.x + rand(-12, 12), y: p.y + rand(-4, 16),
        vx: rand(-24, 24) - p.kx * 0.05, vy: rand(-14, 14),
        life: 0.24, max: 0.24, size: rand(3, 5), color: '#ffd166',
      });
    }
  }
}

function throwGrenade() {
  if (state !== 'playing' || dialogue || transition || !player || player.hp <= 0) return;
  const p = player;
  if (grenades <= 0) {
    sDeny();
    return;
  }
  if (p.grenadeCd > 0) return;
  const wx = mouse.x - W / 2 + cam.x;
  const wy = mouse.y - H / 2 + cam.y;
  let dx = wx - p.x, dy = wy - (p.y - 8);
  let d = Math.hypot(dx, dy);
  if (d < 1) {
    dx = Math.cos(p.aim);
    dy = Math.sin(p.aim);
    d = 1;
  }
  const reach = Math.min(540, Math.max(150, d));
  const tx = Math.max(BOUNDS.x0 + 16, Math.min(BOUNDS.x1 - 16, p.x + (dx / d) * reach));
  const ty = Math.max(BOUNDS.y0 + 16, Math.min(BOUNDS.y1 - 16, (p.y - 8) + (dy / d) * reach));
  const dur = Math.max(0.38, Math.min(0.95, Math.hypot(tx - p.x, ty - (p.y - 8)) / 680));
  thrown.push({ sx: p.x, sy: p.y - 8, tx, ty, t: 0, dur, spin: rand(-6, 6) });
  grenades--;
  p.grenadeCd = 0.5;
  sThrow();
  addParticles(p.x, p.y - 12, '#d9e86c', 5, 40, 150, 0.15, 0.3, 3);
}

function usePower(id) {
  if (state !== 'playing' || dialogue || !player || player.hp <= 0) return;
  if (powers[id] > 0) {
    sDeny();
    return;
  }
  const p = player;
  const cd = POWER_MAP[id].cd;
  if (id === 'meteor') {
    const wx = mouse.x - W / 2 + cam.x, wy = mouse.y - H / 2 + cam.y;
    const tx = Math.max(BOUNDS.x0 + 12, Math.min(BOUNDS.x1 - 12, wx));
    const ty = Math.max(BOUNDS.y0 + 12, Math.min(BOUNDS.y1 - 12, wy));
    powers.meteor = cd;
    strikes.push({ kind: 'meteor', x: tx, y: ty, t: 0.76, max: 0.76, radius: 330, dmg: 14 + upgrades.dmg * 2 });
    playFx('meteor', tx, ty, 1.0);
    sMeteor();
  } else if (id === 'shield') {
    powers.shield = cd;
    powers.shieldT = POWER_DUR.shield;
    sShield();
    playFx('radiance', p.x, p.y - 10, 1.05, { follow: p, oy: -10 });
    flashT = Math.max(flashT, 0.18);
    waves.push({ x: p.x, y: p.y, r: 30, maxR: 190, spd: 560, dmg: 0, visual: true, color: '#7df9ff' });
    addParticles(p.x, p.y - 8, '#7df9ff', 22, 80, 420, 0.22, 0.5, 4);
    for (let k = enemies.length - 1; k >= 0; k--) {
      const e = enemies[k];
      const dx = e.x - p.x, dy = e.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < 190 + e.r) {
        e.hp -= 2;
        e.flash = 0.12;
        const kb = 560 * (16 / Math.max(16, e.r));
        e.kx += (dx / d) * kb;
        e.ky += (dy / d) * kb;
        if (e.hp <= 0) killEnemy(k);
      }
    }
    for (let k = enemyShots.length - 1; k >= 0; k--) {
      const s = enemyShots[k];
      const dx = s.x - p.x, dy = s.y - (p.y - 8);
      if (dx * dx + dy * dy < 165 * 165) {
        enemyShots.splice(k, 1);
        addParticles(s.x, s.y, '#7df9ff', 4, 50, 180, 0.12, 0.3, 3);
      }
    }
  } else if (id === 'turbo') {
    powers.turbo = cd;
    powers.turboT = POWER_DUR.turbo;
    sTurbo();
    playFx('surge', p.x, p.y - 10, 0.9, { follow: p, oy: -10 });
    addParticles(p.x, p.y - 8, '#ffd166', 20, 80, 400, 0.2, 0.45, 4);
  }
}

function tryTalk() {
  if (state !== 'playing' || dialogue || !player) return false;
  let best = null, bd = 118;
  for (const n of NPCS) {
    const d = Math.hypot(player.x - n.x, player.y - n.y);
    if (d < bd) {
      bd = d;
      best = n;
    }
  }
  if (!best) return false;
  const lines = NPC_TALK[best.id];
  const pick = lines[best.i % lines.length];
  best.i = (best.i + 1) % lines.length;
  showDialogue([dlg(pick[0], pick[1])]);
  return true;
}

function showDialogue(lines, onDone) {
  dialogue = { lines, i: 0, shown: 0, hold: 0, onDone: onDone || null };
  mouse.down = false;
  keys.clear();
}

function advanceDialogue() {
  if (!dialogue) return;
  const line = dialogue.lines[dialogue.i];
  if (!line) {
    dialogue = null;
    return;
  }
  if (dialogue.shown < line.text.length) {
    dialogue.shown = line.text.length;
    return;
  }
  dialogue.i++;
  dialogue.shown = 0;
  dialogue.hold = 0;
  sBeep();
  if (dialogue.i >= dialogue.lines.length) {
    const cb = dialogue.onDone;
    dialogue = null;
    if (cb) cb();
  }
}

function updateDialogue(dt) {
  if (!dialogue) return;
  const line = dialogue.lines[dialogue.i];
  if (!line) {
    dialogue = null;
    return;
  }
  if (dialogue.shown < line.text.length) {
    dialogue.shown = Math.min(line.text.length, dialogue.shown + dt * 55);
  } else {
    dialogue.hold += dt;
    if (dialogue.hold > 4.6) advanceDialogue();
  }
}

function showToast(msg) {
  toast = { text: msg, t: 4.6, max: 4.6 };
}

function updateToast(dt) {
  if (!toast) return;
  toast.t -= dt;
  if (toast.t <= 0) toast = null;
}

function bossSay(e, str) {
  e.sayText = str;
  e.sayT = 1.6;
}

function teleportBoss(e, minD, maxD) {
  addParticles(e.x, e.y - 12, e.color, 16, 60, 320, 0.2, 0.45, 4);
  sTp();
  for (let i = 0; i < 70; i++) {
    const a = rand(0, Math.PI * 2);
    const d = rand(minD, maxD);
    const x = player.x + Math.cos(a) * d, y = player.y + Math.sin(a) * d;
    if (x < BOUNDS.x0 + e.r + 26 || x > BOUNDS.x1 - e.r - 26 || y < BOUNDS.y0 + e.r + 26 || y > BOUNDS.y1 - e.r - 26) continue;
    if (inView(x, y, 40)) continue;
    let blocked = false;
    for (const o of obstacles) {
      if (circleRectOverlap(x, y, e.r + 14, o)) {
        blocked = true;
        break;
      }
    }
    if (blocked) continue;
    e.x = x;
    e.y = y;
    break;
  }
  addParticles(e.x, e.y - 12, e.color, 18, 60, 340, 0.2, 0.5, 4);
  addParticles(e.x, e.y - 12, '#ffffff', 6, 60, 260, 0.15, 0.35, 3);
  e.chargeT = 0;
  e.wind = 0;
  e.chargeCd = Math.max(e.chargeCd, 1.2);
}

function summonAround(e, types, n) {
  if (enemies.length > 34) return;
  for (let k = 0; k < n; k++) {
    if (enemies.length > 40) break;
    const type = types[Math.floor(Math.random() * types.length)];
    const before = enemies.length;
    spawnEnemy(type);
    if (enemies.length === before) continue;
    const m = enemies[enemies.length - 1];
    const a = rand(0, Math.PI * 2);
    const d = e.r + m.r + 36;
    m.x = Math.max(BOUNDS.x0 + m.r, Math.min(BOUNDS.x1 - m.r, e.x + Math.cos(a) * d));
    m.y = Math.max(BOUNDS.y0 + m.r, Math.min(BOUNDS.y1 - m.r, e.y + Math.sin(a) * d));
    addParticles(m.x, m.y - 10, e.color, 10, 50, 230, 0.2, 0.45, 4);
  }
  sTp();
}

function bossMove(e, dt, dist, ux, uy, spd) {
  const bid = e.boss || 'knight';
  e.shootCd -= dt;
  e.tpCd -= dt;
  e.summonCd -= dt;
  if (e.chargeCd > 0) e.chargeCd -= dt;

  if (!e.phase2 && e.hp <= e.maxHp * 0.5) {
    e.phase2 = true;
    bossSay(e, bid === 'queen' ? '¡Nadie eclipsa a la Reina!' : bid === 'mage' ? '¡Que caiga la tormenta!' : '¡Basta de juegos!');
    sBossWind();
    shake = Math.min(26, shake + 10);
    addParticles(e.x, e.y - 14, e.color, 32, 80, 440, 0.3, 0.7, 5);
    addParticles(e.x, e.y - 14, '#ffffff', 12, 80, 320, 0.2, 0.4, 3);
    sTp();
  }

  let mvx = 0, mvy = 0, walking = false;
  const perp = e.seed > 0.5 ? 1 : -1;

  if (bid === 'knight' || bid === 'demon') {
    if (e.wind > 0) {
      e.wind -= dt;
      if (e.wind <= 0) {
        e.cdx = ux;
        e.cdy = uy;
        e.chargeT = bid === 'demon' && e.phase2 ? 0.55 : 0.42;
      }
    } else if (e.chargeT > 0) {
      e.chargeT -= dt;
      const cs = (bid === 'demon' ? 570 : 600) * (e.phase2 ? 1.12 : 1);
      mvx = e.cdx * cs;
      mvy = e.cdy * cs;
      walking = true;
      if (Math.random() < 0.6) {
        addParticles(e.x + rand(-20, 20), e.y + rand(-10, 10), e.color, 1, 20, 80, 0.2, 0.4, 4);
      }
      if (e.chargeT <= 0) e.chargeCd = (e.phase2 ? 1.9 : 2.6) + Math.random() * 0.8;
    } else {
      const st = steerAvoid(e, ux, uy);
      mvx = st[0] * spd;
      mvy = st[1] * spd;
      walking = true;
      if (e.chargeCd <= 0 && dist > 150 && dist < 900) {
        e.wind = e.phase2 ? 0.42 : 0.55;
        sBossWind();
      } else if (e.chargeCd <= 0) {
        e.chargeCd = 0.4;
      }
    }
    if (bid === 'demon') {
      e.waveCd -= dt;
      if (e.waveCd <= 0) {
        e.waveCd = (e.phase2 ? 2.1 : 3.0) + Math.random() * 0.4;
        const n = e.phase2 ? 2 : 1;
        for (let k = 0; k < n; k++) {
          waves.push({ x: e.x, y: e.y, r: 30 + k * 26, maxR: 330, spd: 330, dmg: 1, hitPlayer: false, color: '#ff6b3d' });
        }
        sBossWind();
        shake = Math.min(20, shake + 5);
        addParticles(e.x, e.y - 6, '#ff6b3d', 14, 60, 260, 0.2, 0.45, 4);
      }
      if (e.summonCd <= 0) {
        e.summonCd = e.phase2 ? 5.4 : 7.6;
        summonAround(e, e.phase2 ? ['grunt', 'tank', 'fast'] : ['grunt', 'tank'], e.phase2 ? 3 : 2);
      }
    }
  } else if (bid === 'queen') {
    let ax = 0, ay = 0;
    if (dist < 290) {
      const st = steerAvoid(e, -ux, -uy);
      ax = st[0];
      ay = st[1];
      walking = true;
    } else if (dist > 470) {
      const st = steerAvoid(e, ux, uy);
      ax = st[0] * 0.8;
      ay = st[1] * 0.8;
      walking = true;
    } else {
      ax = -uy * perp * 0.8;
      ay = ux * perp * 0.8;
      walking = true;
    }
    mvx = ax * spd;
    mvy = ay * spd;
    if (e.tpCd <= 0 && dist < 175) {
      e.tpCd = e.phase2 ? 4.2 : 5.5;
      teleportBoss(e, 320, 500);
      e.shootCd = Math.min(e.shootCd, 0.55);
    }
    if (e.shootCd <= 0 && dist < 950) {
      e.shootCd = e.phase2 ? 1.85 : 2.55;
      const n = e.phase2 ? 7 : 5;
      const base = Math.atan2(uy, ux);
      for (let k = 0; k < n; k++) {
        const a = base + (k - (n - 1) / 2) * 0.14;
        enemyShots.push({
          x: e.x + ux * 16, y: e.y - 10 + uy * 16,
          vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, r: 8, life: 4.6,
        });
      }
      addParticles(e.x + ux * 18, e.y - 10 + uy * 18, '#ff5a8a', 8, 40, 170, 0.15, 0.35, 3);
      sOrb();
    }
    if (e.summonCd <= 0) {
      e.summonCd = e.phase2 ? 6.6 : 8.2;
      summonAround(e, e.phase2 ? ['fast', 'fast', 'wraith'] : ['fast', 'wraith'], e.phase2 ? 3 : 2);
    }
  } else if (bid === 'mage') {
    let ax = 0, ay = 0;
    if (dist < 240) {
      const st = steerAvoid(e, -ux, -uy);
      ax = st[0];
      ay = st[1];
      walking = true;
    } else if (dist > 430) {
      const st = steerAvoid(e, ux, uy);
      ax = st[0] * 0.75;
      ay = st[1] * 0.75;
      walking = true;
    } else {
      ax = -uy * perp * 0.7;
      ay = ux * perp * 0.7;
      walking = true;
    }
    mvx = ax * spd;
    mvy = ay * spd;
    if (e.tpCd <= 0) {
      e.tpCd = e.phase2 ? 2.9 : 4.3;
      teleportBoss(e, 300, 450);
      e.boltCd = Math.min(e.boltCd, 0.45);
    }
    e.boltCd -= dt;
    if (e.boltCd <= 0) {
      e.boltCd = e.phase2 ? 1.7 : 2.5;
      const base = Math.atan2(uy, ux);
      const createStrike = (tx, ty) => {
        strikes.push({
          kind: 'thunder',
          x: Math.max(BOUNDS.x0 + 30, Math.min(BOUNDS.x1 - 30, tx)),
          y: Math.max(BOUNDS.y0 + 30, Math.min(BOUNDS.y1 - 30, ty)),
          t: 0.85, max: 0.85, radius: 105,
        });
      };
      createStrike(player.x, player.y);
      if (e.phase2) {
        createStrike(player.x - Math.cos(base - 0.6) * 110, player.y - Math.sin(base - 0.6) * 110);
        createStrike(player.x - Math.cos(base + 0.6) * 110, player.y - Math.sin(base + 0.6) * 110);
      }
      bossSay(e, '¡Rayos!');
      sTp();
    }
    if (e.summonCd <= 0) {
      e.summonCd = 9.2;
      summonAround(e, ['wraith'], 1);
    }
  }
  return [mvx, mvy, walking];
}

function bigMove(e, dt, dist, ux, uy, spd) {
  const def = BIGS[e.big];
  e.slamCd -= dt;
  e.summonCd -= dt;
  if (e.riseT > 0) {
    e.riseT -= dt;
    return [0, 0, false];
  }
  if (!e.enraged && e.hp <= e.maxHp * 0.35) {
    e.enraged = true;
    bossSay(e, '¡GRAAAAH!');
    sBossWind();
    shake = Math.min(26, shake + 10);
    flashT = Math.max(flashT, 0.22);
    addParticles(e.x, e.y - 20, e.color, 30, 80, 440, 0.3, 0.7, 5);
    addParticles(e.x, e.y - 20, '#ffffff', 12, 80, 320, 0.2, 0.4, 3);
  }
  const st = steerAvoid(e, ux, uy);
  const mvx = st[0] * spd;
  const mvy = st[1] * spd;
  if (e.slamCd <= 0 && dist < 430) {
    e.slamCd = (e.enraged ? 2.5 : 3.5) + Math.random() * 0.5;
    const n = e.enraged ? 2 : 1;
    for (let k = 0; k < n; k++) {
      waves.push({
        x: e.x, y: e.y, r: 36 + k * 34, maxR: 340, spd: e.enraged ? 360 : 300,
        dmg: 1, hitPlayer: false, color: def.color,
      });
    }
    bossSay(e, '¡¡GRUUUOH!!');
    sBossWind();
    shake = Math.min(24, shake + 7);
    addParticles(e.x, e.y, def.color, 16, 60, 280, 0.2, 0.5, 5);
  }
  if (e.summonCd <= 0) {
    e.summonCd = e.enraged ? 6.4 : 8.4;
    summonAround(e, e.enraged ? ['grunt', 'fast', 'bandit'] : ['grunt', 'fast'], e.enraged ? 3 : 2);
  }
  return [mvx, mvy, true];
}

function explodeAt(x, y, radius, dmg, opts) {
  opts = opts || {};
  const big = opts.big || 0;
  shake = Math.min(28, shake + 7 + big * 8);
  sBoom();
  addParticles(x, y, '#ffd166', 18 + Math.round(big * 12), 60, 420 + big * 160, 0.2, 0.5, 5);
  addParticles(x, y, '#ff8a3d', 14 + Math.round(big * 10), 40, 300 + big * 120, 0.25, 0.55, 6);
  addParticles(x, y, '#ffffff', 8 + Math.round(big * 6), 90, 380, 0.1, 0.25, 3);
  if (big > 0) {
    addParticles(x, y, '#4a4a55', 10 + Math.round(big * 10), 30, 180, 0.5, 1.0, 7);
    flashT = Math.max(flashT, 0.22 + big * 0.28);
    playFx(opts.fx || 'bigboom', x, y, opts.fxScale || (0.6 + big * 0.5));
    scorch.push({ x, y, r: Math.max(26, radius * 0.42) });
    if (scorch.length > SCORCH_MAX) scorch.shift();
  } else if (opts.fx) {
    playFx(opts.fx, x, y, opts.fxScale || 1);
  }
  const exT = 0.3 + big * 0.12;
  explosions.push({ x, y, r: radius, t: exT, max: exT });
  for (let k = enemies.length - 1; k >= 0; k--) {
    const e = enemies[k];
    const dx = e.x - x, dy = e.y - y;
    const rr = radius + e.r * 0.4;
    if (dx * dx + dy * dy < rr * rr) {
      const l = Math.hypot(dx, dy) || 1;
      const kb = 420 * (16 / Math.max(16, e.r));
      e.hp -= dmg;
      e.flash = 0.12;
      e.kx += (dx / l) * kb;
      e.ky += (dy / l) * kb;
      if (e.hp <= 0) killEnemy(k);
    }
  }
  for (let k = props.length - 1; k >= 0; k--) {
    const pr = props[k];
    if (!pr.ex) continue;
    const dx = pr.x - x, dy = (pr.y - 22) - y;
    const rr = radius + 26;
    if (dx * dx + dy * dy < rr * rr && pr.fuse <= 0) {
      pr.hp = 0;
      pr.fuse = pr.ex.fuse * rand(0.7, 1.15);
      sFuse();
    }
  }
  const chainCars = [];
  for (let k = traffic.length - 1; k >= 0; k--) {
    const c = traffic[k];
    const dx = c.x - x, dy = c.y - y;
    if (dx * dx + dy * dy < (radius + 70) * (radius + 70)) {
      c.hp -= dmg * 2;
      c.flash = 0.12;
      if (c.hp <= 0) {
        traffic.splice(k, 1);
        chainCars.push(c);
      }
    }
  }
  for (let k = enemyShots.length - 1; k >= 0; k--) {
    const s = enemyShots[k];
    const dx = s.x - x, dy = s.y - y;
    if (dx * dx + dy * dy < radius * radius) enemyShots.splice(k, 1);
  }
  for (const c of chainCars) {
    explodeAt(c.x, c.y, 220, 8, { big: 0.8, fxScale: 0.85 });
  }
  if (player && state === 'playing' && !opts.safe) {
    const dx = player.x - x, dy = (player.y - 8) - y;
    const d = Math.hypot(dx, dy);
    if (d < radius + player.r * 0.4) {
      const l = d || 1;
      hitPlayer(dx / l, dy / l);
    }
  }
}

function tryDash() {
  if (state !== 'playing' || !player) return;
  const p = player;
  if (p.dashCd > 0 || p.dashT > 0 || p.hp <= 0) return;
  let dx = 0, dy = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) dy -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) dy += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) dx -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) dx += 1;
  if (dx || dy) {
    const l = Math.hypot(dx, dy);
    dx /= l;
    dy /= l;
  } else {
    dx = Math.cos(p.aim);
    dy = Math.sin(p.aim);
  }
  p.dashDx = dx;
  p.dashDy = dy;
  p.dashT = 0.15;
  p.dashMax = powers && powers.turboT > 0 ? 0.5 : 0.95;
  p.dashCd = p.dashMax;
  p.invuln = Math.max(p.invuln, 0.3);
  sDash();
  addParticles(p.x, p.y, '#7df9ff', 8, 60, 200, 0.15, 0.3, 3);
}

function fireWeapon(p) {
  const wp = WEAPON_MAP[weapon];
  p.cooldown = wp.cd * (1 - 0.13 * upgrades.rate) * (powers && powers.turboT > 0 ? 0.65 : 1);
  const dmg = wp.dmg + upgrades.dmg;
  const spd = wp.speed * (1 + 0.2 * upgrades.range);
  const life = wp.life * (1 + 0.2 * upgrades.range);
  const ca = Math.cos(p.aim), sa = Math.sin(p.aim);
  const mx = p.x + ca * 26, my = p.y - 8 + sa * 26;
  for (let i = 0; i < wp.pellets; i++) {
    let a = p.aim;
    if (wp.pellets > 1) a += ((i / (wp.pellets - 1)) - 0.5) * wp.spread * 2 + rand(-wp.spread, wp.spread) * 0.25;
    else a += rand(-wp.spread, wp.spread);
    const c = Math.cos(a), s = Math.sin(a);
    bullets.push({
      x: mx, y: my, vx: c * spd, vy: s * spd,
      life, r: wp.r, dmg, weapon: wp.id,
      pierce: wp.pierce || 0, explode: wp.explode || 0, slow: wp.slow || 0,
      kb: wp.kb, color: wp.color, trail: wp.trail, hit: null,
    });
  }
  const pc = Math.min(4, 2 + wp.pellets);
  for (let i = 0; i < pc; i++) {
    const a = p.aim + rand(-0.35, 0.35);
    const s = rand(80, 240 * (wp.explode ? 1.3 : 1));
    particles.push({
      x: mx, y: my,
      vx: Math.cos(a) * s, vy: Math.sin(a) * s,
      life: 0.12, max: 0.12, size: wp.explode ? 4 : 3, color: wp.color,
    });
  }
  if (wp.explode) shake = Math.min(20, shake + 2.2);
  sShoot(wp.id);
}

function hitPlayer(dirx, diry) {
  const p = player;
  if (p.invuln > 0 || p.dashT > 0) return;
  if (powers && powers.shieldT > 0) {
    p.invuln = 0.35;
    p.kx = dirx * 170;
    p.ky = diry * 170;
    addParticles(p.x + dirx * 22, p.y - 8 + diry * 22, '#7df9ff', 12, 80, 320, 0.15, 0.35, 3);
    addParticles(p.x + dirx * 22, p.y - 8 + diry * 22, '#ffffff', 5, 80, 260, 0.12, 0.25, 3);
    sShieldHit();
    return;
  }
  p.hp--;
  p.invuln = 1.5;
  p.kx = dirx * 560;
  p.ky = diry * 560;
  shake = 16;
  addParticles(p.x, p.y, '#ff4d6d', 16, 80, 360, 0.25, 0.5, 4);
  addParticles(p.x, p.y, '#7df9ff', 6, 60, 240, 0.2, 0.35, 3);
  sHurt();
  if (p.hp <= 0) gameOver();
}

function killEnemy(j) {
  const e = enemies[j];
  enemies.splice(j, 1);
  score += e.score;
  money += e.cash;
  const isBoss = e.type === 'boss';
  const isBig = e.type === 'big';
  const heavy = isBoss || isBig;
  shake = Math.min(28, shake + (isBoss ? 18 : isBig ? 12 : 2.5));
  addParticles(e.x, e.y, e.color, heavy ? 36 : 14, 70, heavy ? 480 : 340, 0.25, heavy ? 0.9 : 0.55, heavy ? 6 : 4);
  addParticles(e.x, e.y, '#ffffff', heavy ? 14 : 4, 100, 300, 0.15, 0.35, 3);
  if (heavy) {
    sBossDown();
    playFx('bigboom', e.x, e.y - 20, isBig ? 1.05 : 0.8);
    explosions.push({ x: e.x, y: e.y, r: isBig ? 200 : 190, t: 0.5, max: 0.5 });
    flashT = Math.max(flashT, 0.35);
    addParticles(e.x, e.y, '#ffd166', 20, 80, 460, 0.3, 0.7, 5);
    addParticles(e.x, e.y, '#ff8a3d', 16, 60, 360, 0.3, 0.7, 6);
    if (isBig) openExit(BIGS[e.big].name);
    else spawnBig(e.x, e.y, BIG_FOR_BOSS[e.boss || 'knight']);
  } else {
    sKill();
  }
  const charge = POWER_CHARGE[isBig ? 'big' : isBoss ? 'boss' : e.type];
  if (charge) {
    for (const pw of POWERS) {
      if (powers[pw.id] > 0) powers[pw.id] = Math.max(0, powers[pw.id] - charge);
    }
    powerPulseT = 0.4;
  }
  if (Math.random() < e.drop) {
    pickups.push({ x: e.x, y: e.y, t: 16, kind: 'heart' });
  }
  const nadeChance = heavy ? 1 : (GRENADE_DROP[e.type] || 0.1);
  if (Math.random() < nadeChance) {
    pickups.push({ x: e.x + rand(-12, 12), y: e.y + rand(-8, 8), t: 16, kind: 'nade' });
  }
}

function gameOver() {
  state = 'gameover';
  mouse.down = false;
  newRecord = score > best;
  if (newRecord) {
    best = score;
    saveBest();
  }
  shake = 24;
  addParticles(player.x, player.y, '#7df9ff', 30, 100, 520, 0.4, 0.9, 5);
  addParticles(player.x, player.y, '#ff4d6d', 24, 80, 420, 0.35, 0.8, 5);
  sOver();
}

function updateParticles(dt) {
  const d = Math.exp(-3.2 * dt);
  for (let i = particles.length - 1; i >= 0; i--) {
    const q = particles[i];
    q.life -= dt;
    if (q.life <= 0) {
      particles.splice(i, 1);
      continue;
    }
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    q.vx *= d;
    q.vy *= d;
  }
}

function openExit(label) {
  const sc = SC();
  const next = SCENES[(scene + 1) % SCENES.length];
  exitGate = { side: sc.exit, y: GATE_Y, half: GATE_HALF, t: 0 };
  sTp();
  showToast(`¡${label || 'Jefe'} derrotado! Se abrió el portón al ${sc.exit === 'right' ? 'este' : 'oeste'}. Cruza para entrar en ${next.name}.`);
}

function beginTransition() {
  transition = { t: 0, mid: 0.42, dur: 0.9, next: (scene + 1) % SCENES.length, from: exitGate.side, switched: false };
  mouse.down = false;
  keys.clear();
  sTp();
}

function enterScene(n, from) {
  scene = n;
  const sc = SC();
  LANES = sc.lanes;
  NPCS = sc.npcs;
  exitGate = null;
  buildScene();
  enemies.length = 0;
  bullets.length = 0;
  enemyShots.length = 0;
  thrown.length = 0;
  pickups.length = 0;
  explosions.length = 0;
  particles.length = 0;
  fx.length = 0;
  strikes.length = 0;
  waves.length = 0;
  scorch.length = 0;
  traffic.length = 0;
  carWarn = null;
  trafficTimer = rand(10, 14);
  const p = player;
  p.x = from === 'right' ? BOUNDS.x0 + 110 : BOUNDS.x1 - 110;
  p.y = GATE_Y;
  p.kx = 0;
  p.ky = 0;
  p.dashT = 0;
  p.dir = from === 'right' ? DIR.RIGHT : DIR.LEFT;
  p.invuln = Math.max(p.invuln, 1.6);
  if (p.hp < p.maxHp) p.hp++;
  cam.x = clampCam(p.x, W, WORLD.w);
  cam.y = clampCam(p.y, H, WORLD.h);
  score += wave * 50;
  money += 25 + wave * 15;
  startWave(wave + 1);
  banner = { text: `OLEADA ${wave}`, sub: sc.name, t: 2.4 };
  if (sc.toast) showToast(sc.toast);
}

function update(dt) {
  const p = player;
  if (transition) {
    const tr = transition;
    tr.t += dt;
    if (!tr.switched && tr.t >= tr.mid) {
      tr.switched = true;
      enterScene(tr.next, tr.from);
    }
    updateParticles(dt);
    updateFx(dt);
    updateToast(dt);
    flashT = Math.max(0, flashT - dt * 2.6);
    shake = Math.max(0, shake - 55 * dt);
    if (tr.t >= tr.dur) transition = null;
    return;
  }
  if (dialogue) {
    updateDialogue(dt);
    return;
  }
  if (exitGate) exitGate.t += dt;

  let mx = 0, my = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) my -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) my += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;

  p.moving = false;
  if (mx || my) {
    const l = Math.hypot(mx, my);
    mx /= l;
    my /= l;
    const mul = powers.turboT > 0 ? 1.65 : 1;
    p.x += mx * p.speed * mul * dt;
    p.y += my * p.speed * mul * dt;
    p.walkT += dt;
    p.moving = true;
  }
  if (p.dashT > 0) {
    p.dashT -= dt;
    p.x += p.dashDx * 1050 * dt;
    p.y += p.dashDy * 1050 * dt;
    p.walkT += dt;
    if (Math.random() < 0.75) {
      particles.push({
        x: p.x + rand(-10, 10), y: p.y + rand(-4, 14),
        vx: 0, vy: 0, life: 0.22, max: 0.22, size: 6, color: '#7df9ff',
      });
    }
  }
  p.x += p.kx * dt;
  p.y += p.ky * dt;
  const kd = Math.exp(-10 * dt);
  p.kx *= kd;
  p.ky *= kd;
  for (const o of obstacles) collideCircleRect(p, o);
  const inGate = exitGate && Math.abs(p.y - exitGate.y) < exitGate.half - 16;
  const xMin = inGate && exitGate.side === 'left' ? 40 : BOUNDS.x0 + p.r;
  const xMax = inGate && exitGate.side === 'right' ? WORLD.w - 40 : BOUNDS.x1 - p.r;
  p.x = Math.max(xMin, Math.min(xMax, p.x));
  p.y = Math.max(BOUNDS.y0 + p.r, Math.min(BOUNDS.y1 - p.r, p.y));
  if (exitGate && ((exitGate.side === 'right' && p.x > WORLD.w - 100) || (exitGate.side === 'left' && p.x < 100))) {
    beginTransition();
    return;
  }
  for (const n of NPCS) {
    const dx = p.x - n.x, dy = (p.y - 4) - n.y;
    const dd = Math.hypot(dx, dy) || 1;
    const rr = p.r + 18;
    if (dd < rr) {
      p.x += (dx / dd) * (rr - dd);
      p.y += (dy / dd) * (rr - dd);
    }
  }
  p.dashCd = Math.max(0, p.dashCd - dt);
  p.grenadeCd = Math.max(0, p.grenadeCd - dt);
  p.frame = (p.moving || p.dashT > 0) ? WALK[Math.floor(p.walkT * 9) % 4] : 1;

  const tx = clampCam(p.x, W, WORLD.w);
  const ty = clampCam(p.y, H, WORLD.h);
  const ck = 1 - Math.exp(-8 * dt);
  cam.x += (tx - cam.x) * ck;
  cam.y += (ty - cam.y) * ck;

  const mwx = mouse.x - W / 2 + cam.x;
  const mwy = mouse.y - H / 2 + cam.y;
  p.aim = Math.atan2(mwy - p.y, mwx - p.x);
  p.dir = aimDir(p.aim);

  p.invuln = Math.max(0, p.invuln - dt);
  p.cooldown -= dt;
  if (mouse.down && p.cooldown <= 0) {
    fireWeapon(p);
  }

  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.life -= dt;
    const oob = b.x < BOUNDS.x0 || b.x > BOUNDS.x1 || b.y < BOUNDS.y0 || b.y > BOUNDS.y1;
    let dead = b.life <= 0 || oob;
    let hitObstacle = false;
    if (!dead) {
      for (const o of obstacles) {
        if (circleRectOverlap(b.x, b.y, b.r, o)) {
          dead = true;
          hitObstacle = true;
          if (o.prop && !b.explode) damageProp(o.prop, b.dmg);
          break;
        }
      }
    }
    if (!dead) continue;
    if (b.explode) {
      explodeAt(b.x, b.y, b.explode, b.dmg);
    } else if (hitObstacle || !oob) {
      addParticles(b.x, b.y, b.color, 4, 50, 160, 0.12, 0.25, 3);
    }
    bullets.splice(i, 1);
  }

  for (let i = thrown.length - 1; i >= 0; i--) {
    const g = thrown[i];
    g.t += dt;
    if (g.t >= g.dur) {
      thrown.splice(i, 1);
      explodeAt(g.tx, g.ty, GRENADE_RADIUS, GRENADE_DMG + upgrades.dmg * 2, {
        big: 0.55, fxScale: 0.85, safe: true,
      });
    }
  }

  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    e.flash = Math.max(0, e.flash - dt);
    e.slowT = Math.max(0, (e.slowT || 0) - dt);
    e.carCd = Math.max(0, (e.carCd || 0) - dt);
    if (e.sayT > 0) e.sayT -= dt;
    const spd = e.speed * (e.slowT > 0 ? 0.45 : 1);
    const dx = p.x - e.x, dy = p.y - e.y;
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist, uy = dy / dist;
    e.dir = faceDir(dx, dy);
    let mvx = 0, mvy = 0, walking = false;

    if (e.type === 'boss') {
      const bm = bossMove(e, dt, dist, ux, uy, spd);
      mvx = bm[0];
      mvy = bm[1];
      walking = bm[2];
    } else if (e.type === 'big') {
      const bm = bigMove(e, dt, dist, ux, uy, spd);
      mvx = bm[0];
      mvy = bm[1];
      walking = bm[2];
    } else if (e.type === 'wraith' || e.type === 'reaper') {
      e.shootCd -= dt;
      const isReaper = e.type === 'reaper';
      const far = isReaper ? 390 : 330;
      const near = isReaper ? 270 : 230;
      let ax = 0, ay = 0;
      if (dist > far) {
        const st = steerAvoid(e, ux, uy);
        ax = st[0];
        ay = st[1];
        walking = true;
      } else if (dist < near) {
        const st = steerAvoid(e, -ux, -uy);
        ax = st[0] * 0.75;
        ay = st[1] * 0.75;
        walking = true;
      } else {
        const side = e.seed > 0.5 ? 1 : -1;
        ax = -uy * side * 0.55;
        ay = ux * side * 0.55;
        walking = true;
      }
      mvx = ax * spd;
      mvy = ay * spd;
      if (e.shootCd <= 0 && dist < 700) {
        e.shootCd = isReaper
          ? Math.max(1.7, rand(2.7, 3.4) - wave * 0.04)
          : Math.max(1.5, rand(2.1, 2.9) - wave * 0.04);
        if (isReaper) {
          const base = Math.atan2(uy, ux);
          for (const off of [-0.16, 0, 0.16]) {
            const a = base + off;
            enemyShots.push({
              x: e.x + ux * 14, y: e.y - 10 + uy * 14,
              vx: Math.cos(a) * 240, vy: Math.sin(a) * 240, r: 7, life: 4.2,
              color: '#ff8a3d', kind: 'orb',
            });
          }
          addParticles(e.x + ux * 16, e.y - 10 + uy * 16, '#ff8a3d', 8, 40, 170, 0.15, 0.35, 3);
        } else {
          enemyShots.push({
            x: e.x + ux * 12, y: e.y - 10 + uy * 12,
            vx: ux * 250, vy: uy * 250, r: 8, life: 4,
            color: '#c084fc', kind: 'orb',
          });
          addParticles(e.x + ux * 14, e.y - 10 + uy * 14, '#c084fc', 4, 30, 120, 0.15, 0.3, 3);
        }
        sOrb();
      }
    } else {
      const cfg = ENEMY_POWERS[e.type];
      if (e.powerCd > 0) e.powerCd -= dt;
      if (!cfg) {
        const st = steerAvoid(e, ux, uy);
        mvx = st[0] * spd;
        mvy = st[1] * spd;
        walking = true;
      } else if (e.wind > 0) {
        e.wind -= dt;
        if (e.wind <= 0) {
          e.wind = 0;
          fireEnemyPower(e, ux, uy, dist);
          e.powerCd = rand(cfg.cd[0], cfg.cd[1]) * Math.max(0.62, 1 - wave * 0.015);
        }
      } else {
        const st = steerAvoid(e, ux, uy);
        mvx = st[0] * spd;
        mvy = st[1] * spd;
        walking = true;
        if (e.powerCd <= 0 && dist < cfg.range && dist > 46) {
          e.wind = cfg.wind;
          mvx = 0;
          mvy = 0;
          walking = false;
          addParticles(e.x, e.y - 14, e.color, 5, 30, 130, 0.15, 0.3, 3);
        }
      }
    }

    moveEnemy(e, mvx, mvy, dt);
    if (e.type === 'big') {
      if (walking) {
        e.walkT += dt * (e.enraged ? 6.5 : 5.2);
        e.frame = Math.floor(e.walkT + e.seed * 3) % 3;
      } else {
        e.frame = 1;
      }
    } else if (walking) {
      e.walkT += dt * (e.type === 'boss' && e.chargeT > 0 ? 18 : 8);
      e.frame = WALK[Math.floor(e.walkT + e.seed * 4) % 4];
    } else {
      e.frame = 1;
    }
  }

  for (let i = 0; i < enemies.length; i++) {
    const a = enemies[i];
    for (let j = i + 1; j < enemies.length; j++) {
      const b = enemies[j];
      let dx = b.x - a.x, dy = b.y - a.y;
      const rs = a.r + b.r;
      const d2 = dx * dx + dy * dy;
      if (d2 > 0.0001 && d2 < rs * rs) {
        const d = Math.sqrt(d2);
        const push = rs - d;
        dx /= d;
        dy /= d;
        const aBoss = a.type === 'boss' || a.type === 'big';
        const bBoss = b.type === 'boss' || b.type === 'big';
        if (aBoss && !bBoss) {
          b.x += dx * push;
          b.y += dy * push;
        } else if (bBoss && !aBoss) {
          a.x -= dx * push;
          a.y -= dy * push;
        } else {
          a.x -= dx * push * 0.5;
          a.y -= dy * push * 0.5;
          b.x += dx * push * 0.5;
          b.y += dy * push * 0.5;
        }
      }
    }
  }

  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    for (let j = enemies.length - 1; j >= 0; j--) {
      const e = enemies[j];
      if (b.hit && b.hit.has(e)) continue;
      const dx = e.x - b.x, dy = e.y - b.y;
      const rr = e.r + b.r;
      if (dx * dx + dy * dy >= rr * rr) continue;
      if (b.explode) {
        explodeAt(b.x, b.y, b.explode, b.dmg);
        bullets.splice(i, 1);
        break;
      }
      const len = Math.hypot(dx, dy) || 1;
      const kb = b.kb * (16 / Math.max(16, e.r));
      e.hp -= b.dmg;
      e.flash = 0.09;
      e.kx += (dx / len) * kb;
      e.ky += (dy / len) * kb;
      if (b.slow > 0) {
        e.slowT = Math.max(e.slowT || 0, b.slow);
        addParticles(b.x, b.y, '#4de8ff', 5, 60, 200, 0.15, 0.35, 3);
      }
      addParticles(b.x, b.y, e.color, 4, 60, 220, 0.12, 0.28, 3);
      sHit();
      if (e.hp <= 0) killEnemy(j);
      if (b.pierce > 0) {
        b.pierce--;
        if (!b.hit) b.hit = new Set();
        b.hit.add(e);
      } else {
        bullets.splice(i, 1);
        break;
      }
    }
  }

  for (let i = enemyShots.length - 1; i >= 0; i--) {
    const s = enemyShots[i];
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.life -= dt;
    let dead = s.life <= 0 || s.x < BOUNDS.x0 || s.x > BOUNDS.x1 ||
               s.y < BOUNDS.y0 || s.y > BOUNDS.y1;
    if (!dead) {
      for (const o of obstacles) {
        if (circleRectOverlap(s.x, s.y, s.r, o)) {
          dead = true;
          break;
        }
      }
    }
    if (dead) {
      addParticles(s.x, s.y, s.color || '#c084fc', 5, 40, 150, 0.15, 0.3, 3);
      enemyShots.splice(i, 1);
      continue;
    }
    if (p.invuln <= 0) {
      const dx = p.x - s.x, dy = p.y - s.y;
      const rr = s.r + p.r * 0.8;
      if (dx * dx + dy * dy < rr * rr) {
        const l = Math.hypot(dx, dy) || 1;
        enemyShots.splice(i, 1);
        hitPlayer(dx / l, dy / l);
      }
    }
  }

  for (let i = pickups.length - 1; i >= 0; i--) {
    const q = pickups[i];
    q.t -= dt;
    if (q.t <= 0) {
      pickups.splice(i, 1);
      continue;
    }
    const dx = p.x - q.x, dy = p.y - q.y;
    if (dx * dx + dy * dy < (p.r + 26) * (p.r + 26)) {
      if (q.kind === 'nade') {
        if (grenades >= GRENADE_MAX) continue;
        grenades++;
        pickups.splice(i, 1);
        addParticles(q.x, q.y, '#ffd166', 12, 60, 220, 0.25, 0.5, 3);
        sPickup();
        if (!seenNadeHint) {
          seenNadeHint = true;
          showToast(`GRANADA ${grenades}/${GRENADE_MAX} · C o CLIC DERECHO PARA LANZAR`, '#ffd166');
        } else {
          showToast(`GRANADA +1 · ${grenades}/${GRENADE_MAX}`, '#ffd166');
        }
        continue;
      }
      pickups.splice(i, 1);
      if (p.hp < p.maxHp) {
        p.hp++;
        addParticles(q.x, q.y, '#5dff9b', 12, 60, 220, 0.25, 0.5, 3);
      }
      score += 50;
      sPickup();
    }
  }

  if (p.invuln <= 0) {
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      const dx = p.x - e.x, dy = p.y - e.y;
      const cd = Math.hypot(dx, dy);
      if (cd < p.r + e.r * 0.92) {
        const len = cd || 1;
        hitPlayer(dx / len, dy / len);
        break;
      }
    }
  }

  updateParticles(dt);
  for (let i = explosions.length - 1; i >= 0; i--) {
    explosions[i].t -= dt;
    if (explosions[i].t <= 0) explosions.splice(i, 1);
  }
  updateProps(dt);
  updateTraffic(dt);
  updateStrikes(dt);
  updateWaves(dt);
  updatePowers(dt);
  updateFx(dt);
  updateToast(dt);
  flashT = Math.max(0, flashT - dt * 2.6);
  shake = Math.max(0, shake - 55 * dt);
  if (banner.t > 0) banner.t -= dt;

  if (state === 'playing' && !exitGate) {
    if (toSpawn > 0) {
      spawnTimer -= dt;
      if (spawnTimer <= 0 && enemies.length < aliveCap()) {
        spawnEnemy();
        toSpawn--;
        spawnTimer = Math.max(0.38, 0.8 - wave * 0.03);
      }
    } else if (enemies.length === 0) {
      waveTimer -= dt;
      if (waveTimer <= 0) {
        score += wave * 50;
        money += 25 + wave * 15;
        startWave(wave + 1);
      }
    }
  }
}

function drawShadow(x, y, rx, ry, alpha) {
  ctx.save();
  ctx.fillStyle = `rgba(0,10,20,${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTiledStrip(img, sx, sy, sw, sh, x, y, w, h) {
  const vx0 = cam.x - W / 2 - 96, vx1 = cam.x + W / 2 + 96;
  const vy0 = cam.y - H / 2 - 96, vy1 = cam.y + H / 2 + 96;
  if (x + w < vx0 || x > vx1 || y + h < vy0 || y > vy1) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  for (let ty = y; ty < y + h; ty += T) {
    for (let tx = x; tx < x + w; tx += T) {
      ctx.drawImage(img, sx, sy, sw, sh, tx, ty, T, T);
    }
  }
  ctx.restore();
}

function drawTileEllipse(img, sx, sy, cx, cy, rx, ry, vx0, vx1, vy0, vy1) {
  if (cx + rx < vx0 || cx - rx > vx1 || cy + ry < vy0 || cy - ry > vy1) return;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.clip();
  for (let ty = Math.floor((cy - ry) / T) * T; ty < cy + ry; ty += T) {
    for (let tx = Math.floor((cx - rx) / T) * T; tx < cx + rx; tx += T) {
      ctx.drawImage(img, sx, sy, 48, 48, tx, ty, T, T);
    }
  }
  ctx.restore();
}

function drawFloor() {
  const sc = SC();
  const img5 = assets.sfA5;
  const img4 = assets.sfA4;
  const vx0 = cam.x - W / 2 - 120, vx1 = cam.x + W / 2 + 120;
  const vy0 = cam.y - H / 2 - 120, vy1 = cam.y + H / 2 + 120;
  const x0 = WALL, y0 = WALL, x1 = WORLD.w - WALL, y1 = WORLD.h - WALL;

  if (sc.paint === 'park') {
    for (let ty = y0; ty < y1; ty += T) {
      if (ty + T < vy0 || ty > vy1) continue;
      for (let tx = x0; tx < x1; tx += T) {
        if (tx + T < vx0 || tx > vx1) continue;
        const alt = ((tx / T) * 3 + (ty / T) * 5) % 7 === 0;
        ctx.drawImage(img5, 0, alt ? 288 : 192, 48, 48, tx, ty, T, T);
      }
    }
    drawTiledStrip(img5, 48, 192, 48, 48, x0, 804, x1 - x0, 192);
    drawTileEllipse(img5, 48, 192, 1200, 900, 440, 392, vx0, vx1, vy0, vy1);
    ctx.fillStyle = sc.overlay;
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  } else if (sc.paint === 'factory') {
    for (let ty = y0; ty < y1; ty += T) {
      if (ty + T < vy0 || ty > vy1) continue;
      for (let tx = x0; tx < x1; tx += T) {
        if (tx + T < vx0 || tx > vx1) continue;
        const alt = ((tx / T) * 2 + (ty / T) * 3) % 6 === 0;
        ctx.drawImage(img5, alt ? 0 : 96, 96, 48, 48, tx, ty, T, T);
      }
    }
    drawTiledStrip(img5, 48, 96, 48, 48, 1104, y0, 192, y1 - y0);
    drawTiledStrip(img5, 48, 96, 48, 48, x0, 804, x1 - x0, 192);
    ctx.fillStyle = sc.overlay;
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (const [hx, hy] of sc.hazardPads) {
      if (hx + 120 < vx0 || hx - 120 > vx1 || hy + 120 < vy0 || hy - 120 > vy1) continue;
      ctx.drawImage(assets.sfInB, 192, 288, 96, 96, hx - 96, hy - 96, 192, 192);
    }
  } else if (sc.paint === 'crypt') {
    for (let ty = y0; ty < y1; ty += 192) {
      if (ty + 192 < vy0 || ty > vy1) continue;
      for (let tx = x0; tx < x1; tx += 192) {
        if (tx + 192 < vx0 || tx > vx1) continue;
        ctx.drawImage(assets.dgnA4, 384, 384, 96, 96, tx, ty, 192, 192);
      }
    }
    drawTiledStrip(img5, 336, 192, 48, 48, x0, 804, x1 - x0, 192);
    drawTileEllipse(img5, 336, 192, 1200, 900, 440, 392, vx0, vx1, vy0, vy1);
    if (1200 + 420 > vx0 && 1200 - 420 < vx1 && 900 + 420 > vy0 && 900 - 420 < vy1) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(195,155,255,0.30)';
      ctx.lineWidth = 4;
      ctx.setLineDash([18, 22]);
      ctx.lineDashOffset = uiTime * 10;
      ctx.beginPath();
      ctx.arc(1200, 900, 236, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(125,249,255,0.16)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([10, 30]);
      ctx.lineDashOffset = -uiTime * 14;
      ctx.beginPath();
      ctx.arc(1200, 900, 292, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = sc.overlay;
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  } else {
    for (let ty = WALL; ty < WORLD.h - WALL; ty += T) {
      if (ty + T < vy0 || ty > vy1) continue;
      for (let tx = WALL; tx < WORLD.w - WALL; tx += T) {
        if (tx + T < vx0 || tx > vx1) continue;
        ctx.drawImage(img5, 0, 96, 48, 48, tx, ty, T, T);
      }
    }

    for (let py = 0; py < 4; py++) {
      for (let px = 0; px < 5; px++) {
        const x = 720 + px * 192;
        const y = 516 + py * 192;
        if (x + 192 < vx0 || x > vx1 || y + 192 < vy0 || y > vy1) continue;
        ctx.drawImage(img4, 480, 48, 96, 96, x, y, 192, 192);
      }
    }

    drawTiledStrip(img5, 48, 96, 48, 48, 1104, WALL, 192, 516 - WALL);
    drawTiledStrip(img5, 48, 96, 48, 48, 1104, 1284, 192, (WORLD.h - WALL) - 1284);
    drawTiledStrip(img5, 48, 96, 48, 48, WALL, 804, 720 - WALL, 192);
    drawTiledStrip(img5, 48, 96, 48, 48, 1680, 804, (WORLD.w - WALL) - 1680, 192);

    ctx.fillStyle = sc.overlay;
    ctx.fillRect(WALL, WALL, WORLD.w - WALL * 2, WORLD.h - WALL * 2);

    for (const a of ARROW_PADS) {
      ctx.drawImage(img5, a[0], a[1], 48, 48, a[2], a[3], 96, 96);
    }
    for (const [hx, hy] of sc.hazardPads) {
      ctx.drawImage(assets.sfB, 288, 240, 96, 96, hx - 96, hy - 96, 192, 192);
    }
    for (const d of DECALS) {
      ctx.drawImage(assets.sfB, 720, 336, 48, 48, d[0], d[1], 96, 96);
    }
  }
  for (const s of scorch) {
    if (s.x + s.r < vx0 || s.x - s.r > vx1 || s.y + s.r < vy0 || s.y - s.r > vy1) continue;
    const g = ctx.createRadialGradient(s.x, s.y, s.r * 0.15, s.x, s.y, s.r);
    g.addColorStop(0, 'rgba(4,4,10,0.55)');
    g.addColorStop(0.65, 'rgba(8,6,14,0.34)');
    g.addColorStop(1, 'rgba(8,6,14,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWalls() {
  const sc = SC();
  const wl = sc.wall;
  const img = assets[wl.sheet];
  for (let x = 0; x < WORLD.w; x += wl.cell) {
    ctx.drawImage(img, wl.sx, wl.sy, wl.src, wl.src, x, 0, wl.cell, wl.cell);
    ctx.drawImage(img, wl.sx, wl.sy, wl.src, wl.src, x, WORLD.h - WALL, wl.cell, wl.cell);
  }
  for (let y = WALL; y < WORLD.h - WALL; y += wl.cell) {
    ctx.drawImage(img, wl.sx, wl.sy, wl.src, wl.src, 0, y, wl.cell, wl.cell);
    ctx.drawImage(img, wl.sx, wl.sy, wl.src, wl.src, WORLD.w - WALL, y, wl.cell, wl.cell);
  }

  ctx.fillStyle = wl.overlay;
  ctx.fillRect(0, 0, WORLD.w, WALL);
  ctx.fillRect(0, WORLD.h - WALL, WORLD.w, WALL);
  ctx.fillRect(0, WALL, WALL, WORLD.h - WALL * 2);
  ctx.fillRect(WORLD.w - WALL, WALL, WALL, WORLD.h - WALL * 2);

  if (sc.signs) {
    for (const s of sc.signs) {
      ctx.drawImage(assets.sfB, s.sx, s.sy, s.sw, s.sh,
        Math.round(s.x - s.sw), Math.round(s.y - s.sh), s.sw * 2, s.sh * 2);
    }
  }

  ctx.save();
  ctx.shadowColor = `rgba(${sc.rgb},0.9)`;
  ctx.shadowBlur = 16;
  ctx.strokeStyle = `rgba(${sc.rgb},0.65)`;
  ctx.lineWidth = 4;
  ctx.strokeRect(WALL - 2, WALL - 2, WORLD.w - WALL * 2 + 4, WORLD.h - WALL * 2 + 4);
  ctx.restore();
}

function drawExitGate() {
  if (!exitGate) return;
  const sc = SC();
  const dir = exitGate.side === 'right' ? 1 : -1;
  const k = Math.min(1, 0.15 + exitGate.t * 2.6);
  const half = exitGate.half * k;
  const y = exitGate.y;
  const inner = exitGate.side === 'right' ? WORLD.w - WALL : WALL;
  const outer = exitGate.side === 'right' ? WORLD.w : 0;
  const xl = Math.min(inner, outer);

  ctx.save();
  const g = ctx.createLinearGradient(inner, 0, outer, 0);
  g.addColorStop(0, `rgba(${sc.rgb},0.30)`);
  g.addColorStop(0.25, 'rgba(5,8,18,0.94)');
  g.addColorStop(1, 'rgba(2,3,8,0.99)');
  ctx.fillStyle = g;
  ctx.fillRect(xl, y - half, WALL, half * 2);
  const spill = ctx.createLinearGradient(inner, 0, inner - dir * 130, 0);
  spill.addColorStop(0, `rgba(${sc.rgb},0.28)`);
  spill.addColorStop(1, `rgba(${sc.rgb},0)`);
  ctx.fillStyle = spill;
  ctx.fillRect(dir > 0 ? inner - 130 : inner, y - half, 130, half * 2);
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.rect(xl, y - half, WALL, half * 2);
  ctx.clip();
  ctx.strokeStyle = `rgba(${sc.rgb},0.9)`;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = `rgba(${sc.rgb},0.95)`;
  ctx.shadowBlur = 14;
  const ph = (uiTime * 110) % 70;
  for (let i = -1; i < 5; i++) {
    const px = inner - dir * 24 + dir * (i * 70 + ph);
    const cyc = ((i * 70 + ph) % 280) / 280;
    ctx.globalAlpha = k * (0.25 + 0.65 * Math.abs(Math.sin(cyc * Math.PI)));
    ctx.beginPath();
    ctx.moveTo(px - dir * 16, y - 30);
    ctx.lineTo(px + dir * 12, y);
    ctx.lineTo(px - dir * 16, y + 30);
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = `rgba(${sc.rgb},0.95)`;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.shadowColor = `rgba(${sc.rgb},0.95)`;
  ctx.shadowBlur = 16;
  for (const sy of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(inner, y + sy * half);
    ctx.lineTo(outer, y + sy * half);
    ctx.stroke();
  }
  ctx.restore();

  text('SALIDA', inner - dir * 48, y - exitGate.half - 26, 15, '#ffffff', {
    glow: `rgba(${sc.rgb},0.95)`, weight: 800, spacing: 4, alpha: 0.65 + 0.35 * Math.sin(uiTime * 6),
  });
}

function drawRoadFx() {
  const vx0 = cam.x - W / 2, vx1 = cam.x + W / 2;
  const vy0 = cam.y - H / 2, vy1 = cam.y + H / 2;
  const lx0 = Math.max(vx0 - 30, WALL);
  const lx1 = Math.min(vx1 + 30, WORLD.w - WALL);
  ctx.save();
  for (const y of LANES) {
    if (y + 60 < vy0 || y - 60 > vy1 || lx1 <= lx0) continue;
    ctx.strokeStyle = 'rgba(255,205,110,0.09)';
    ctx.lineWidth = 3;
    ctx.setLineDash([30, 26]);
    ctx.lineDashOffset = -uiTime * 6;
    for (const off of [-47, 47]) {
      ctx.beginPath();
      ctx.moveTo(lx0, y + off);
      ctx.lineTo(lx1, y + off);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255,205,110,0.045)';
    ctx.lineWidth = 10;
    for (const off of [-24, 0, 24]) {
      ctx.beginPath();
      ctx.moveTo(lx0, y + off);
      ctx.lineTo(lx1, y + off);
      ctx.stroke();
    }
  }
  if (carWarn) {
    const y = LANES[carWarn.lane];
    if (y + 60 >= vy0 && y - 60 <= vy1 && lx1 > lx0) {
      const p = 1 - carWarn.t / carWarn.max;
      const a = 0.1 + 0.16 * p + 0.07 * Math.sin(uiTime * 22);
      ctx.fillStyle = `rgba(255,170,60,${Math.max(0.05, a)})`;
      ctx.fillRect(lx0, y - 48, lx1 - lx0, 96);
      ctx.strokeStyle = `rgba(255,215,130,${0.45 + 0.4 * Math.sin(uiTime * 18)})`;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const ex = carWarn.dir > 0 ? lx0 + 70 : lx1 - 70;
      for (let k = 0; k < 3; k++) {
        const x = ex + carWarn.dir * k * 28;
        ctx.beginPath();
        ctx.moveTo(x - carWarn.dir * 10, y - 20);
        ctx.lineTo(x + carWarn.dir * 10, y);
        ctx.lineTo(x - carWarn.dir * 10, y + 20);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawTelegraphs() {
  for (const s of strikes) {
    const k = Math.max(0, Math.min(1, 1 - s.t / s.max));
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if (s.kind === 'meteor') {
      ctx.strokeStyle = `rgba(255,150,60,${0.35 + 0.3 * k})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([16, 12]);
      ctx.lineDashOffset = uiTime * 40;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      const rr = s.radius * (0.15 + 0.85 * k);
      const g = ctx.createRadialGradient(s.x, s.y, rr * 0.2, s.x, s.y, rr);
      g.addColorStop(0, `rgba(255,170,80,${0.14 + 0.22 * k})`);
      g.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(s.x, s.y, rr, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(255,220,150,${0.5 + 0.4 * k})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s.x - 16, s.y);
      ctx.lineTo(s.x + 16, s.y);
      ctx.moveTo(s.x, s.y - 16);
      ctx.lineTo(s.x, s.y + 16);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(s.x, s.y, 20, 0, Math.PI * 2);
      ctx.stroke();
    } else if (s.kind === 'thunder') {
      const rr = s.radius * (1.15 - 0.15 * k);
      ctx.strokeStyle = `rgba(200,130,255,${0.5 + 0.3 * k + 0.2 * Math.sin(uiTime * 24)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(s.x, s.y, rr, 0, Math.PI * 2);
      ctx.stroke();
      const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, rr);
      g.addColorStop(0, `rgba(200,130,255,${0.05 + 0.16 * k})`);
      g.addColorStop(1, 'rgba(160,80,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(s.x, s.y, rr, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(235,200,255,${0.55 + 0.4 * k})`;
      ctx.lineWidth = 2.5;
      ctx.lineJoin = 'round';
      const zz = Math.sin(uiTime * 18) * 4;
      ctx.beginPath();
      ctx.moveTo(s.x + 4 + zz, s.y - 22);
      ctx.lineTo(s.x - 4 + zz, s.y - 4);
      ctx.lineTo(s.x + 5 + zz, s.y - 2);
      ctx.lineTo(s.x - 4 + zz, s.y + 20);
      ctx.stroke();
    } else {
      const col = s.color || '#b388ff';
      const rr = s.radius * (1.08 - 0.08 * k);
      ctx.globalAlpha = 0.55 + 0.35 * k + 0.12 * Math.sin(uiTime * 22);
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([12, 9]);
      ctx.lineDashOffset = uiTime * 34;
      ctx.beginPath();
      ctx.arc(s.x, s.y, rr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, rr);
      g.addColorStop(0, `rgba(196,150,255,${0.1 + 0.22 * k})`);
      g.addColorStop(1, 'rgba(140,80,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(s.x, s.y, rr, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 26 + 8 * Math.sin(uiTime * 14), 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 9 + 4 * k, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s.x - 2, s.y - 3, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawWaves() {
  for (const w of waves) {
    const k = Math.max(0, 1 - w.r / w.maxR);
    ctx.save();
    ctx.strokeStyle = w.color || '#ff6b3d';
    ctx.globalAlpha = 0.25 + 0.6 * k;
    ctx.lineWidth = 3 + 5 * k;
    ctx.shadowColor = w.color || '#ff6b3d';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.12 + 0.2 * k;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w.x, w.y, Math.max(0, w.r - 10), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawSpeech(x, y, str, color) {
  ctx.save();
  ctx.font = `800 13px ${FONT}`;
  const w = Math.min(240, ctx.measureText(str).width + 28);
  const bx = Math.max(WALL + 12 + w / 2, Math.min(WORLD.w - WALL - 12 - w / 2, x));
  const by = Math.max(WALL + 52, y);
  ctx.fillStyle = 'rgba(6,10,22,0.92)';
  roundRectPath(bx - w / 2, by - 26, w, 30, 10);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.shadowColor = color;
  ctx.shadowBlur = 8;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.moveTo(x - 7, by + 3);
  ctx.lineTo(x + 7, by + 3);
  ctx.lineTo(x, by + 13);
  ctx.closePath();
  ctx.fillStyle = 'rgba(6,10,22,0.92)';
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, bx, by - 10);
  ctx.restore();
}

function drawTraffic(c) {
  const k = c.k;
  const img = assets[k.sheet];
  const bob = Math.sin(uiTime * 26 + c.seed * 10) * 1.1;
  drawShadow(c.x, c.y + 40, 100, 14, 0.34);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const hx = c.x + c.dir * 96, hy = c.y + 2;
  const hg = ctx.createRadialGradient(hx, hy, 4, hx, hy, 130);
  hg.addColorStop(0, 'rgba(255,244,200,0.26)');
  hg.addColorStop(1, 'rgba(255,244,200,0)');
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.ellipse(hx + c.dir * 46, hy, 150, 60, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  if (c.flash > 0) ctx.filter = 'brightness(2.4) saturate(0.5)';
  ctx.translate(c.x, c.y + bob);
  if (c.dir > 0) ctx.scale(-1, 1);
  ctx.drawImage(img, k.sx, k.sy, 96, 48, -96, -48, 192, 96);
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = c.kind === 'redCar' ? 'rgba(255,140,90,0.5)' : 'rgba(180,225,255,0.4)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let j = 0; j < 3; j++) {
    const sx = c.x - c.dir * (104 + j * 18 + c.seed * 20);
    const sy = c.y - 28 + j * 24 + Math.sin(uiTime * 30 + j) * 2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx - c.dir * (34 + j * 12), sy);
    ctx.stroke();
  }
  ctx.restore();
  if (c.kind === 'redCar') {
    const a = 0.5 + 0.5 * Math.sin(uiTime * 10 + c.seed * 6);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(255,90,60,${0.25 + 0.35 * a})`;
    ctx.beginPath();
    ctx.arc(c.x, c.y - 46 + bob, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawNpc(npc) {
  const s = 48 * npc.scale;
  const sp = SPEAKERS[npc.id];
  const d = Math.hypot(player.x - npc.x, player.y - npc.y);
  drawShadow(npc.x, npc.y + s * 0.26, s * 0.24, s * 0.085, 0.3);
  const bob = Math.sin(uiTime * 2.2 + npc.x * 0.01) * 1.2;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.28 + 0.12 * Math.sin(uiTime * 2.6 + npc.x);
  ctx.strokeStyle = sp.color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(npc.x, npc.y + s * 0.2, 30, 12, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.save();
  if (d < 200) {
    ctx.shadowColor = sp.color;
    ctx.shadowBlur = 10;
  }
  drawCharSprite(assets[npc.img], npc.bx, npc.by, npc.dir, 1, npc.x, npc.y + bob, npc.scale, 0);
  ctx.restore();
  if (d < 320) {
    text(sp.name, npc.x, npc.y - s * 0.86 - 10, 10.5, sp.color, {
      weight: 800, spacing: 2, alpha: Math.min(1, (320 - d) / 90) * 0.9,
    });
  }
  if (state === 'playing' && !dialogue && d < 132) {
    const a = Math.min(1, (132 - d) / 28);
    const py = npc.y - s * 0.86 - 38 + Math.sin(uiTime * 4) * 2;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(6,10,22,0.9)';
    roundRectPath(npc.x - 46, py - 12, 92, 24, 12);
    ctx.fill();
    ctx.strokeStyle = sp.color;
    ctx.lineWidth = 1.5;
    ctx.shadowColor = sp.color;
    ctx.shadowBlur = 8;
    ctx.stroke();
    ctx.restore();
    text('T', npc.x - 30, py, 13, sp.color, { weight: 800, alpha: a });
    text('HABLAR', npc.x + 8, py, 11, '#ffffff', { weight: 800, spacing: 1, alpha: a });
  }
}

function drawCharSprite(img, bx, by, dir, frame, x, y, scale, lift) {
  const s = 48 * scale;
  ctx.drawImage(
    img,
    bx + frame * 48, by + dir * 48, 48, 48,
    Math.round(x - s / 2), Math.round(y - s * 0.68 + (lift || 0)), s, s
  );
}

function drawProp(pr) {
  const k = pr.k;
  drawShadow(pr.x, pr.y - 6, k.cw * 0.48, 11, 0.26);
  const fusing = pr.fuse > 0;
  const dx = fusing ? Math.sin(uiTime * 62 + pr.seed * 9) * 2.4 * (pr.hp <= 0 ? 1 : 0.4) : 0;
  ctx.save();
  if (pr.hitT > 0) ctx.filter = 'brightness(2.6) saturate(0.4)';
  else if (fusing && Math.floor(uiTime * 16) % 2 === 0) ctx.filter = 'brightness(1.8) sepia(0.6) hue-rotate(-28deg) saturate(2.2)';
  else if (pr.kind === 'toxicTank') ctx.filter = 'hue-rotate(-88deg) saturate(2.6) brightness(1.08)';
  ctx.drawImage(assets[k.sheet], k.sx, k.sy, k.sw, k.sh,
    Math.round(pr.x - k.w / 2 + dx), Math.round(pr.y - k.h), k.w, k.h);
  ctx.restore();
  if (!pr.ex) return;
  const cx = pr.x, cy = pr.y - 22;
  const blink = 0.55 + 0.45 * Math.sin(uiTime * (fusing ? 26 : 4.2) + pr.seed * 8);
  const col = fusing ? '#ff4d4d' : '#ffb703';
  if (fusing) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(255,90,60,${0.22 + 0.25 * blink})`;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([12, 12]);
    ctx.lineDashOffset = -uiTime * 48;
    ctx.beginPath();
    ctx.arc(cx, cy, pr.ex.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = `rgba(255,110,60,${0.045 + 0.07 * blink})`;
    ctx.beginPath();
    ctx.arc(cx, cy, pr.ex.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (Math.random() < 0.6) {
      ctx.save();
      ctx.fillStyle = '#ffe08a';
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.arc(pr.x + rand(-18, 18), pr.y - k.h * 0.72 + rand(-6, 6), rand(1.5, 3), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  const by = pr.y - k.h - 16 + Math.sin(uiTime * 3 + pr.seed * 7) * 3.5;
  ctx.save();
  ctx.globalAlpha = fusing ? 0.95 : 0.72;
  ctx.translate(cx, by);
  ctx.shadowColor = col;
  ctx.shadowBlur = 10;
  ctx.fillStyle = 'rgba(8,10,20,0.85)';
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = col;
  ctx.font = `900 12px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('!', 0, 1);
  ctx.restore();
}

function drawPickup(q) {
  const bob = Math.sin(uiTime * 5 + q.x * 0.1) * 4;
  const fade = q.t < 3 ? (Math.floor(uiTime * 8) % 2 === 0 ? 0.35 : 1) : 1;
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.translate(q.x, q.y - 34 + bob);
  if (q.kind === 'nade') {
    const spark = 0.5 + 0.5 * Math.sin(uiTime * 12 + q.x);
    ctx.shadowColor = '#ffd166';
    ctx.shadowBlur = 16 + spark * 8;
    ctx.strokeStyle = 'rgba(255,209,102,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 22 + spark * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#3c4a2a';
    ctx.beginPath();
    ctx.arc(0, 2, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b7d36b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 2, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#b7d36b';
    ctx.fillRect(-4, -16, 8, 6);
    ctx.strokeStyle = '#dfe9c0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(4, -14);
    ctx.lineTo(11, -12);
    ctx.lineTo(11, -4);
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(0, -19, 2.6 + spark * 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(-4, -2, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  ctx.shadowColor = '#4dffa0';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#f2f6ff';
  roundRectPath(-19, -14, 38, 28, 6);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(10,20,30,0.55)';
  ctx.lineWidth = 2;
  roundRectPath(-19, -14, 38, 28, 6);
  ctx.stroke();
  ctx.fillStyle = '#ff3d5e';
  ctx.fillRect(-4, -9, 8, 18);
  ctx.fillRect(-10, -3, 20, 6);
  ctx.restore();
}

function roundRectPath(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawEnemy(e) {
  const isBig = e.type === 'big';
  const s = isBig ? e.cell * e.scale : 48 * e.scale;
  const bob = e.type === 'fast' ? Math.sin(uiTime * 9 + e.seed * 10) * 5 - 4 : 0;
  drawShadow(e.x, e.y + s * 0.26, s * 0.24, s * 0.085, e.type === 'fast' ? 0.22 : 0.36);
  if (e.type === 'boss' || isBig) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const pa = 0.3 + 0.16 * Math.sin(uiTime * 4 + e.seed * 6);
    ctx.strokeStyle = e.color;
    ctx.globalAlpha = pa;
    ctx.lineWidth = 2.5;
    ctx.shadowColor = e.glow || e.color;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.ellipse(e.x, e.y + s * 0.24, s * 0.46, s * 0.17, 0, 0, Math.PI * 2);
    ctx.stroke();
    if (e.phase2 || e.enraged) {
      ctx.beginPath();
      ctx.ellipse(e.x, e.y + s * 0.24, s * 0.58, s * 0.22, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.save();
  if (e.flash > 0) ctx.filter = 'brightness(3) saturate(0.3)';
  else if (e.wind > 0) ctx.filter = 'brightness(1.6) saturate(2) hue-rotate(-30deg)';
  else if (isBig && e.enraged) ctx.filter = 'brightness(1.25) saturate(1.6) hue-rotate(-18deg)';
  if (e.wind > 0) ctx.translate(Math.sin(uiTime * 70) * 2.5, 0);
  if (isBig) {
    const img = assets[e.img];
    if (img) {
      let alpha = 1;
      if (e.riseT > 0) {
        const k = 1 - Math.max(0, Math.min(1, e.riseT));
        alpha = k;
        ctx.translate(0, (1 - k) * 26);
      }
      ctx.globalAlpha *= alpha;
      const cell = e.cell;
      ctx.drawImage(img, cell * (e.frame % 3), cell * (e.row % 4), cell, cell, Math.round(e.x - s / 2), Math.round(e.y - s * 0.68), s, s);
    }
  } else {
    drawCharSprite(assets[e.img], e.bx, e.by, e.dir, e.frame, e.x, e.y, e.scale, bob);
  }
  ctx.restore();
  if (e.slowT > 0) {
    ctx.save();
    ctx.strokeStyle = 'rgba(77,232,255,0.8)';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#4de8ff';
    ctx.shadowBlur = 8;
    for (let k = 0; k < 3; k++) {
      const a = uiTime * 5 + k * 2.1 + e.seed * 6;
      ctx.beginPath();
      ctx.arc(e.x + Math.cos(a) * (e.r + 6), e.y - 12 + Math.sin(a) * (e.r + 4), 2.4 + Math.sin(uiTime * 18 + k) * 0.8, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
  if (e.wind > 0) {
    const a = 0.5 + 0.5 * Math.sin(uiTime * 20);
    ctx.save();
    ctx.strokeStyle = e.color || '#ff4d6d';
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.45 + 0.45 * a;
    ctx.shadowColor = e.glow || '#ff2d55';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.r + 10 + a * 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  if (e.sayT > 0 && e.sayText) {
    drawSpeech(e.x, e.y - s * 0.86 - 16, e.sayText, e.color);
  }
}

function drawPlayer() {
  const p = player;
  if (p.hp <= 0) return;
  const s = 48 * 1.8;
  drawShadow(p.x, p.y + s * 0.26, s * 0.24, s * 0.085, 0.38);
  if (powers.shieldT > 0) {
    const fade = Math.min(1, powers.shieldT / 0.55);
    const r = 38 + Math.sin(uiTime * 5) * 2;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = (0.5 + 0.2 * Math.sin(uiTime * 9)) * fade;
    const g = ctx.createRadialGradient(p.x, p.y - 10, r * 0.5, p.x, p.y - 10, r);
    g.addColorStop(0, 'rgba(80,230,255,0)');
    g.addColorStop(0.72, 'rgba(80,230,255,0.22)');
    g.addColorStop(1, 'rgba(150,248,255,0.85)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y - 10, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(170,250,255,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y - 10, r, 0, Math.PI * 2);
    ctx.stroke();
    for (let k = 0; k < 3; k++) {
      const a0 = uiTime * 2.4 + k * 2.1;
      ctx.beginPath();
      ctx.arc(p.x, p.y - 10, r - 4 + Math.sin(uiTime * 6 + k) * 1.5, a0, a0 + 0.7);
      ctx.stroke();
    }
    ctx.restore();
  }
  const blink = p.invuln > 0 && powers.shieldT <= 0 && p.dashT <= 0 && Math.floor(uiTime * 18) % 2 === 0;
  ctx.save();
  ctx.globalAlpha = blink ? 0.4 : 1;
  drawCharSprite(assets.actor1, 288, 0, p.dir, p.frame, p.x, p.y, 1.8, 0);
  ctx.restore();
  if (powers.turboT > 0) {
    const a = Math.min(1, powers.turboT / 0.5);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.6 * a;
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.shadowColor = '#ffd166';
    ctx.shadowBlur = 10;
    for (let k = 0; k < 3; k++) {
      const off = 22 + k * 11;
      ctx.beginPath();
      ctx.arc(p.x, p.y - 4, off, Math.PI * 0.12 + Math.sin(uiTime * 20 + k) * 0.1, Math.PI * 0.88);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawParticles() {
  for (const q of particles) {
    const a = Math.max(0, q.life / q.max);
    ctx.globalAlpha = a;
    ctx.fillStyle = q.color;
    ctx.beginPath();
    ctx.arc(q.x, q.y, q.size * (0.4 + 0.6 * a), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawBullets() {
  ctx.lineCap = 'round';
  for (const b of bullets) {
    ctx.save();
    ctx.shadowColor = b.color;
    ctx.shadowBlur = b.explode ? 18 : 12;
    if (b.weapon === 'launcher') {
      ctx.fillStyle = '#3a2415';
      ctx.beginPath();
      ctx.arc(b.x, b.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(b.x - b.vx * 0.012, b.y - b.vy * 0.012, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (b.weapon === 'harpoon' || b.weapon === 'rifle') {
      const k = b.weapon === 'harpoon' ? 0.05 : 0.035;
      ctx.strokeStyle = b.color;
      ctx.lineWidth = b.trail;
      ctx.beginPath();
      ctx.moveTo(b.x - b.vx * k, b.y - b.vy * k);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(b.x - b.vx * 0.02, b.y - b.vy * 0.02);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    } else {
      ctx.strokeStyle = b.color;
      ctx.lineWidth = b.trail;
      ctx.beginPath();
      ctx.moveTo(b.x - b.vx * 0.028, b.y - b.vy * 0.028);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(b.x, b.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.lineCap = 'butt';
}

function drawExplosions() {
  for (const ex of explosions) {
    const k = Math.max(0, ex.t / ex.max);
    const rad = ex.r * (1.06 - k * 0.45);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.max(0, Math.min(1, k * 1.25));
    const g = ctx.createRadialGradient(ex.x, ex.y, rad * 0.08, ex.x, ex.y, rad);
    g.addColorStop(0, 'rgba(255,236,170,0.95)');
    g.addColorStop(0.45, 'rgba(255,150,60,0.6)');
    g.addColorStop(1, 'rgba(255,90,40,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(ex.x, ex.y, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(255,230,160,${k * 0.9})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(ex.x, ex.y, rad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawGrenades() {
  if (!thrown.length) return;
  for (const g of thrown) {
    const k = Math.min(1, Math.max(0, g.t / g.dur));
    const x = g.sx + (g.tx - g.sx) * k;
    const gy = g.sy + (g.ty - g.sy) * k;
    const h = Math.sin(k * Math.PI) * 78;
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.4 * k;
    ctx.strokeStyle = 'rgba(255,209,102,0.8)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 9]);
    ctx.lineDashOffset = uiTime * 40;
    ctx.beginPath();
    ctx.arc(g.tx, g.ty, GRENADE_RADIUS, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 0.1 + 0.12 * k;
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(g.tx, g.ty, GRENADE_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = 0.3 * (1 - h / 90);
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.ellipse(x, gy, 9 - h * 0.04, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(x, gy - 14 - h);
    ctx.rotate(g.spin + k * 9);
    ctx.shadowColor = '#ffd166';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#3c4a2a';
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9e86c';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#b7d36b';
    ctx.fillRect(-3.5, -12, 7, 5);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(0, -15, 2.4 + Math.sin(uiTime * 30) * 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawEnemyShots() {
  ctx.lineCap = 'round';
  for (const s of enemyShots) {
    const col = s.color || '#c084fc';
    ctx.shadowColor = col;
    ctx.shadowBlur = 14;
    ctx.strokeStyle = col;
    ctx.fillStyle = '#ffffff';
    if (s.kind === 'knife') {
      const a = Math.atan2(s.vy, s.vx);
      const len = 19;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(a);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(8, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(4, -4.5);
      ctx.lineTo(13, 0);
      ctx.lineTo(4, 4.5);
      ctx.closePath();
      ctx.fillStyle = col;
      ctx.fill();
      ctx.fillStyle = '#5a3b10';
      ctx.fillRect(-15, -2, 6, 4);
      ctx.restore();
      continue;
    }
    if (s.kind === 'shard') {
      const a = Math.atan2(s.vy, s.vx);
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(a);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-7, 0);
      ctx.lineTo(0, -4);
      ctx.lineTo(9, 0);
      ctx.lineTo(0, 4);
      ctx.closePath();
      ctx.fillStyle = col;
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(2, 0, 1.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      continue;
    }
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(s.x - s.vx * 0.05, s.y - s.vy * 0.05);
    ctx.lineTo(s.x, s.y);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, Math.max(3, (s.r || 7) - 2), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.lineCap = 'butt';
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';
}

function drawLaser() {
  if (state !== 'playing' || player.hp <= 0) return;
  const p = player;
  const wp = WEAPON_MAP[weapon];
  const ca = Math.cos(p.aim), sa = Math.sin(p.aim);
  const sx = p.x + ca * 26, sy = p.y - 8 + sa * 26;
  const maxLen = Math.max(180, Math.min(520, wp.speed * (1 + 0.2 * upgrades.range) * wp.life * 0.5));
  let len = maxLen;
  for (let d = 20; d <= maxLen; d += 12) {
    const x = sx + ca * d, y = sy + sa * d;
    if (x < BOUNDS.x0 || x > BOUNDS.x1 || y < BOUNDS.y0 || y > BOUNDS.y1) {
      len = d;
      break;
    }
    let hit = false;
    for (const o of obstacles) {
      if (circleRectOverlap(x, y, 5, o)) {
        hit = true;
        break;
      }
    }
    if (hit) {
      len = d;
      break;
    }
  }
  const ex = sx + ca * len, ey = sy + sa * len;
  const g = ctx.createLinearGradient(sx, sy, ex, ey);
  g.addColorStop(0, wp.color + '66');
  g.addColorStop(1, wp.color + '00');
  ctx.save();
  ctx.strokeStyle = g;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(ex, ey);
  ctx.stroke();
  ctx.restore();
}

function drawLowHp() {
  if (state !== 'playing' || !player || player.hp !== 1) return;
  const a = 0.12 + 0.08 * Math.sin(uiTime * 6);
  const g = ctx.createRadialGradient(
    W / 2, H / 2, Math.min(W, H) * 0.3,
    W / 2, H / 2, Math.max(W, H) * 0.72
  );
  g.addColorStop(0, 'rgba(255,0,60,0)');
  g.addColorStop(1, `rgba(255,0,60,${a})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function text(str, x, y, size, color, opts = {}) {
  const {
    align = 'center', weight = 800, glow = null, alpha = 1,
    spacing = 0, baseline = 'middle',
  } = opts;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`;
  if (glow) {
    ctx.shadowColor = glow;
    ctx.shadowBlur = size * 0.35;
  }
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
  ctx.restore();
}

function drawPowerIcon(id, cx, cy, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = color;
  ctx.shadowBlur = 7;
  if (id === 'meteor') {
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.moveTo(cx - 3 + k * 4.5, cy + 4 - k * 1.2);
      ctx.lineTo(cx + 6 + k * 3, cy - 13 + k * 1.5);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx - 5, cy + 6, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 1.8;
    for (const a of [0.1, 1.2, 2.3]) {
      ctx.beginPath();
      ctx.moveTo(cx - 5 + Math.cos(a) * 8.5, cy + 6 + Math.sin(a) * 8.5);
      ctx.lineTo(cx - 5 + Math.cos(a) * 11.5, cy + 6 + Math.sin(a) * 11.5);
      ctx.stroke();
    }
  } else if (id === 'shield') {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 13);
    ctx.lineTo(cx + 11, cy - 8);
    ctx.lineTo(cx + 10, cy + 3);
    ctx.quadraticCurveTo(cx + 7, cy + 10, cx, cy + 14);
    ctx.quadraticCurveTo(cx - 7, cy + 10, cx - 10, cy + 3);
    ctx.lineTo(cx - 11, cy - 8);
    ctx.closePath();
    ctx.globalAlpha = 0.28;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy - 6);
    ctx.lineTo(cx, cy + 6);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(cx + 3, cy - 14);
    ctx.lineTo(cx - 8, cy + 2);
    ctx.lineTo(cx - 1, cy + 2);
    ctx.lineTo(cx - 4, cy + 14);
    ctx.lineTo(cx + 8, cy - 3);
    ctx.lineTo(cx + 1, cy - 3);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawPowerSlots() {
  const pad = 26;
  const s = 46;
  const y = H - pad - 26 - s;
  const pulse = powerPulseT > 0 ? powerPulseT / 0.4 : 0;
  text('PODERES', pad, y - 10, 8.5, pulse > 0 ? '#7df9ff' : 'rgba(160,220,255,0.55)', {
    align: 'left', weight: 700, spacing: 2, alpha: 0.75 + 0.25 * pulse,
  });
  for (let i = 0; i < POWERS.length; i++) {
    const pw = POWERS[i];
    const x = pad + i * (s + 9);
    const cd = powers[pw.id];
    const activeT = pw.id === 'shield' ? powers.shieldT : pw.id === 'turbo' ? powers.turboT : 0;
    const ready = cd <= 0;
    const active = activeT > 0;
    ctx.save();
    ctx.fillStyle = active ? 'rgba(14,36,54,0.92)' : 'rgba(8,14,30,0.84)';
    roundRectPath(x, y, s, s, 10);
    ctx.fill();
    ctx.lineWidth = active ? 2.2 : 1.5 + pulse * 1.4;
    ctx.strokeStyle = active ? pw.color : ready ? 'rgba(205,232,255,0.55)' : `rgba(125,249,255,${0.2 + pulse * 0.6})`;
    if (active || (pulse > 0 && cd > 0)) {
      ctx.shadowColor = pw.color;
      ctx.shadowBlur = active ? 14 : 6 + pulse * 16;
    }
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = ready || active ? 1 : 0.34;
    drawPowerIcon(pw.id, x + s / 2, y + s / 2, ready || active ? pw.color : 'rgba(180,212,240,0.95)');
    ctx.restore();
    if (!ready) {
      ctx.save();
      roundRectPath(x, y, s, s, 10);
      ctx.clip();
      ctx.fillStyle = 'rgba(4,8,18,0.74)';
      ctx.fillRect(x, y, s, s * Math.min(1, cd / pw.cd));
      ctx.restore();
      text(String(Math.ceil(cd)), x + s / 2, y + s / 2 + 1, 16, '#ffffff', {
        weight: 800, glow: 'rgba(0,0,0,0.9)',
      });
    } else if (active) {
      const frac = Math.max(0, Math.min(1, activeT / POWER_DUR[pw.id]));
      ctx.save();
      ctx.fillStyle = pw.color;
      ctx.shadowColor = pw.color;
      ctx.shadowBlur = 8;
      ctx.fillRect(x + 5, y + s - 6, (s - 10) * frac, 3);
      ctx.restore();
    }
    text(pw.label, x + s - 5, y + 9, 10, ready ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.45)', {
      align: 'right', weight: 800,
    });
  }
}

function drawGrenadeHud() {
  const pad = 26;
  const s = 46;
  const y = H - pad - 26 - s;
  const x = pad + POWERS.length * (s + 9) + 8;
  const w = 116;
  const full = grenades >= GRENADE_MAX;
  const empty = grenades <= 0;
  text('GRANADAS', x, y - 10, 8.5, full ? '#ffd166' : 'rgba(190,220,255,0.55)', {
    align: 'left', weight: 700, spacing: 2, alpha: full ? 0.85 + 0.15 * Math.sin(uiTime * 8) : 0.9,
  });
  ctx.save();
  ctx.fillStyle = empty ? 'rgba(8,14,30,0.6)' : 'rgba(8,14,30,0.84)';
  roundRectPath(x, y, w, s, 10);
  ctx.fill();
  ctx.lineWidth = full ? 2 : 1.5;
  ctx.strokeStyle = full ? 'rgba(255,209,102,0.85)' : empty ? 'rgba(190,220,255,0.22)' : 'rgba(205,232,255,0.45)';
  if (full) {
    ctx.shadowColor = '#ffd166';
    ctx.shadowBlur = 10;
  }
  ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = empty ? 0.32 : 1;
  drawGrenadeIcon(x + 22, y + s / 2 + 2, empty ? '#b4c8a0' : '#d9e86c');
  ctx.restore();
  for (let i = 0; i < GRENADE_MAX; i++) {
    const px = x + 46 + i * 14;
    const on = i < grenades;
    ctx.save();
    ctx.beginPath();
    ctx.arc(px, y + s / 2 - 6, 4.4, 0, Math.PI * 2);
    ctx.fillStyle = on ? '#d9e86c' : 'rgba(255,255,255,0.13)';
    if (on) {
      ctx.shadowColor = '#d9e86c';
      ctx.shadowBlur = 8;
    }
    ctx.fill();
    ctx.restore();
  }
  text(`${grenades}/${GRENADE_MAX}`, x + w - 8, y + s - 11, 10, full ? '#ffd166' : empty ? 'rgba(230,242,255,0.4)' : 'rgba(230,242,255,0.8)', {
    align: 'right', weight: 800, spacing: 1,
  });
  text('C / DER', x + w - 8, y + 11, 8.5, empty ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.6)', {
    align: 'right', weight: 800,
  });
}

function drawGrenadeIcon(cx, cy, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.45);
  ctx.fillStyle = '#2c3720';
  ctx.beginPath();
  ctx.arc(0, 2, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 2, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.fillRect(-3.5, -11, 7, 5);
  ctx.beginPath();
  ctx.moveTo(3.5, -9.5);
  ctx.lineTo(9, -8);
  ctx.lineTo(9, -2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.arc(-3, -1, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCarWarnHud() {
  if (!carWarn) return;
  const blink = Math.floor(uiTime * 10) % 2 === 0;
  const sy = Math.max(112, Math.min(H - 150, LANES[carWarn.lane] - cam.y + H / 2));
  const dir = carWarn.dir;
  const sx = dir > 0 ? 30 : W - 30;
  ctx.save();
  ctx.globalAlpha = blink ? 0.95 : 0.45;
  ctx.fillStyle = '#ffb703';
  ctx.shadowColor = '#ffb703';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  if (dir > 0) {
    ctx.moveTo(sx + 14, sy);
    ctx.lineTo(sx - 10, sy - 14);
    ctx.lineTo(sx - 10, sy + 14);
  } else {
    ctx.moveTo(sx - 14, sy);
    ctx.lineTo(sx + 10, sy - 14);
    ctx.lineTo(sx + 10, sy + 14);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  text('¡AUTO!', dir > 0 ? sx + 40 : sx - 40, sy - 16, 13, '#ffd166', {
    align: dir > 0 ? 'left' : 'right', weight: 800, spacing: 2, glow: 'rgba(255,140,40,0.9)',
    alpha: blink ? 0.95 : 0.4,
  });
}

function drawExitHud() {
  if (!exitGate || transition || state !== 'playing') return;
  const sc = SC();
  const next = SCENES[(scene + 1) % SCENES.length];
  const dir = exitGate.side === 'right' ? 1 : -1;
  const wx = (exitGate.side === 'right' ? WORLD.w - 16 : 16) - cam.x + W / 2;
  const sx = Math.max(52, Math.min(W - 52, wx));
  const sy = Math.max(170, Math.min(H - 200, exitGate.y - cam.y + H / 2));
  const blink = 0.55 + 0.45 * Math.sin(uiTime * 7);
  ctx.save();
  ctx.globalAlpha = 0.55 + 0.45 * blink;
  ctx.strokeStyle = sc.neon;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = sc.neon;
  ctx.shadowBlur = 14;
  for (let i = 0; i < 3; i++) {
    const x = sx + dir * (i * 16 - 16);
    ctx.beginPath();
    ctx.moveTo(x - dir * 8, sy - 16);
    ctx.lineTo(x + dir * 8, sy);
    ctx.lineTo(x - dir * 8, sy + 16);
    ctx.stroke();
  }
  ctx.restore();
  const align = dir > 0 ? 'right' : 'left';
  const tx = sx - dir * 36;
  text('SALIDA', tx, sy - 8, 14, '#ffffff', {
    align, weight: 800, spacing: 3, glow: sc.neon, alpha: 0.7 + 0.3 * blink,
  });
  text(`→ ${next.name}`, tx, sy + 12, 10.5, sc.neon, {
    align, weight: 700, spacing: 1.5, alpha: 0.6 + 0.3 * blink,
  });
}

function drawHud() {
  if (state === 'menu' || !player) return;
  const pad = 26;

  for (let i = 0; i < player.maxHp; i++) {
    const filled = i < player.hp;
    ctx.save();
    ctx.font = `26px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    if (filled) {
      ctx.shadowColor = '#ff2d55';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#ff4d6d';
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
    }
    ctx.fillText('♥', pad + i * 30, pad + 12);
    ctx.restore();
  }

  const dw = 88, dh = 5, dy = pad + 34;
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(pad, dy, dw, dh);
  const ready = player.dashCd <= 0;
  ctx.save();
  if (ready) {
    ctx.shadowColor = '#7df9ff';
    ctx.shadowBlur = 8;
  }
  ctx.fillStyle = ready ? '#7df9ff' : 'rgba(125,249,255,0.55)';
  ctx.fillRect(pad, dy, dw * Math.max(0, 1 - player.dashCd / (player.dashMax || 0.95)), dh);
  ctx.restore();

  text(SC().name, pad, dy + 20, 10.5, SC().neon, {
    align: 'left', weight: 800, spacing: 3, alpha: 0.8,
  });

  text(String(score), W / 2, pad + 20, 38, '#ffffff', { glow: 'rgba(125,249,255,0.9)', spacing: 2 });
  text('PUNTOS', W / 2, pad + 52, 11, 'rgba(160,220,255,0.75)', { weight: 700, spacing: 4 });

  text(`OLEADA ${wave}`, W - pad, pad + 12, 20, '#7df9ff', { align: 'right', glow: 'rgba(125,249,255,0.7)', spacing: 2 });
  text(`RÉCORD ${best}`, W - pad, pad + 40, 13, 'rgba(230,240,255,0.65)', { align: 'right', weight: 700, spacing: 2 });
  text(`$ ${money}`, W - pad, pad + 68, 17, '#ffd166', {
    align: 'right', weight: 800, glow: 'rgba(255,183,3,0.65)', spacing: 1,
  });

  const wdef = WEAPON_MAP[weapon];
  text(wdef.name.toUpperCase(), pad, H - pad, 15, wdef.color, {
    align: 'left', weight: 800, spacing: 3, glow: wdef.color, alpha: 0.85,
  });
  text('E · TIENDA', W - pad, H - pad, 13, 'rgba(125,249,255,0.75)', {
    align: 'right', weight: 700, spacing: 3,
  });
  drawPowerSlots();
  drawGrenadeHud();
  drawCarWarnHud();
  drawExitHud();

  const big = enemies.find((e) => e.type === 'big');
  const boss = enemies.find((e) => e.type === 'boss');
  if (boss || big) {
    const isBigBar = !boss && big;
    const cur = isBigBar ? big : boss;
    const bd = isBigBar ? BIGS[big.big] : (BOSSES[boss.boss] || BOSSES.knight);
    const bw = isBigBar ? Math.min(640, W * 0.62) : Math.min(560, W * 0.55);
    const bx = W / 2 - bw / 2;
    const by = 112;
    text(isBigBar ? `BIG MONSTER · ${bd.name}` : bd.name, W / 2, by - 12, isBigBar ? 15 : 13, bd.color, {
      weight: 800, spacing: isBigBar ? 3 : 4, glow: bd.glow,
    });
    const phase2 = isBigBar ? big.enraged : boss.phase2;
    if (phase2) {
      text('FASE 2', bx + bw + 12, by + 6, 10, '#ffffff', {
        align: 'left', weight: 800, spacing: 2, glow: bd.glow,
        alpha: 0.6 + 0.4 * Math.sin(uiTime * 8),
      });
    }
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(bx, by, bw, 12);
    const frac = Math.max(0, cur.hp / cur.maxHp);
    ctx.save();
    ctx.shadowColor = bd.glow;
    ctx.shadowBlur = 12;
    ctx.fillStyle = bd.color;
    ctx.fillRect(bx, by, bw * frac, 12);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, 11);
  }
}

function drawBanner() {
  if (state !== 'playing' || !banner || banner.t <= 0) return;
  const total = 2.4;
  const elapsed = total - banner.t;
  const a = Math.max(0, Math.min(1, elapsed / 0.25, banner.t / 0.45));
  const bossy = enemies.some((e) => e.type === 'boss' || e.type === 'big');
  const by = H * 0.2 + (bossy ? 46 : 0);
  text(banner.text, W / 2, by, Math.min(58, W * 0.06), '#7df9ff', {
    glow: 'rgba(125,249,255,0.8)', alpha: a, spacing: 8,
  });
  if (banner.sub) {
    text(banner.sub, W / 2, by + 52, Math.min(26, W * 0.028), '#ff6b8a', {
      glow: 'rgba(255,45,85,0.8)', alpha: a, spacing: 4, weight: 700,
    });
  }
}

function wrapText(str, maxW, font) {
  ctx.save();
  ctx.font = font;
  const out = [];
  let line = '';
  for (const word of str.split(' ')) {
    const t = line ? line + ' ' + word : word;
    if (line && ctx.measureText(t).width > maxW) {
      out.push(line);
      line = word;
    } else {
      line = t;
    }
  }
  if (line) out.push(line);
  ctx.restore();
  return out;
}

function drawToastFx() {
  if (!toast || dialogue || state !== 'playing') return;
  const a = Math.max(0, Math.min(1, (toast.max - toast.t) / 0.25, toast.t / 0.4));
  if (a <= 0) return;
  const tw = Math.min(W - 40, 680), bh = 64;
  const bx = Math.round((W - tw) / 2), by = Math.round(H - bh - 24);
  ctx.save();
  ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(6,10,24,0.9)';
  roundRectPath(bx, by, tw, bh, 14);
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = 'rgba(125,249,255,0.6)';
  ctx.shadowColor = 'rgba(18,230,255,0.5)';
  ctx.shadowBlur = 14;
  ctx.stroke();
  ctx.restore();
  const vega = SPEAKERS.vega;
  const fx0 = bx + 10, fy0 = by + 10;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(14,20,40,0.95)';
  roundRectPath(fx0, fy0, 44, 44, 9);
  ctx.fill();
  roundRectPath(fx0, fy0, 44, 44, 9);
  ctx.clip();
  const fi = assets[vega.face];
  if (fi) ctx.drawImage(fi, (vega.fi % 4) * 144, Math.floor(vega.fi / 4) * 144, 144, 144, fx0, fy0, 44, 44);
  ctx.restore();
  text('VEGA · RADIO', bx + 66, by + 16, 9.5, '#7df9ff', { align: 'left', weight: 800, spacing: 2, alpha: a });
  const rows = wrapText(toast.text, tw - 84, `600 14px ${FONT}`);
  rows.slice(0, 2).forEach((ln, k) => text(ln, bx + 66, by + 36 + k * 17, 14, 'rgba(236,245,255,0.95)', {
    align: 'left', weight: 600, alpha: a,
  }));
}

function drawDialogue() {
  if (!dialogue) return;
  const d = dialogue;
  const line = d.lines[d.i];
  if (!line) return;
  const bw = Math.min(W - 40, 900), bh = 152;
  const bx = Math.round((W - bw) / 2), by = Math.round(H - bh - 28);
  ctx.save();
  ctx.fillStyle = 'rgba(6,10,24,0.94)';
  roundRectPath(bx, by, bw, bh, 16);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = line.color;
  ctx.globalAlpha = 0.85;
  ctx.shadowColor = line.color;
  ctx.shadowBlur = 20;
  ctx.stroke();
  ctx.restore();

  const ps = 112;
  const fx0 = bx + 20, fy0 = by + 20;
  ctx.save();
  ctx.fillStyle = 'rgba(14,20,40,0.95)';
  roundRectPath(fx0, fy0, ps, ps, 12);
  ctx.fill();
  roundRectPath(fx0, fy0, ps, ps, 12);
  ctx.clip();
  const art = line.art ? assets[line.art] : null;
  const fimg = assets[line.face];
  if (art) {
    const g = ctx.createRadialGradient(fx0 + ps / 2, fy0 + ps / 2, 6, fx0 + ps / 2, fy0 + ps / 2, ps * 0.72);
    g.addColorStop(0, 'rgba(255,255,255,0.16)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(fx0, fy0, ps, ps);
    ctx.save();
    ctx.shadowColor = line.color;
    ctx.shadowBlur = 8;
    const box = ps - 10;
    const k = Math.min(box / art.width, box / art.height);
    const dw = art.width * k, dh = art.height * k;
    ctx.drawImage(art, fx0 + (ps - dw) / 2, fy0 + (ps - dh) / 2, dw, dh);
    ctx.restore();
  } else if (fimg) {
    ctx.drawImage(fimg, (line.fi % 4) * 144, Math.floor(line.fi / 4) * 144, 144, 144, fx0, fy0, ps, ps);
  }
  ctx.restore();
  ctx.save();
  roundRectPath(fx0, fy0, ps, ps, 12);
  ctx.lineWidth = 2;
  ctx.strokeStyle = line.color;
  ctx.shadowColor = line.color;
  ctx.shadowBlur = 10;
  ctx.stroke();
  ctx.restore();

  const tx0 = fx0 + ps + 24;
  const tw = Math.max(120, bx + bw - 26 - tx0);
  text(line.name, tx0, by + 34, 19, line.color, { align: 'left', weight: 800, spacing: 2, glow: line.color });
  ctx.save();
  ctx.font = `800 19px ${FONT}`;
  const nw = ctx.measureText(line.name).width + Math.max(0, line.name.length - 1) * 2;
  ctx.restore();
  if (line.role) {
    text(line.role, tx0 + nw + 12, by + 35, 10.5, 'rgba(170,200,230,0.7)', { align: 'left', weight: 700, spacing: 2 });
  }

  const full = line.text;
  const n = Math.min(full.length, Math.floor(d.shown));
  const rows = wrapText(full.slice(0, n), tw, `600 16px ${FONT}`);
  rows.slice(0, 4).forEach((ln, k) => text(ln, tx0, by + 68 + k * 23, 16, 'rgba(238,246,255,0.96)', {
    align: 'left', weight: 600,
  }));

  text(`${d.i + 1} / ${d.lines.length}`, bx + bw - 24, by + bh - 18, 11, 'rgba(160,190,220,0.65)', {
    align: 'right', weight: 700, spacing: 1,
  });
  if (n >= full.length) {
    const bl = 0.55 + 0.45 * Math.sin(uiTime * 7);
    text('CLIC / ENTER »', bx + bw - 76, by + bh - 18, 11.5, line.color, {
      align: 'right', weight: 800, spacing: 2, alpha: bl,
    });
  }
}

function renderOverlay() {
  if (state === 'playing') return;
  ctx.fillStyle = 'rgba(5,6,15,0.72)';
  ctx.fillRect(0, 0, W, H);

  const cx = W / 2, cy = H / 2;
  const pulse = 0.6 + 0.4 * Math.sin(uiTime * 4);

  if (state === 'shop') {
    drawShop();
    return;
  }

  if (state === 'menu') {
    text('SECTOR NEÓN', cx, cy - 160, Math.min(96, W * 0.085), '#7df9ff', {
      glow: '#12e6ff', spacing: 10,
    });
    text('TOP-DOWN SHOOTER', cx, cy - 102, 16, '#ff4d6d', {
      glow: 'rgba(255,45,85,0.8)', weight: 700, spacing: 8,
    });
    const lines = [
      'WASD / Flechas — moverte · Ratón — apuntar y disparar',
      'Shift / Espacio — esquivar · C / clic derecho — lanzar granada (máx. 3)',
      'Q · Meteorito   ·   F · Escudo   ·   G · Turbo',
      'E / Tab — tienda de armas   ·   1-6 — cambiar de arma',
      'T — hablar con personajes   ·   P / Esc — pausa',
      'Cada baja recarga tus poderes y puede soltar granadas',
      '¡Los enemigos también lanzan poderes! Esquiva orbes, cuchillos, bombas y ondas',
      '¡Los barriles azules y los autos rojos explotan!',
      'Al caer un jefe despierta un Big Monster: lento pero muy duro',
      'Tras vencer al Big Monster, cruza el portón para cambiar de escenario',
    ];
    lines.forEach((ln, i) => text(ln, cx, cy - 80 + i * 20, 14, i >= 6 ? '#ffb703' : 'rgba(226,238,255,0.86)', {
      weight: i >= 6 ? 700 : 600, spacing: 1,
    }));
    if (best > 0) {
      text(`RÉCORD ${best}`, cx, cy + 132, 16, '#ffb703', { weight: 700, spacing: 3 });
    }
    text('HAZ CLIC O PULSA ENTER PARA EMPEZAR', cx, cy + 176, 18, '#ffffff', {
      alpha: pulse, spacing: 3,
    });
  } else if (state === 'paused') {
    text('PAUSA', cx, cy - 40, Math.min(84, W * 0.075), '#7df9ff', {
      glow: '#12e6ff', spacing: 12,
    });
    text('P o Esc para continuar', cx, cy + 30, 18, 'rgba(226,238,255,0.86)', {
      weight: 600, spacing: 2,
    });
    text('E / Tab — tienda de armas', cx, cy + 64, 15, 'rgba(255,209,102,0.85)', {
      weight: 700, spacing: 2,
    });
    text('Q / F / G — poderes (recargan al derribar)', cx, cy + 94, 14, 'rgba(125,249,255,0.8)', {
      weight: 700, spacing: 2,
    });
    text('C / clic derecho — granada (máx. 3)  ·  T — hablar', cx, cy + 122, 14, 'rgba(255,209,102,0.85)', {
      weight: 700, spacing: 2,
    });
    text('Cuidado: los enemigos también lanzan poderes', cx, cy + 150, 13, 'rgba(226,238,255,0.7)', {
      weight: 600, spacing: 1.5,
    });
  } else if (state === 'gameover') {
    text('FIN DEL JUEGO', cx, cy - 150, Math.min(74, W * 0.07), '#ff4d6d', {
      glow: '#ff2d55', spacing: 8,
    });
    text('PUNTUACIÓN', cx, cy - 72, 14, 'rgba(160,220,255,0.75)', { weight: 700, spacing: 5 });
    text(String(score), cx, cy - 26, 64, '#ffffff', {
      glow: 'rgba(125,249,255,0.9)', spacing: 2,
    });
    text(`OLEADA ALCANZADA ${wave}`, cx, cy + 34, 16, 'rgba(226,238,255,0.86)', {
      weight: 600, spacing: 3,
    });
    if (newRecord) {
      text('¡NUEVO RÉCORD!', cx, cy + 74, 22, '#ffb703', {
        glow: 'rgba(255,183,3,0.8)', weight: 800, spacing: 4,
        alpha: 0.75 + 0.25 * Math.sin(uiTime * 7),
      });
    } else {
      text(`RÉCORD ${best}`, cx, cy + 74, 16, 'rgba(230,240,255,0.7)', {
        weight: 700, spacing: 3,
      });
    }
    text('CLIC O ENTER PARA REINTENTAR', cx, cy + 140, 18, '#ffffff', {
      alpha: pulse, spacing: 3,
    });
  }
}

function drawCursor() {
  const { x, y } = mouse;
  ctx.save();
  ctx.strokeStyle = 'rgba(125,249,255,0.85)';
  ctx.lineWidth = 1.6;
  ctx.shadowColor = '#12e6ff';
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.arc(x, y, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 20, y);
  ctx.lineTo(x - 6, y);
  ctx.moveTo(x + 6, y);
  ctx.lineTo(x + 20, y);
  ctx.moveTo(x, y - 20);
  ctx.lineTo(x, y - 6);
  ctx.moveTo(x, y + 6);
  ctx.lineTo(x, y + 20);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x, y, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function shopLayout() {
  const pw = Math.min(W - 48, 1000);
  const ph = Math.min(H - 40, 640);
  const px = Math.round((W - pw) / 2);
  const py = Math.round((H - ph) / 2);
  const headH = 78;
  const pad = 16;
  const gap = 22;
  const leftW = Math.round((pw - pad * 2 - gap) * 0.58);
  const lx = px + pad;
  const rx = lx + leftW + gap;
  const rw = px + pw - pad - rx;
  const top = py + headH;
  const listH = ph - headH - pad;
  const cardGap = 8;
  const n = WEAPONS.length;
  const ch = Math.floor((listH - cardGap * (n - 1)) / n);
  const cards = WEAPONS.map((w, i) => ({
    rect: { x: lx, y: top + i * (ch + cardGap), w: leftW, h: ch },
    w, i,
  }));
  const upGap = 10;
  const uh = Math.floor((listH - upGap * 2) / 3);
  const ups = UPGRADES.map((u, i) => ({
    rect: { x: rx, y: top + i * (uh + upGap), w: rw, h: uh },
    u,
  }));
  return { px, py, pw, ph, pad, rx, rw, cards, ups };
}

function drawWeaponIcon(wp, cx, cy, maxW, maxH) {
  const img = assets[wp.sheet];
  if (!img) return;
  const sc = Math.min(maxW / wp.sw, maxH / wp.sh, 2.4);
  const dw = Math.round(wp.sw * sc), dh = Math.round(wp.sh * sc);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.shadowColor = wp.color;
  ctx.shadowBlur = 10;
  ctx.drawImage(img, wp.sx, wp.sy, wp.sw, wp.sh, Math.round(cx - dw / 2), Math.round(cy - dh / 2), dw, dh);
  ctx.restore();
}

function drawShop() {
  const L = shopLayout();
  ctx.save();
  ctx.fillStyle = 'rgba(6,10,24,0.95)';
  roundRectPath(L.px, L.py, L.pw, L.ph, 18);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(125,249,255,0.45)';
  ctx.shadowColor = 'rgba(18,230,255,0.5)';
  ctx.shadowBlur = 22;
  ctx.stroke();
  ctx.restore();

  const hx = L.px + 22;
  text('TIENDA DE ARMAS', hx, L.py + 32, Math.min(28, W * 0.026), '#7df9ff', {
    align: 'left', glow: '#12e6ff', spacing: 4, weight: 800,
  });
  text('DINERO', L.px + L.pw - 22, L.py + 20, 10.5, 'rgba(255,209,102,0.8)', {
    align: 'right', weight: 700, spacing: 3,
  });
  text(`$ ${money}`, L.px + L.pw - 22, L.py + 44, 25, '#ffd166', {
    align: 'right', weight: 800, glow: 'rgba(255,183,3,0.7)',
  });
  const ly = L.py + 62;
  text('ARMAS · CLIC PARA COMPRAR O EQUIPAR', hx, ly, 10.5, 'rgba(160,220,255,0.65)', {
    align: 'left', weight: 700, spacing: 2,
  });
  text('MEJORAS DE DISPARO', L.rx, ly, 10.5, 'rgba(160,220,255,0.65)', {
    align: 'left', weight: 700, spacing: 2,
  });

  for (const c of L.cards) {
    const r = c.rect, wp = c.w;
    const isEq = weapon === wp.id;
    const isOwned = !!owned[wp.id];
    const canBuy = isOwned || money >= wp.price;
    const hov = inRect(mouse.x, mouse.y, r);
    ctx.save();
    ctx.fillStyle = isEq ? 'rgba(16,54,46,0.94)' : hov ? 'rgba(18,30,56,0.96)' : 'rgba(11,18,36,0.92)';
    roundRectPath(r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.lineWidth = hov || isEq ? 2.2 : 1.5;
    ctx.strokeStyle = hov ? '#ffd166' : isEq ? '#5dff9b' : isOwned ? 'rgba(125,249,255,0.5)' : 'rgba(125,249,255,0.18)';
    if (isEq || hov) {
      ctx.shadowColor = isEq ? 'rgba(93,255,155,0.45)' : 'rgba(255,209,102,0.4)';
      ctx.shadowBlur = 12;
    }
    ctx.stroke();
    ctx.restore();

    const cy = r.y + r.h / 2;
    text(String(c.i + 1), r.x + 16, r.y + 15, 11, 'rgba(190,215,255,0.55)', { weight: 700 });
    drawWeaponIcon(wp, r.x + 56, cy, 74, 42);
    text(wp.name, r.x + 106, cy - 12, 19, isEq ? '#5dff9b' : '#ffffff', {
      align: 'left', weight: 800, spacing: 1,
    });
    text(wp.desc, r.x + 106, cy + 12, 12.5, 'rgba(190,210,240,0.75)', { align: 'left', weight: 600 });

    const sx = r.x + r.w - 16;
    if (isEq) {
      text('EQUIPADA', sx, cy, 14, '#5dff9b', {
        align: 'right', weight: 800, spacing: 2, glow: 'rgba(93,255,155,0.6)',
      });
    } else if (isOwned) {
      text('EQUIPAR', sx, cy, 15, '#7df9ff', {
        align: 'right', weight: 800, spacing: 2, glow: 'rgba(125,249,255,0.5)',
      });
    } else {
      text(`$ ${wp.price}`, sx, cy - 9, 18, canBuy ? '#ffd166' : 'rgba(255,120,120,0.9)', {
        align: 'right', weight: 800, glow: canBuy ? 'rgba(255,183,3,0.55)' : null,
      });
      text(canBuy ? 'COMPRAR' : `FALTAN $ ${wp.price - money}`, sx, cy + 12, 10.5, canBuy ? 'rgba(255,209,102,0.8)' : 'rgba(255,120,120,0.75)', {
        align: 'right', weight: 700, spacing: 1,
      });
    }
  }

  for (const c of L.ups) {
    const r = c.rect, u = c.u;
    const lvl = upgrades[u.id];
    const maxed = lvl >= u.costs.length;
    const cost = maxed ? 0 : u.costs[lvl];
    const can = !maxed && money >= cost;
    const hov = inRect(mouse.x, mouse.y, r);
    ctx.save();
    ctx.fillStyle = maxed ? 'rgba(14,40,34,0.92)' : hov ? 'rgba(24,28,48,0.96)' : 'rgba(11,18,36,0.92)';
    roundRectPath(r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.lineWidth = hov ? 2.2 : 1.5;
    ctx.strokeStyle = hov ? '#ffd166' : maxed ? 'rgba(93,255,155,0.55)' : can ? 'rgba(255,209,102,0.5)' : 'rgba(125,249,255,0.18)';
    if (hov) {
      ctx.shadowColor = 'rgba(255,209,102,0.4)';
      ctx.shadowBlur = 12;
    }
    ctx.stroke();
    ctx.restore();

    text(u.name, r.x + 18, r.y + 30, 20, maxed ? '#5dff9b' : '#ffffff', {
      align: 'left', weight: 800, spacing: 2,
    });
    text(`NIVEL ${lvl}/${u.costs.length}`, r.x + r.w - 18, r.y + 30, 12, 'rgba(160,220,255,0.75)', {
      align: 'right', weight: 700, spacing: 2,
    });
    text(u.desc, r.x + 18, r.y + 58, 13, 'rgba(190,210,240,0.75)', { align: 'left', weight: 600 });

    const pipW = Math.min(74, (r.w - 36 - 16) / 3), pipH = 10;
    for (let k = 0; k < u.costs.length; k++) {
      const on = k < lvl;
      ctx.save();
      ctx.fillStyle = on ? (maxed ? '#5dff9b' : '#ffd166') : 'rgba(255,255,255,0.1)';
      if (on) {
        ctx.shadowColor = maxed ? '#5dff9b' : '#ffd166';
        ctx.shadowBlur = 8;
      }
      roundRectPath(r.x + 18 + k * (pipW + 8), r.y + r.h - 30, pipW, pipH, 5);
      ctx.fill();
      ctx.restore();
    }

    if (maxed) {
      text('MÁXIMO', r.x + r.w - 18, r.y + r.h - 36, 20, '#5dff9b', {
        align: 'right', glow: 'rgba(93,255,155,0.6)', spacing: 2,
      });
    } else {
      text(`$ ${cost}`, r.x + r.w - 18, r.y + r.h - 46, 22, can ? '#ffd166' : 'rgba(255,120,120,0.85)', {
        align: 'right', weight: 800, glow: can ? 'rgba(255,183,3,0.6)' : null,
      });
      text(can ? 'CLIC PARA MEJORAR' : `FALTAN $ ${cost - money}`, r.x + r.w - 18, r.y + r.h - 20, 10.5, can ? 'rgba(255,209,102,0.8)' : 'rgba(255,120,120,0.7)', {
        align: 'right', weight: 700, spacing: 1,
      });
    }
  }

  text('CLIC: COMPRAR / EQUIPAR   ·   1-6: CAMBIAR DE ARMA   ·   E / TAB / ESC: VOLVER', W / 2, Math.min(L.py + L.ph + 18, H - 14), 12.5, 'rgba(190,220,255,0.8)', {
    weight: 700, spacing: 2,
  });
}

function shopClick() {
  const L = shopLayout();
  for (const c of L.cards) {
    if (inRect(mouse.x, mouse.y, c.rect)) {
      buyOrEquip(c.w);
      return;
    }
  }
  for (const c of L.ups) {
    if (inRect(mouse.x, mouse.y, c.rect)) {
      buyUpgrade(c.u);
      return;
    }
  }
}

function buyOrEquip(wp) {
  if (owned[wp.id]) {
    if (weapon !== wp.id) {
      weapon = wp.id;
      sEquip();
    }
    return;
  }
  if (money < wp.price) {
    sDeny();
    return;
  }
  money -= wp.price;
  owned[wp.id] = true;
  weapon = wp.id;
  sBuy();
}

function buyUpgrade(u) {
  const lvl = upgrades[u.id];
  if (lvl >= u.costs.length) return;
  const cost = u.costs[lvl];
  if (money < cost) {
    sDeny();
    return;
  }
  money -= cost;
  upgrades[u.id] = lvl + 1;
  sBuy();
}

function openShop() {
  if (state !== 'playing' && state !== 'paused') return;
  state = 'shop';
  mouse.down = false;
  keys.clear();
  sEquip();
}

function closeShop() {
  if (state !== 'shop') return;
  state = 'playing';
  mouse.down = false;
  keys.clear();
}

function render() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, W, H);

  const ox = (Math.random() * 2 - 1) * shake;
  const oy = (Math.random() * 2 - 1) * shake;

  ctx.save();
  ctx.translate(W / 2 - cam.x + ox, H / 2 - cam.y + oy);

  drawFloor();
  drawRoadFx();
  drawWalls();
  drawExitGate();
  drawTelegraphs();
  drawLaser();

  const list = [];
  for (const pr of props) {
    if (Math.abs(pr.x - cam.x) > W / 2 + 140 || Math.abs(pr.y - cam.y) > H / 2 + 260) continue;
    list.push({ y: pr.y, t: 0, o: pr });
  }
  for (const q of pickups) list.push({ y: q.y, t: 1, o: q });
  for (const e of enemies) {
    if (Math.abs(e.x - cam.x) > W / 2 + 160 || Math.abs(e.y - cam.y) > H / 2 + 220) continue;
    list.push({ y: e.y, t: 2, o: e });
  }
  for (const c of traffic) {
    if (Math.abs(c.x - cam.x) > W / 2 + 180 || Math.abs(c.y - cam.y) > H / 2 + 180) continue;
    list.push({ y: c.y, t: 4, o: c });
  }
  for (const n of NPCS) {
    if (Math.abs(n.x - cam.x) > W / 2 + 120 || Math.abs(n.y - cam.y) > H / 2 + 200) continue;
    list.push({ y: n.y, t: 5, o: n });
  }
  if (player && player.hp > 0) list.push({ y: player.y, t: 3, o: player });
  list.sort((a, b) => a.y - b.y);

  for (const it of list) {
    if (it.t === 0) drawProp(it.o);
    else if (it.t === 1) drawPickup(it.o);
    else if (it.t === 2) drawEnemy(it.o);
    else if (it.t === 3) drawPlayer();
    else if (it.t === 4) drawTraffic(it.o);
    else drawNpc(it.o);
  }

  drawGrenades();

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  drawParticles();
  drawEnemyShots();
  drawExplosions();
  drawWaves();
  drawBullets();
  drawFx();
  ctx.restore();

  ctx.restore();

  if (flashT > 0) {
    ctx.fillStyle = `rgba(255,240,215,${Math.min(0.6, flashT * 1.5)})`;
    ctx.fillRect(0, 0, W, H);
  }
  if (vignette) {
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, W, H);
  }

  drawLowHp();
  drawHud();
  drawBanner();
  drawToastFx();
  drawDialogue();
  if (transition) {
    const tr = transition;
    let ea = tr.t < tr.mid ? tr.t / tr.mid : 1 - (tr.t - tr.mid) / (tr.dur - tr.mid);
    ea = Math.max(0, Math.min(1, ea));
    ea = ea * ea * (3 - 2 * ea);
    ctx.fillStyle = `rgba(4,5,12,${ea})`;
    ctx.fillRect(0, 0, W, H);
    if (ea > 0.5) {
      const target = SCENES[tr.next];
      const na = Math.min(1, (ea - 0.5) / 0.4);
      text(target.name, W / 2, H / 2 - 16, Math.min(46, W * 0.04), target.neon, {
        glow: `rgba(${target.rgb},0.9)`, spacing: 6, alpha: na,
      });
      text('ENTRANDO...', W / 2, H / 2 + 30, 13, 'rgba(230,240,255,0.8)', {
        weight: 700, spacing: 5, alpha: na,
      });
    }
  }
  renderOverlay();
  if (!transition) drawCursor();
}

function togglePause() {
  if (state === 'playing') {
    state = 'paused';
    mouse.down = false;
    keys.clear();
  } else if (state === 'paused') {
    state = 'playing';
  }
}

let last = 0;

function frame(now) {
  const rawDt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
  last = now;
  uiTime += rawDt;
  musicPoll();
  if (state === 'playing') {
    update(rawDt);
  } else if (state === 'gameover') {
    updateParticles(rawDt);
    for (let i = explosions.length - 1; i >= 0; i--) {
      explosions[i].t -= rawDt;
      if (explosions[i].t <= 0) explosions.splice(i, 1);
    }
    shake = Math.max(0, shake - 55 * rawDt);
  }
  render();
  requestAnimationFrame(frame);
}

window.addEventListener('resize', resize);

window.addEventListener('keydown', (e) => {
  const c = e.code;
  if (c === 'ArrowUp' || c === 'ArrowDown' || c === 'ArrowLeft' || c === 'ArrowRight' || c === 'Space' || c === 'Tab') {
    e.preventDefault();
  }
  ensureAudio();
  if (e.repeat) return;
  if (transition) return;

  if (dialogue) {
    if (c === 'Enter' || c === 'NumpadEnter' || c === 'Space' || c === 'KeyE' || c === 'KeyT' || c === 'Escape') {
      advanceDialogue();
    }
    return;
  }
  if (state === 'shop') {
    if (c === 'KeyE' || c === 'KeyB' || c === 'Tab' || c === 'Escape' || c === 'KeyP' || c === 'Enter' || c === 'NumpadEnter') {
      closeShop();
    }
    return;
  }
  if (c === 'Enter' || c === 'NumpadEnter') {
    if (state === 'menu' || state === 'gameover') startGame();
    else if (state === 'paused') state = 'playing';
    return;
  }
  if (state === 'playing' && (c === 'KeyQ' || c === 'KeyF' || c === 'KeyG')) {
    usePower(c === 'KeyQ' ? 'meteor' : c === 'KeyF' ? 'shield' : 'turbo');
    return;
  }
  if (state === 'playing' && c === 'KeyC') {
    throwGrenade();
    return;
  }
  if (state === 'playing' && c === 'KeyT') {
    tryTalk();
    return;
  }
  if (c === 'KeyE' || c === 'KeyB' || c === 'Tab') {
    openShop();
    return;
  }
  if (c === 'KeyP' || c === 'Escape') {
    togglePause();
    return;
  }
  if (c === 'KeyR' && state === 'gameover') {
    startGame();
    return;
  }
  if (c === 'ShiftLeft' || c === 'ShiftRight' || c === 'Space') {
    tryDash();
    return;
  }
  if (state === 'playing' && c.startsWith('Digit')) {
    const wp = WEAPONS[Number(c.slice(5)) - 1];
    if (wp && owned[wp.id] && weapon !== wp.id) {
      weapon = wp.id;
      sEquip();
    }
    return;
  }
  keys.add(c);
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
});

window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

window.addEventListener('mousedown', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  ensureAudio();
  if (transition) return;
  if (e.button === 2) {
    if (state === 'playing' && !dialogue) throwGrenade();
    return;
  }
  if (e.button !== 0) return;
  if (dialogue) {
    advanceDialogue();
    return;
  }
  if (state === 'shop') {
    shopClick();
    return;
  }
  if (state === 'menu' || state === 'gameover') {
    startGame();
    return;
  }
  if (state === 'paused') {
    state = 'playing';
    return;
  }
  mouse.down = true;
});

window.addEventListener('mouseup', (e) => {
  if (e.button === 0) mouse.down = false;
});

window.addEventListener('contextmenu', (e) => e.preventDefault());

window.addEventListener('blur', () => {
  keys.clear();
  mouse.down = false;
  if (state === 'playing') state = 'paused';
});

function boot() {
  resize();
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, W, H);
  text('CARGANDO...', W / 2, H / 2, 24, '#7df9ff', {
    glow: 'rgba(125,249,255,0.6)', spacing: 4,
  });

  let left = ASSET_LIST.length;
  const done = () => {
    if (--left > 0) return;
    buildScene();
    mouse.x = W / 2;
    mouse.y = H / 2;
    resetGame();
    last = performance.now();
    requestAnimationFrame(frame);
  };
  for (const [key, src] of ASSET_LIST) {
    const img = new Image();
    img.onload = done;
    img.onerror = done;
    img.src = src;
    assets[key] = img;
  }
}

boot();
