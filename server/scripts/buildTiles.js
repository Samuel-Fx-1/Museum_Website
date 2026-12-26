'use strict';

/**
 * Builds deep-zoom tile pyramids with sharp for the works that have a
 * full-resolution Wikimedia Commons original.
 *
 *   npm run build-tiles
 *   node scripts/buildTiles.js --only=mona-lisa,the-starry-night
 *
 * For each work the script downloads a Commons source image to the system
 * temp folder, asks sharp for a Deep Zoom (DZI) pyramid of 512px JPEG tiles,
 * and writes them to client/public/tiles/{slug}.dzi and {slug}_files/.
 * The source is capped at MAX_WIDTH (3840px, the largest Commons thumbnail)
 * so the tiles stay small enough for static hosting. The source copy in temp
 * only and is removed after tiling.
 */

const fs = require('node:fs/promises');
const { createWriteStream } = require('node:fs');
const { Readable } = require('node:stream');
const { pipeline } = require('node:stream/promises');
const path = require('node:path');
const os = require('node:os');
const sharp = require('sharp');

const API_URL = 'https://commons.wikimedia.org/w/api.php';
const USER_AGENT = 'MuseumTileBuilder/1.0 (educational museum project; Wikimedia Commons API)';
const OUTPUT_DIR = path.join(__dirname, '..', '..', 'client', 'public', 'tiles');
const CACHE_DIR = path.join(os.tmpdir(), 'muse-tile-originals');
const TILE_SIZE = 512;
const TILE_OVERLAP = 1;
// Cap the tiled source resolution. Wikimedia Commons serves thumbnails up to
// 3840px wide; deep zoom still works and the total tile payload stays small.
const MAX_WIDTH = 3840;

const ONLY = (() => {
  const arg = process.argv.find((value) => value.startsWith('--only='));
  return arg ? new Set(arg.slice('--only='.length).split(',').map((v) => v.trim()).filter(Boolean)) : null;
})();

const ARTWORKS = [
  {
    slug: 'mona-lisa',
    file: 'Leonardo_da_Vinci_-_Mona_Lisa_(Louvre,_Paris).jpg',
  },
  {
    slug: 'the-starry-night',
    file: 'Van Gogh - Starry Night - Google Art Project.jpg',
  },
  {
    slug: 'portrait-of-elisabeth-lederer',
    file: 'Gustav Klimt - Bildnis der Elisabeth Lederer (1914-1916).jpg',
  },
];

async function getOriginal(fileTitle, maxWidth) {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    formatversion: '2',
    titles: `File:${fileTitle}`,
    prop: 'imageinfo',
    iiprop: 'url|size|mime|extmetadata',
    iiurlwidth: String(maxWidth),
  });

  const response = await fetch(`${API_URL}?${params}`, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
    signal: AbortSignal.timeout(30000),
  });
  const data = await response.json();
  const page = data && data.query && data.query.pages && data.query.pages[0];
  if (!page || page.missing || !page.imageinfo || !page.imageinfo[0]) {
    throw new Error(`File not found on Commons: ${fileTitle}`);
  }
  const info = page.imageinfo[0];
  return {
    // Use the scaled Commons copy when the original is wider than the cap.
    url: info.thumburl || info.url,
    width: info.width,
    height: info.height,
    sourceWidth: info.thumbwidth || info.width,
    sourceHeight: info.thumbheight || info.height,
    mime: info.mime,
    descriptionUrl: info.descriptionurl,
  };
}

async function download(url, destination) {
  await fs.mkdir(path.dirname(destination), { recursive: true });
  const response = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT },
    redirect: 'follow',
  });
  if (!response.ok || !response.body) throw new Error(`Download answered ${response.status}`);
  await pipeline(Readable.fromWeb(response.body), createWriteStream(destination));
}

async function buildOne(artwork) {
  const maxWidth = artwork.maxWidth || MAX_WIDTH;
  const info = await getOriginal(artwork.file, maxWidth);
  if (info.mime !== 'image/jpeg') throw new Error(`${artwork.file} is ${info.mime}, not image/jpeg`);

  const originalPath = path.join(CACHE_DIR, `${artwork.slug}-${maxWidth}.jpg`);
  let originalBytes = 0;
  try {
    originalBytes = (await fs.stat(originalPath)).size;
    console.log(`     using cached source (${Math.round(originalBytes / 1024 / 1024)} MB)`);
  } catch {
    console.log(
      `     downloading source ${info.sourceWidth}x${info.sourceHeight} (capped at ${maxWidth}px from ${info.width}x${info.height} original) ...`,
    );
    await download(info.url, originalPath);
    originalBytes = (await fs.stat(originalPath)).size;
    console.log(`     downloaded ${Math.round(originalBytes / 1024 / 1024)} MB`);
  }

  const outBase = path.join(OUTPUT_DIR, `${artwork.slug}.dz`);
  // Remove old tiles so a rebuild never keeps stale files.
  await fs.rm(path.join(OUTPUT_DIR, `${artwork.slug}.dzi`), { force: true });
  await fs.rm(path.join(OUTPUT_DIR, `${artwork.slug}_files`), { recursive: true, force: true });

  const started = Date.now();
  await sharp(originalPath, { limitInputPixels: false, sequentialRead: true })
    .rotate()
    .resize({ width: maxWidth, withoutEnlargement: true })
    .jpeg({ quality: 80 })
    .tile({ layout: 'dz', size: TILE_SIZE, overlap: TILE_OVERLAP })
    .toFile(outBase);
  const elapsed = ((Date.now() - started) / 1000).toFixed(1);

  const dzi = await fs.readFile(path.join(OUTPUT_DIR, `${artwork.slug}.dzi`), 'utf8');
  let tiles = 0;
  let bytes = 0;
  const entries = await fs.readdir(path.join(OUTPUT_DIR, `${artwork.slug}_files`), { withFileTypes: true });
  const levels = entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name);
  for (const level of levels) {
    const files = await fs.readdir(path.join(OUTPUT_DIR, `${artwork.slug}_files`, level));
    tiles += files.length;
    for (const file of files) {
      bytes += (await fs.stat(path.join(OUTPUT_DIR, `${artwork.slug}_files`, level, file))).size;
    }
  }

  await fs.rm(originalPath, { force: true });

  const dziSize = dzi.replace(/\s+/g, ' ').match(/Height="(\d+)"\s+Width="(\d+)"/);
  const tileDims = dziSize ? `${dziSize[2]}x${dziSize[1]}` : 'unknown';
  console.log(
    `OK   ${artwork.slug}: tiled at ${tileDims} (from ${info.width}x${info.height} original, source ${(originalBytes / 1024 / 1024).toFixed(1)} MB)`,
  );
  console.log(`     ${tiles} tiles in ${levels.length} levels, ${(bytes / 1024 / 1024).toFixed(1)} MB, built in ${elapsed}s`);
  console.log(`     DZI: ${dzi.replace(/\s+/g, ' ').slice(0, 180)}`);
  console.log(`     source: ${info.descriptionUrl}`);
}

async function main() {
  await fs.mkdir(OUTPUT_DIR, { recursive: true });
  const selected = ONLY ? ARTWORKS.filter((a) => ONLY.has(a.slug)) : ARTWORKS;
  let failed = 0;
  for (const artwork of selected) {
    try {
      await buildOne(artwork);
    } catch (error) {
      failed += 1;
      console.error(`FAIL ${artwork.slug}: ${error.message}`);
    }
  }
  if (failed > 0) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
