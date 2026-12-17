// Persistent Save State & 7-World × 6-Stage Structure ("Bruno no CodeVerso" — v0.5.0)
// Inspired by New Super Mario Bros. Wii:
//   - 7 themed Worlds on the Overworld Archipelago
//   - 6 long 6-act stages inside EVERY World (X-1, X-2, X-T Tower, X-4, X-5, X-C Boss Castle) = 42 stages!
//   - 3 Cristais de Dados per stage (126 total) + 7 Fragmentos do Portal

const STORAGE_KEY = 'bruno_codeverso_save_v5';

export const STORY_SYNOPSIS =
  'Bruno é um desenvolvedor de jogos. Em um dia comum, uma falha misteriosa engole seu computador — e ele é sugado para dentro do CodeVerso! Transformado no protagonista de suas próprias criações, Bruno precisa atravessar 7 mundos (42 fases), derrotar chefes corrompidos e reunir os 7 Fragmentos do Portal para voltar para casa.';

export const ACHIEVEMENTS = [
  {
    id: 'first_clear',
    title: 'Primeiro Passo',
    desc: 'Conclua sua primeira fase no Bosque do Protótipo.',
    icon: 'flag',
  },
  {
    id: 'coin_hunter',
    title: 'Caçador de Moedas',
    desc: 'Acumule 100 moedas douradas ao longo do CodeVerso.',
    icon: 'coin',
  },
  {
    id: 'punch_master',
    title: 'Mestre do Soco',
    desc: 'Quebre caixas ou derrote 10 inimigos com o Soco ou Ground Pound.',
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
    title: 'Caçador de Cristais',
    desc: 'Colete todos os 3 Cristais de Dados em uma fase.',
    icon: 'crown',
  },
  {
    id: 'castle_hero',
    title: 'Salvador do CodeVerso',
    desc: 'Derrote a chefe final Corrompida no Castelo 7-C!',
    icon: 'trophy',
  },
];

// 6 Stage Slots per World (New Super Mario Bros. Wii pacing!)
const STAGE_TEMPLATES = [
  { suffix: '1', kind: 'normal', gimmick: 'intro',     mapX: 165, mapY: 430 },
  { suffix: '2', kind: 'normal', gimmick: 'vertical',  mapX: 355, mapY: 325 },
  { suffix: 'T', kind: 'tower',  gimmick: 'tower',     mapX: 550, mapY: 435 }, // Mid-world Fortress / Mini-boss!
  { suffix: '4', kind: 'normal', gimmick: 'bridges',   mapX: 745, mapY: 315 },
  { suffix: '5', kind: 'normal', gimmick: 'gauntlet',  mapX: 935, mapY: 425 },
  { suffix: 'C', kind: 'castle', gimmick: 'boss',      mapX: 1110, mapY: 285 }, // World Boss Castle!
];

const WORLD_STAGE_NAMES = [
  // Mundo 1 — Bosque do Protótipo
  ['Colina do Protótipo', 'Caverna das Variáveis', 'Torre do Loop', 'Ponte da Cachoeira', 'Ruínas do Código', 'Castelo do Mascote Beta'],
  // Mundo 2 — Vale dos Sprites
  ['Prado dos Pixels', 'Árvores de Camadas', 'Torre da Paleta', 'Ilhas Animadas', 'Trilha dos Quadros', 'Ateliê do Pintor Pixel'],
  // Mundo 3 — Fábrica do Código
  ['Esteira Inicial', 'Poço das Engrenagens', 'Torre do Debug', 'Pontes de Compilação', 'Setor de Alta Tensão', 'Fornalha do Compilador 3000'],
  // Mundo 4 — Deserto dos Bugs
  ['Dunas do Glitch', 'Pirâmide Instável', 'Torre da Exceção', 'Oásis Quebrado', 'Tempestade de Bits', 'Templo do Rei Bugado'],
  // Mundo 5 — Baía dos Dados
  ['Praia do Stream', 'Recife de Memória', 'Torre da Correnteza', 'Pontes da Lagoa', 'Abismo de Pacotes', 'Covil do Kraken Buffer'],
  // Mundo 6 — Nuvens da Rede
  ['Brisa do Servidor', 'Escalada de Antenas', 'Torre do Roteador', 'Pontes do Wi-Fi', 'Céu de Alta Latência', 'Ninho do Falcão Firewall'],
  // Mundo 7 — Núcleo do Sistema
  ['Portão do Kernel', 'Salão de Memória', 'Torre da Corrupção', 'Passarela Quântica', 'Coração Binário', 'Trono da Corrompida'],
];

