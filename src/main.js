import {
  loadGameState,
  saveGameState,
  createDefaultState,
  unlockAchievement,
  WORLD_NODES,
  STAGES_PER_WORLD,
  stageKey,
} from './state.js';
import { sound } from './audio.js';
import { preloadAllAssets } from './assets.js';
import { WorldMapController } from './worldMap.js';
import { GameplayScene } from './gameplay.js';
import {
  renderMainMenu,
  renderOptionsModal,
  renderAchievementsModal,
  renderCreditsModal,
  renderGameplayHUD,
  renderPowerUpModal,
  renderPauseModal,
  renderGameOverModal,
  renderVictoryModal,
  roundedRect,
} from './uiRenderer.js';

const LOGICAL_W = 1280;
const LOGICAL_H = 720;
const FIXED_DT = 1 / 60;

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const touchEl = document.getElementById('touch-controls');
const srStatus = document.getElementById('sr-status');

let state = loadGameState();
sound.setVolumes(state.options.musicVolume, state.options.sfxVolume);

// Screen stack (game-ui-ux pattern): base screen + optional modal overlay
const screenStack = ['menu'];
let worldMap = new WorldMapController(state, sound);
let gameScene = null;
let victoryResult = null;
let activeButtons = [];

const uiState = {
  focusIndex: 0,
  hoveredId: null,
};

// Transition curtain & achievement toast
let fadeAlpha = 0;
let toast = null; // { title, desc, timer }

function topScreen() {
  return screenStack[screenStack.length - 1];
}

function setBaseScreen(name) {
  screenStack.length = 0;
  screenStack.push(name);
  uiState.focusIndex = 0;
  uiState.hoveredId = null;
  fadeAlpha = 0.35; // snappy, subtle transition so Bruno is never hidden!
  syncTouchControlsVisibility();
  announceScreen(name);
}

function pushModal(name) {
  if (topScreen() === name) return;
  screenStack.push(name);
  uiState.focusIndex = 0;
  uiState.hoveredId = null;
  syncTouchControlsVisibility();
  announceScreen(name);
}

function popModal() {
  if (screenStack.length > 1) {
    screenStack.pop();
    uiState.focusIndex = 0;
    uiState.hoveredId = null;
    syncTouchControlsVisibility();
    announceScreen(topScreen());
  }
}

function announceScreen(name) {
  if (!srStatus) return;
  const labels = {
    menu: 'Menu Principal — Bruno, o Aventureiro',
    map: 'Mapa de Mundos — Mundo 1 Planície das Relíquias',
    gameplay: `Jogando fase ${gameScene ? gameScene.levelMeta.code : ''}`,
    options: 'Opções',
    achievements: 'Conquistas',
    credits: 'Controles e Créditos',
    pause: 'Jogo Pausado',
    powerup: 'Novo Poder: Estrela de Poder',
    gameover: 'Fim de tentativa',
    victory: 'Fase Concluída!',
  };
  srStatus.textContent = labels[name] || name;
}

function syncTouchControlsVisibility() {
  if (!touchEl) return;
  const show = state.options.showTouchControls && topScreen() === 'gameplay';
  touchEl.classList.toggle('hidden', !show);
}

function showAchievementToast(ach) {
  if (!ach) return;
  toast = { title: ach.title, desc: ach.desc, timer: 3.4 };
  sound.playUnlock();
}

