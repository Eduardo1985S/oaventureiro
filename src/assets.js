// Real image & sprite-atlas asset loader (extracted from user's spritesheet + painted textures)

const VER = '0.3.0';

export const ASSETS = {
  brunoSheet: null,
  brunoMeta: null,
  brunoPortrait: null,
  itemsSheet: null,
  bgMeadow: null,
  worldMapBg: null,
  rockTile: null,
  ready: false,
};

function loadImage(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = `${url}?v=${VER}`;
  });
}

async function loadJson(url) {
  try {
    const res = await fetch(`${url}?v=${VER}`, { cache: 'no-store' });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function preloadAllAssets() {
  const [brunoSheet, brunoMeta, brunoPortrait, itemsSheet, bgMeadow, worldMapBg, rockTile] =
    await Promise.all([
      loadImage('./assets/bruno_sprites.png'),
      loadJson('./assets/bruno_sprites.json'),
      loadImage('./assets/bruno_portrait.png'),
      loadImage('./assets/items_sprites.png'),
      loadImage('./assets/bg_meadow.jpg'),
      loadImage('./assets/world_map_bg.jpg'),
      loadImage('./assets/rock_tile.jpg'),
    ]);

  ASSETS.brunoSheet = brunoSheet;
  ASSETS.brunoMeta = brunoMeta;
  ASSETS.brunoPortrait = brunoPortrait;
  ASSETS.itemsSheet = itemsSheet;
  ASSETS.bgMeadow = bgMeadow;
  ASSETS.worldMapBg = worldMapBg;
  ASSETS.rockTile = rockTile;
  ASSETS.ready = true;
  return ASSETS;
}

export const ITEM_INDEX = {
  coin: 0,
  star: 1,
  red_mushroom: 2,
  green_mushroom: 3,
  heart: 4,
  gem: 5,
  potion: 6,
  bag: 7,
};

export function drawItemSprite(ctx, name, x, y, size = 34) {
  const sheet = ASSETS.itemsSheet;
  const idx = ITEM_INDEX[name];
  if (!sheet || idx === undefined) return false;
  const cell = 64;
  ctx.drawImage(sheet, idx * cell, 0, cell, cell, x - size / 2, y - size / 2, size, size);
  return true;
}