export const WORLD_NODES = [
  {
    id: 0,
    code: 'M1',
    name: 'Bosque do Protótipo',
    subtitle: 'Grama, blocos de teste e céu aberto',
    bossName: 'Mascote Beta',
    miniBossName: 'Guardião Loop',
    fragmentColor: '#5be84b',
    theme: 'w1_prototype',
    x: 192,
    y: 342,
  },
  {
    id: 1,
    code: 'M2',
    name: 'Vale dos Sprites',
    subtitle: 'Arte viva, florestas coloridas e plataformas móveis',
    bossName: 'Pintor Pixel',
    miniBossName: 'Paleta Sombria',
    fragmentColor: '#ff6bc8',
    theme: 'w2_sprites',
    x: 492,
    y: 325,
  },
  {
    id: 2,
    code: 'M3',
    name: 'Fábrica do Código',
    subtitle: 'Engrenagens, canos, painéis DEBUG e timing',
    bossName: 'Compilador 3000',
    miniBossName: 'Drone Debugger',
    fragmentColor: '#ff9f2e',
    theme: 'w3_factory',
    x: 792,
    y: 315,
  },
  {
    id: 3,
    code: 'M4',
    name: 'Deserto dos Bugs',
    subtitle: 'Glitches, areia digital e ruínas quebradas',
    bossName: 'Rei Bugado',
    miniBossName: 'Escaravelho Null',
    fragmentColor: '#ffe03d',
    theme: 'w4_desert',
    x: 1082,
    y: 350,
  },
  {
    id: 4,
    code: 'M5',
    name: 'Baía dos Dados',
    subtitle: 'Água, correntes, cavernas e memória líquida',
    bossName: 'Kraken Buffer',
    miniBossName: 'Polvo Cache',
    fragmentColor: '#2ee2ff',
    theme: 'w5_bay',
    x: 352,
    y: 525,
  },
  {
    id: 5,
    code: 'M6',
    name: 'Nuvens da Rede',
    subtitle: 'Céu, cabos, torres e pulos longos com planador',
    bossName: 'Falcão Firewall',
    miniBossName: 'Sentinela Proxy',
    fragmentColor: '#66a3ff',
    theme: 'w6_clouds',
    x: 650,
    y: 500,
  },
  {
    id: 6,
    code: 'M7',
    name: 'Núcleo do Sistema',
    subtitle: 'Castelo digital e o portal final do CodeVerso',
    bossName: 'Corrompida',
    miniBossName: 'Guarda Root',
    fragmentColor: '#c85bff',
    theme: 'w7_core',
    x: 955,
    y: 525,
    isFinalWorld: true,
  },
].map((w, wi) => ({
  ...w,
  stages: STAGE_TEMPLATES.map((tpl, si) => ({
    worldIndex: wi,
    stageIndex: si,
    code: `${wi + 1}-${tpl.suffix}`,
    name: WORLD_STAGE_NAMES[wi][si],
    kind: tpl.kind,
    gimmick: tpl.gimmick,
    mapX: tpl.mapX,
    mapY: tpl.mapY,
    parTime: 105 + si * 10 + wi * 5,
    theme: w.theme,
    fragmentColor: w.fragmentColor,
    bossName: tpl.kind === 'castle' ? w.bossName : tpl.kind === 'tower' ? w.miniBossName : null,
    isFinalBoss: Boolean(w.isFinalWorld && tpl.kind === 'castle'),
  })),
}));

export const STAGES_PER_WORLD = 6;
export const TOTAL_STAGES = WORLD_NODES.length * STAGES_PER_WORLD;

export function stageKey(worldIdx, stageIdx) {
  return `${worldIdx}-${stageIdx}`;
}

export function createDefaultState() {
  const stageStats = {};
  for (let w = 0; w < WORLD_NODES.length; w++) {
    for (let s = 0; s < STAGES_PER_WORLD; s++) {
      stageStats[stageKey(w, s)] = {
        cleared: false,
        stars: 0,
        crystals: [false, false, false],
        bestCoins: 0,
        bestTime: null,
      };
    }
  }
  return {
    unlockedWorld: 0,
    unlockedStageByWorld: WORLD_NODES.map(() => 0),
    currentWorld: 0,
    currentStageByWorld: WORLD_NODES.map(() => 0),
    fragments: WORLD_NODES.map(() => false),
    lives: 5,
    totalCoins: 0,
    punchKills: 0,
    seenStarPopup: false,
    testUnlockAll: false,
    stageStats,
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
    const mergedStages = { ...def.stageStats };
    if (parsed.stageStats) {
      for (const k of Object.keys(mergedStages)) {
        if (parsed.stageStats[k]) mergedStages[k] = { ...mergedStages[k], ...parsed.stageStats[k] };
      }
    }
    return {
      ...def,
      ...parsed,
      options: { ...def.options, ...(parsed.options || {}) },
      achievements: { ...(parsed.achievements || {}) },
      stageStats: mergedStages,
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

export function isWorldUnlocked(state, worldIdx) {
  if (state.testUnlockAll) return true;
  return worldIdx <= state.unlockedWorld;
}

export function isStageUnlocked(state, worldIdx, stageIdx) {
  if (state.testUnlockAll) return true;
  if (!isWorldUnlocked(state, worldIdx)) return false;
  return stageIdx <= (state.unlockedStageByWorld[worldIdx] || 0);
}

export function getStageStats(state, worldIdx, stageIdx) {
  return (
    state.stageStats[stageKey(worldIdx, stageIdx)] || {
      cleared: false,
      stars: 0,
      crystals: [false, false, false],
      bestCoins: 0,
      bestTime: null,
    }
  );
}

export function getWorldProgress(state, worldIdx) {
  let cleared = 0;
  let crystals = 0;
  for (let s = 0; s < STAGES_PER_WORLD; s++) {
    const st = getStageStats(state, worldIdx, s);
    if (st.cleared) cleared++;
    crystals += (st.crystals || []).filter(Boolean).length;
  }
  return { cleared, total: STAGES_PER_WORLD, crystals, maxCrystals: STAGES_PER_WORLD * 3 };
}

export function getTotalCrystals(state) {
  let sum = 0;
  for (let w = 0; w < WORLD_NODES.length; w++) {
    sum += getWorldProgress(state, w).crystals;
  }
  return sum;
}

export function getCollectedFragments(state) {
  return (state.fragments || []).filter(Boolean).length;
}

export function unlockAchievement(state, id) {
  if (!state.achievements[id]) {
    state.achievements[id] = { unlockedAt: Date.now() };
    saveGameState(state);
    return ACHIEVEMENTS.find((a) => a.id === id) || null;
  }
  return null;
}