function startStage(worldIndex, stageIndex) {
  state.currentWorld = worldIndex;
  state.currentStageByWorld[worldIndex] = stageIndex;
  if (state.lives <= 0) state.lives = 5;
  saveGameState(state);

  gameScene = new GameplayScene(worldIndex, stageIndex, state, sound, {
    onCoinsChanged: (delta) => {
      state.totalCoins += delta;
      if (state.totalCoins >= 100) {
        showAchievementToast(unlockAchievement(state, 'coin_hunter'));
      }
      saveGameState(state);
    },
    onPunchVictory: () => {
      state.punchKills = (state.punchKills || 0) + 1;
      if (state.punchKills >= 10) {
        showAchievementToast(unlockAchievement(state, 'punch_master'));
      }
      saveGameState(state);
    },
    onStarPowerCollected: () => {
      showAchievementToast(unlockAchievement(state, 'star_power'));
      if (!state.seenStarPopup) {
        state.seenStarPopup = true;
        saveGameState(state);
        pushModal('powerup');
      }
    },
    onBossDefeated: (wIdx, sIdx) => {
      if (wIdx === WORLD_NODES.length - 1 && sIdx === STAGES_PER_WORLD - 1) {
        showAchievementToast(unlockAchievement(state, 'castle_hero'));
      }
    },
    onGameOver: () => {
      sound.stopMusic();
      pushModal('gameover');
    },
    onVictory: (res) => {
      victoryResult = res;
      const key = stageKey(res.worldIndex, res.stageIndex);
      const st = state.stageStats[key] || { cleared: false, stars: 0, crystals: [false, false, false], bestCoins: 0, bestTime: null };
      st.cleared = true;
      st.stars = Math.max(st.stars || 0, res.stars);
      st.bestCoins = Math.max(st.bestCoins || 0, res.coins);
      st.bestTime = st.bestTime == null ? res.time : Math.min(st.bestTime, res.time);
      st.crystals = [0, 1, 2].map((i) => Boolean((st.crystals && st.crystals[i]) || (res.crystalsArray && res.crystalsArray[i])));
      state.stageStats[key] = st;

      // Unlock next stage inside this world, OR unlock the next world upon clearing the Boss Castle (X-C)!
      if (res.stageIndex + 1 < STAGES_PER_WORLD) {
        if (res.stageIndex + 1 > (state.unlockedStageByWorld[res.worldIndex] || 0)) {
          state.unlockedStageByWorld[res.worldIndex] = res.stageIndex + 1;
        }
        state.currentStageByWorld[res.worldIndex] = res.stageIndex + 1;
      } else {
        // Boss Castle cleared -> award Portal Fragment & unlock next World!
        state.fragments[res.worldIndex] = true;
        if (res.worldIndex + 1 < WORLD_NODES.length && res.worldIndex + 1 > state.unlockedWorld) {
          state.unlockedWorld = res.worldIndex + 1;
          state.currentWorld = state.unlockedWorld;
        }
      }

      showAchievementToast(unlockAchievement(state, 'first_clear'));
      if (res.starCoins >= 3) {
        showAchievementToast(unlockAchievement(state, 'three_stars'));
      }
      saveGameState(state);
      pushModal('victory');
    },
  });

  setBaseScreen('gameplay');
}

function goToOverworld(celebrate = false, walkFromWorld = null) {
  gameScene = null;
  worldMap.openOverworld(walkFromWorld);
  setBaseScreen('map');
  sound.startMusic('map');
  if (celebrate) worldMap.celebrateUnlock();
}

function goToWorldSubMap(worldIdx, celebrate = false, walkFromStage = null) {
  gameScene = null;
  worldMap.openWorldSubMap(worldIdx, walkFromStage);
  setBaseScreen('map');
  sound.startMusic('map');
  if (celebrate) worldMap.celebrateUnlock();
}

function goToMainMenu() {
  gameScene = null;
  setBaseScreen('menu');
  sound.startMusic('menu');
}

// =========================================================================
// INPUT HANDLING (Keyboard + Mouse + Touch + Gamepad)
// =========================================================================
const keys = new Set();
const touchState = { left: false, right: false, jump: false, attack: false };

