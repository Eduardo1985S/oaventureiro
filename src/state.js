const STORAGE_KEY = 'bruno_aventureiro_save_v1';

export const ACHIEVEMENTS = [
  {
    id: 'first_clear',
    title: 'Primeiro Passo',
    desc: 'Conclua sua primeira fase na Planície das Relíquias.',
    icon: 'flag',
  },
  {
    id: 'coin_hunter',
    title: 'Caçador de Moedas',
    desc: 'Acumule 50 moedas douradas ao longo da aventura.',
    icon: 'coin',
  },
  {
    id: 'punch_master',
    title: 'Mestre do Soco',
    desc: 'Derrote 5 inimigos ou quebre caixas usando o Soco Rayman.',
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
    desc: 'Conquiste 3 estrelas em qualquer fase.',
    icon: 'crown',
  },
  {
    id: 'castle_hero',
    title: 'Herói do Castelo',
    desc: 'Derrote o Rei Cogumelo no Castelo da Relíquia.',
    icon: 'trophy',
  },
];

export const WORLD_NODES = [
  {
    id: 0,
    code: '1-1',
    name: 'Planície das Ruínas',
    subtitle: 'Campos Verdes e Ponte da Cachoeira',
    theme: 'meadow',
    x: 195,
    y: 475,
    parTime: 65,
    isBoss: false,
  },
  {
    id: 1,
    code: '1-2',
    name: 'Cachoeira Dourada',
    subtitle: 'Plataformas Flutuantes e Cogumelos Molas',
    theme: 'waterfall',
    x: 475,
    y: 350,
    parTime: 75,
    isBoss: false,
  },
  {
    id: 2,
    code: '1-3',
    name: 'Ponte dos Ventos',
    subtitle: 'Planador Rayman e Abismos Celestes',
    theme: 'skybridge',
    x: 765,
    y: 425,
    parTime: 85,
    isBoss: false,
  },
  {
    id: 3,
    code: '1-★',
    name: 'Castelo da Relíquia',
    subtitle: 'Desafio Final: Rei Cogumelo',
    theme: 'castle',
    x: 1055,
    y: 255,
    parTime: 95,
    isBoss: true,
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
    // ignore storage quota / private mode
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
