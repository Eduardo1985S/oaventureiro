// Persistent Save State & 7-World Roadmap for "Bruno no CodeVerso"

const STORAGE_KEY = 'bruno_codeverso_save_v4';

export const STORY_SYNOPSIS =
  'Bruno é um desenvolvedor de jogos. Em um dia comum, uma falha misteriosa engole seu computador — e ele é sugado para dentro do CodeVerso! Transformado no protagonista de suas próprias criações, Bruno precisa atravessar 7 mundos, derrotar chefes corrompidos e reunir os 7 Fragmentos do Portal para voltar para casa.';

export const ACHIEVEMENTS = [
  {
    id: 'first_clear',
    title: 'Primeiro Fragmento',
    desc: 'Derrote o Mascote Beta e conclua o Mundo 1: Bosque do Protótipo.',
    icon: 'flag',
  },
  {
    id: 'coin_hunter',
    title: 'Caçador de Moedas',
    desc: 'Acumule 50 moedas douradas ao longo do CodeVerso.',
    icon: 'coin',
  },
  {
    id: 'punch_master',
    title: 'Mestre do Soco',
    desc: 'Quebre caixas ou derrote 5 inimigos com o Soco Rayman.',
    icon: 'fist',
  },
  {
    id: 'star_power',
    title: 'Estrela Invencível',
    desc: 'Colete uma Estrela de Poder e fique invencível.',
    icon: 'star',
  },
  {
    id: 'three_stars',
    title: 'Perfeição Dourada',
    desc: 'Conquiste 3 estrelas em qualquer mundo.',
    icon: 'crown',
  },
  {
    id: 'castle_hero',
    title: 'Salvador do CodeVerso',
    desc: 'Derrote a chefe final Corrompida no Mundo 7 e reúna os 7 Fragmentos!',
    icon: 'trophy',
  },
];

// All 7 Worlds from "ROTEIRO — BRUNO NO CODEVERSO", aligned to world_map_codeverso.jpg!
export const WORLD_NODES = [
  {
    id: 0,
    code: 'M1',
    name: 'Bosque do Protótipo',
    subtitle: 'Grama, blocos de teste e céu aberto',
    bossName: 'Mascote Beta',
    fragmentColor: '#5be84b',
    theme: 'w1_prototype',
    x: 192,
    y: 342,
    parTime: 75,
    isBoss: true,
  },
  {
    id: 1,
    code: 'M2',
    name: 'Vale dos Sprites',
    subtitle: 'Arte viva, florestas coloridas e plataformas móveis',
    bossName: 'Pintor Pixel',
    fragmentColor: '#ff6bc8',
    theme: 'w2_sprites',
    x: 492,
    y: 325,
    parTime: 80,
    isBoss: true,
  },
  {
    id: 2,
    code: 'M3',
    name: 'Fábrica do Código',
    subtitle: 'Engrenagens, canos, painéis DEBUG e timing',
    bossName: 'Compilador 3000',
    fragmentColor: '#ff9f2e',
    theme: 'w3_factory',
    x: 792,
    y: 315,
    parTime: 85,
    isBoss: true,
  },
  {
    id: 3,
    code: 'M4',
    name: 'Deserto dos Bugs',
    subtitle: 'Glitches, areia digital e ruínas quebradas',
    bossName: 'Rei Bugado',
    fragmentColor: '#ffe03d',
    theme: 'w4_desert',
    x: 1082,
    y: 350,
    parTime: 85,
    isBoss: true,
  },
  {
    id: 4,
    code: 'M5',
    name: 'Baía dos Dados',
    subtitle: 'Água, correntes, cavernas e memória líquida',
    bossName: 'Kraken Buffer',
    fragmentColor: '#2ee2ff',
    theme: 'w5_bay',
    x: 352,
    y: 525,
    parTime: 90,
    isBoss: true,
  },
  {
    id: 5,
    code: 'M6',
    name: 'Nuvens da Rede',
    subtitle: 'Céu, cabos, torres e pulos longos com planador',
    bossName: 'Falcão Firewall',
    fragmentColor: '#66a3ff',
    theme: 'w6_clouds',
    x: 650,
    y: 500,
    parTime: 90,
    isBoss: true,
  },
  {
    id: 6,
    code: 'M7',
    name: 'Núcleo do Sistema',
    subtitle: 'Castelo digital e o portal final do CodeVerso',
    bossName: 'Corrompida',
    fragmentColor: '#c85bff',
    theme: 'w7_core',
    x: 955,
    y: 525,
    parTime: 100,
    isBoss: true,
    isFinalBoss: true,
  },
];

export function createDefaultState() {
  return {
    unlockedLevel: 0,
    currentNode: 0,
    lives: 3,
    totalCoins: 0,
    punchKills: 0,
    seenStarPopup: false,
    testUnlockAll: false,
    levelStats: WORLD_NODES.map(() => ({
      cleared: false,
      fragmentCollected: false,
      stars: 0,
      bestCoins: 0,
      bestTime: null,
      starCoinsFound: [false, false, false],
    })),
    achievements: {},
    options: {
      musicVolume: 0.55,
      sfxVolume: 0.75,
      reduceShake: false,
      showTouchControls: false,
    },
  };
}

export function loadGameState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    const def = createDefaultState();
    return {
      ...def,
      ...parsed,
      options: { ...def.options, ...(parsed.options || {}) },
      achievements: { ...(parsed.achievements || {}) },
      levelStats: def.levelStats.map((d, i) => ({
        ...d,
        ...((parsed.levelStats && parsed.levelStats[i]) || {}),
      })),
    };
  } catch {
    return createDefaultState();
  }
}

export function saveGameState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function isNodeUnlocked(state, index) {
  if (state.testUnlockAll) return true;
  return index <= state.unlockedLevel;
}

export function unlockAchievement(state, id) {
  if (!state.achievements[id]) {
    state.achievements[id] = { unlockedAt: Date.now() };
    saveGameState(state);
    return ACHIEVEMENTS.find((a) => a.id === id) || null;
  }
  return null;
}

export function getTotalStars(state) {
  return state.levelStats.reduce((sum, s) => sum + (s.stars || 0), 0);
}

export function getCollectedFragments(state) {
  return state.levelStats.filter((s) => s.fragmentCollected || s.cleared).length;
}