function getGameplayInput() {
  let gpLeft = false;
  let gpRight = false;
  let gpJump = false;
  let gpAttack = false;
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const pad = pads && pads[0];
  if (pad) {
    gpLeft = pad.axes[0] < -0.35 || Boolean(pad.buttons[14]?.pressed);
    gpRight = pad.axes[0] > 0.35 || Boolean(pad.buttons[15]?.pressed);
    gpJump = Boolean(pad.buttons[0]?.pressed || pad.buttons[1]?.pressed);
    gpAttack = Boolean(pad.buttons[2]?.pressed || pad.buttons[3]?.pressed);
  }

  return {
    left: keys.has('ArrowLeft') || keys.has('KeyA') || touchState.left || gpLeft,
    right: keys.has('ArrowRight') || keys.has('KeyD') || touchState.right || gpRight,
    down: keys.has('ArrowDown') || keys.has('KeyS'),
    jump: keys.has('Space') || keys.has('ArrowUp') || keys.has('KeyW') || touchState.jump || gpJump,
    attack:
      keys.has('KeyZ') ||
      keys.has('KeyX') ||
      keys.has('KeyJ') ||
      keys.has('ShiftLeft') ||
      keys.has('ShiftRight') ||
      touchState.attack ||
      gpAttack,
  };
}

function activateButton(id) {
  sound.ensureContext();
  const screen = topScreen();

  if (screen === 'menu') {
    sound.playClick();
    if (id === 'start') goToOverworld(false);
    else if (id === 'options') pushModal('options');
    else if (id === 'achievements') pushModal('achievements');
    else if (id === 'credits') pushModal('credits');
    return;
  }

  if (screen === 'options') {
    if (id === 'music') {
      state.options.musicVolume = Number(((state.options.musicVolume + 0.25) % 1.25).toFixed(2));
      if (state.options.musicVolume > 1) state.options.musicVolume = 0;
      sound.setVolumes(state.options.musicVolume, state.options.sfxVolume);
      sound.playClick();
    } else if (id === 'sfx') {
      state.options.sfxVolume = Number(((state.options.sfxVolume + 0.25) % 1.25).toFixed(2));
      if (state.options.sfxVolume > 1) state.options.sfxVolume = 0;
      sound.setVolumes(state.options.musicVolume, state.options.sfxVolume);
      sound.playClick();
    } else if (id === 'shake') {
      state.options.reduceShake = !state.options.reduceShake;
      sound.playClick();
    } else if (id === 'touch') {
      state.options.showTouchControls = !state.options.showTouchControls;
      syncTouchControlsVisibility();
      sound.playClick();
    } else if (id === 'unlock_all') {
      state.testUnlockAll = !state.testUnlockAll;
      sound.playUnlock();
    } else if (id === 'reset_save') {
      state = createDefaultState();
      worldMap = new WorldMapController(state, sound);
      sound.setVolumes(state.options.musicVolume, state.options.sfxVolume);
      sound.playBack();
    } else if (id === 'close') {
      sound.playBack();
      popModal();
    }
    saveGameState(state);
    return;
  }

  if (screen === 'achievements' || screen === 'credits') {
    if (id === 'close') {
      sound.playBack();
      popModal();
    }
    return;
  }

  if (screen === 'powerup') {
    if (id === 'ok') {
      sound.playClick();
      popModal();
    }
    return;
  }

  if (screen === 'pause') {
    sound.playClick();
    if (id === 'resume') popModal();
    else if (id === 'restart') {
      popModal();
      gameScene?.reset(false);
    } else if (id === 'map') goToWorldSubMap(gameScene ? gameScene.worldIndex : state.currentWorld, false);
    else if (id === 'menu') goToMainMenu();
    return;
  }

  if (screen === 'gameover') {
    sound.playClick();
    if (id === 'restart') {
      state.lives = 5;
      saveGameState(state);
      popModal();
      gameScene?.reset(false);
    } else if (id === 'map') {
      state.lives = 5;
      saveGameState(state);
      goToWorldSubMap(gameScene ? gameScene.worldIndex : state.currentWorld, false);
    }
    return;
  }

  if (screen === 'victory') {
    sound.playClick();
    if (id === 'next' && victoryResult) {
      if (victoryResult.stageIndex + 1 < STAGES_PER_WORLD) {
        startStage(victoryResult.worldIndex, victoryResult.stageIndex + 1);
      } else if (victoryResult.worldIndex + 1 < WORLD_NODES.length) {
        startStage(victoryResult.worldIndex + 1, 0);
      }
    } else if (id === 'map' && victoryResult) {
      if (victoryResult.isWorldBoss) {
        // World Boss defeated -> walk visibly to next World on Overworld!
        goToOverworld(true, victoryResult.worldIndex);
      } else {
        // Stage cleared -> walk visibly to next Stage on World Sub-Map!
        goToWorldSubMap(victoryResult.worldIndex, true, victoryResult.stageIndex);
      }
    } else if (id === 'menu') {
      goToMainMenu();
    }
    return;
  }

  if (screen === 'gameplay' && id === 'pause') {
    sound.playClick();
    pushModal('pause');
  }
}

