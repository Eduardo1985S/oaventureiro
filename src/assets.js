// High-Resolution Asset Loader for "Bruno no CodeVerso" (v0.4.0)

const VER = '0.4.0';

export const ASSETS = {
  brunoHdSheet: null, // 1024x512 (4x2 grid of 256x256 razor-sharp transparent poses!)
  brunoMenuHd: null,  // 512x512 HD Key Art Hero Bruno
  brunoPortrait: null,
  itemsSheet: null,
  bgMeadowSeamless: null, // 100% mathematically horizontally seamless parallax panorama
  worldMapCodeverso: null, // 7-World CodeVerso Archipelago Overworld Map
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

export async function preloadAllAssets() {
  const [
    brunoHdSheet,
    brunoMenuHd,
    brunoPortrait,
    itemsSheet,
    bgMeadowSeamless,
    worldMapCodeverso,
    rockTile,
  ] = await Promise.all([
    loadImage('./assets/bruno_hd_sprites.png'),
    loadImage('./assets/bruno_menu_hd.png'),
    loadImage('./assets/bruno_portrait.png'),
    loadImage('./assets/items_sprites.png'),
    loadImage('./assets/bg_meadow_seamless.jpg'),
    loadImage('./assets/world_map_codeverso.jpg'),
    loadImage('./assets/rock_tile.jpg'),
  ]);

  ASSETS.brunoHdSheet = brunoHdSheet;
  ASSETS.brunoMenuHd = brunoMenuHd;
  ASSETS.brunoPortrait = brunoPortrait;
  ASSETS.itemsSheet = itemsSheet;
  ASSETS.bgMeadowSeamless = bgMeadowSeamless;
  ASSETS.worldMapCodeverso = worldMapCodeverso;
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