window.addEventListener('keydown', (e) => {
  sound.ensureContext();
  const screen = topScreen();

  // Prevent browser scroll on arrows / space
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
    e.preventDefault();
  }

  // Avoid key-repeat spam for menu buttons!
  if (e.repeat) return;
  keys.add(e.code);

  if (screen === 'gameplay') {
    if (e.code === 'Escape' || e.code === 'KeyP') {
      sound.playClick();
      pushModal('pause');
    }
    return;
  }

  if (screen === 'map') {
    if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      worldMap.moveSelection(1);
    } else if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'ArrowDown' || e.code === 'KeyS') {
      worldMap.moveSelection(-1);
    } else if (e.code === 'Enter' || e.code === 'Space') {
      if (!worldMap.isWalking()) {
        sound.playClick();
        if (worldMap.mode === 'overworld') {
          goToWorldSubMap(worldMap.selected, false);
        } else {
          startStage(worldMap.worldIndex, worldMap.selected);
        }
      }
    } else if (e.code === 'Escape') {
      sound.playBack();
      if (worldMap.mode === 'world') {
        goToOverworld(false);
      } else {
        goToMainMenu();
      }
    }
    return;
  }

  // Modal & Menu keyboard navigation
  if (activeButtons.length > 0) {
    if (e.code === 'ArrowDown' || e.code === 'KeyS' || (screen === 'victory' && (e.code === 'ArrowRight' || e.code === 'KeyD'))) {
      uiState.focusIndex = (uiState.focusIndex + 1) % activeButtons.length;
      sound.playHover();
    } else if (e.code === 'ArrowUp' || e.code === 'KeyW' || (screen === 'victory' && (e.code === 'ArrowLeft' || e.code === 'KeyA'))) {
      uiState.focusIndex = (uiState.focusIndex - 1 + activeButtons.length) % activeButtons.length;
      sound.playHover();
    } else if (screen === 'options' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) {
      const btn = activeButtons[uiState.focusIndex];
      if (btn) activateButton(btn.id);
    } else if (e.code === 'Enter' || e.code === 'Space') {
      const btn = activeButtons[uiState.focusIndex];
      if (btn) activateButton(btn.id);
    } else if (e.code === 'Escape') {
      if (screen === 'pause' || screen === 'options' || screen === 'achievements' || screen === 'credits' || screen === 'powerup') {
        sound.playBack();
        popModal();
      }
    }
  }
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
});

window.addEventListener('blur', () => {
  keys.clear();
  touchState.left = touchState.right = touchState.jump = touchState.attack = false;
});

function toLogicalCoords(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * LOGICAL_W,
    y: ((clientY - rect.top) / rect.height) * LOGICAL_H,
  };
}

canvas.addEventListener('pointermove', (e) => {
  const pt = toLogicalCoords(e.clientX, e.clientY);
  const screen = topScreen();
  if (screen === 'map') {
    worldMap.handlePointerMove(pt.x, pt.y);
    return;
  }
  let found = null;
  activeButtons.forEach((b, idx) => {
    if (pt.x >= b.x && pt.x <= b.x + b.w && pt.y >= b.y && pt.y <= b.y + b.h) {
      found = b.id;
      if (uiState.hoveredId !== found) {
        uiState.focusIndex = idx;
        sound.playHover();
      }
    }
  });
  uiState.hoveredId = found;
});

canvas.addEventListener('pointerdown', (e) => {
  sound.ensureContext();
  canvas.focus();
  const pt = toLogicalCoords(e.clientX, e.clientY);
  const screen = topScreen();

  if (screen === 'map') {
    const res = worldMap.handleClick(pt.x, pt.y);
    if (res) {
      if (res.action === 'enter_world') {
        sound.playClick();
        goToWorldSubMap(res.worldIndex ?? worldMap.selected, false);
      } else if (res.action === 'play_stage') {
        sound.playClick();
        startStage(res.worldIndex ?? worldMap.worldIndex, res.stageIndex ?? worldMap.selected);
      } else if (res.action === 'back_overworld') {
        sound.playBack();
        goToOverworld(false);
      } else if (res.action === 'back_menu') {
        sound.playBack();
        goToMainMenu();
      } else if (res.action === 'toggle_unlock_all') {
        state.testUnlockAll = !state.testUnlockAll;
        saveGameState(state);
        sound.playUnlock();
      }
    }
    return;
  }

  for (const b of activeButtons) {
    if (pt.x >= b.x && pt.x <= b.x + b.w && pt.y >= b.y && pt.y <= b.y + b.h) {
      activateButton(b.id);
      return;
    }
  }

  // Click during gameplay triggers Bruno's Rayman Punch!
  if (screen === 'gameplay' && gameScene) {
    touchState.attack = true;
    setTimeout(() => {
      touchState.attack = false;
    }, 90);
  }
});

// Wire Touch Controls buttons
if (touchEl) {
  touchEl.querySelectorAll('.touch-btn').forEach((btn) => {
    const act = btn.dataset.action;
    const onDown = (ev) => {
      ev.preventDefault();
      sound.ensureContext();
      touchState[act] = true;
      btn.classList.add('active');
    };
    const onUp = (ev) => {
      ev.preventDefault();
      touchState[act] = false;
      btn.classList.remove('active');
    };
    btn.addEventListener('pointerdown', onDown);
    btn.addEventListener('pointerup', onUp);
    btn.addEventListener('pointercancel', onUp);
    btn.addEventListener('pointerleave', onUp);
  });
}

// =========================================================================
// HiDPI RESIZING & MAIN LOOP
// =========================================================================
function syncCanvasResolution() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const targetW = Math.round(LOGICAL_W * dpr);
  const targetH = Math.round(LOGICAL_H * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

let lastFrame = performance.now();
let accumulator = 0;
let globalTime = 0;

function frame(now) {
  const realDt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  globalTime += realDt;

  if (fadeAlpha > 0) {
    fadeAlpha = Math.max(0, fadeAlpha - realDt * 3.8);
  }
  if (toast) {
    toast.timer -= realDt;
    if (toast.timer <= 0) toast = null;
  }

  const screen = topScreen();
  if (screen === 'map') {
    worldMap.update(realDt);
  } else if (screen === 'gameplay' && gameScene) {
    gameScene.updateRealTime(realDt);
    accumulator += realDt;
    const input = getGameplayInput();
    while (accumulator >= FIXED_DT) {
      gameScene.fixedUpdate(input);
      accumulator -= FIXED_DT;
      if (topScreen() !== 'gameplay') {
        accumulator = 0;
        break;
      }
    }
  } else {
    accumulator = 0;
  }

  render();
  requestAnimationFrame(frame);
}

function render() {
  syncCanvasResolution();
  const base = screenStack[0];
  const top = topScreen();
  activeButtons = [];

  if (base === 'menu') {
    const menuBtns = renderMainMenu(ctx, LOGICAL_W, LOGICAL_H, globalTime, uiState);
    if (top === 'menu') activeButtons = menuBtns;
  } else if (base === 'map') {
    worldMap.render(ctx, LOGICAL_W, LOGICAL_H, globalTime);
  } else if (base === 'gameplay' && gameScene) {
    gameScene.render(ctx, LOGICAL_W, LOGICAL_H, globalTime);
    const hudBtns = renderGameplayHUD(ctx, LOGICAL_W, gameScene, state, globalTime);
    if (top === 'gameplay') activeButtons = hudBtns;
  }

  // Render active modal overlay on top
  if (top === 'options') {
    activeButtons = renderOptionsModal(ctx, LOGICAL_W, LOGICAL_H, state, uiState);
  } else if (top === 'achievements') {
    activeButtons = renderAchievementsModal(ctx, LOGICAL_W, LOGICAL_H, state, uiState);
  } else if (top === 'credits') {
    activeButtons = renderCreditsModal(ctx, LOGICAL_W, LOGICAL_H, uiState);
  } else if (top === 'powerup') {
    activeButtons = renderPowerUpModal(ctx, LOGICAL_W, LOGICAL_H, globalTime, uiState);
  } else if (top === 'pause') {
    activeButtons = renderPauseModal(ctx, LOGICAL_W, LOGICAL_H, uiState);
  } else if (top === 'gameover') {
    activeButtons = renderGameOverModal(ctx, LOGICAL_W, LOGICAL_H, uiState);
  } else if (top === 'victory' && victoryResult) {
    activeButtons = renderVictoryModal(ctx, LOGICAL_W, LOGICAL_H, victoryResult, globalTime, uiState);
  }

  // Achievement unlocked toast banner
  if (toast) {
    const slide = Math.min(1, toast.timer < 0.4 ? toast.timer / 0.4 : (3.4 - toast.timer) / 0.35);
    const ty = -80 + slide * 98;
    ctx.save();
    roundedRect(ctx, LOGICAL_W / 2 - 210, ty, 420, 66, 20);
    ctx.fillStyle = '#381952';
    ctx.strokeStyle = '#ffd942';
    ctx.lineWidth = 3.5;
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffd942';
    ctx.font = '900 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🏆 CONQUISTA DESBLOQUEADA!', LOGICAL_W / 2, ty + 23);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 19px "Trebuchet MS", sans-serif';
    ctx.fillText(toast.title, LOGICAL_W / 2, ty + 47);
    ctx.restore();
  }

  // Smooth transition curtain
  if (fadeAlpha > 0) {
    ctx.save();
    ctx.fillStyle = `rgba(22, 10, 44, ${fadeAlpha})`;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    ctx.restore();
  }
}

// Read-only telemetry for browser playtest verification
Object.defineProperty(window, '__BRUNO_TELEMETRY__', {
  get() {
    return {
      screen: topScreen(),
      mapMode: worldMap.mode,
      worldIndex: worldMap.worldIndex,
      selectedNode: worldMap.selected,
      unlockedWorld: state.unlockedWorld,
      lives: state.lives,
      totalCoins: state.totalCoins,
      player: gameScene
        ? {
            code: gameScene.levelMeta.code,
            levelWidth: gameScene.level.width,
            levelHeight: gameScene.level.height,
            isVertical: Boolean(gameScene.level.isVertical),
            x: Math.round(gameScene.player.x),
            y: Math.round(gameScene.player.y),
            hp: gameScene.player.hp,
            onGround: gameScene.player.onGround,
            coins: gameScene.coins,
            energyPower: gameScene.player.energyPower,
            starTimer: Number(gameScene.player.starTimer.toFixed(2)),
            goalReached: gameScene.goalReached,
          }
        : null,
    };
  },
});

// Start!
preloadAllAssets();
sound.startMusic('menu');
syncTouchControlsVisibility();
announceScreen('menu');
canvas.focus();
requestAnimationFrame(frame);
