'use strict';

/**
 * Downloads the museum artwork images from Wikimedia Commons.
 *
 *   npm run fetch-images        (from server/)
 *   node scripts/fetchImages.js
 *
 * Full images are saved at client/public/images/artworks/{slug}.jpg and
 * thumbnails at {slug}-thumb.jpg. The script asks the Commons API for each
 * file, checks the license of that file, and downloads it only when the
 * license is public domain, CC0, CC BY or CC BY-SA.
 *
 * Data-only records (Interchange, Shot Sage Blue Marilyn) and the Art for
 * Peace collection have no image here, so they are not in the list below.
 * Agaseke baskets and royal drums have an image, but stay marked for review.
 *
 * The script prints the real pixel size, author, license and whether the
 * saved file is resized from the original. Keep image.width and image.height
 * in server/seed.js equal to the printed size, then run `npm run seed`.
 */

const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');

const API_URL = 'https://commons.wikimedia.org/w/api.php';
const USER_AGENT = 'MuseumImageFetcher/1.0 (educational museum project; Wikimedia Commons API)';
const FULL_WIDTH = 1920;
const THUMB_WIDTH = 640;
const API_DELAY_MS = 1500;
const REQUEST_TIMEOUT_MS = 30000;
const OUTPUT_DIR = path.join(__dirname, '..', '..', 'client', 'public', 'images', 'artworks');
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
    slug: 'salvator-mundi',
    file: 'Salvator_mundi_Léonard_de_Vinci.jpg',
    // The Commons file is 780x1020 with a white outer edge. Crop it to the
    // final 733x958 museum image. Coordinates are pixels on the source file.
    postProcess: {
      crop: { left: 25, top: 32, width: 733, height: 958 },
    },
  },
  {
    // The MoMA painting (1889). Do not use "Starry Night Over the Rhône" here.
    slug: 'the-starry-night',
    file: 'Van Gogh - Starry Night - Google Art Project.jpg',
    // Smaller copies for the responsive hero so phones do not download 1920px.
    responsiveWidths: [640, 960, 1280],
  },
  {
    slug: 'imigongo',
    file: 'Imigongo_traditional_patterns_(1).jpg',
  },
  {
    slug: 'portrait-of-elisabeth-lederer',
    file: 'Gustav Klimt - Bildnis der Elisabeth Lederer (1914-1916).jpg',
  },
  {
    slug: 'blossoming-chestnut-trees',
    file: 'Blossoming chestnut trees.jpg',
  },
  {
    slug: 'harlequin',
    file: 'Paul Cézanne, Harlequin, 1888-1890, NGA 66405.jpg',
  },
  {
    slug: 'reclining-nude',
    file: 'Amedeo Modigliani Reclining Nude The Metropolitan Museum of Art.jpg',
  },
  {
    slug: 'portrait-of-adele-bloch-bauer-i',
    file: 'Gustav Klimt, 1907, Adele Bloch-Bauer I, Neue Galerie New York.jpg',
  },
  {
    slug: 'the-scream',
    file: 'Edvard Munch - The Scream - NG.M.00939 - National Museum of Art, Architecture and Design.jpg',
  },
  {
    slug: 'girl-with-a-pearl-earring',
    file: 'Meisje met de parel.jpg',
  },
  {
    slug: 'the-night-watch',
    file: 'The Nightwatch by Rembrandt - Rijksmuseum.jpg',
  },
  {
    slug: 'the-great-wave',
    file: 'Tsunami by hokusai 19th century.jpg',
  },
  {
    // CC0, own work by Justinebaekc.
    slug: 'agaseke-baskets',
    file: 'Agaseke 1.jpg',
  },
  {
    // CC BY-SA 4.0, own work by Muhirehussein12.
    slug: 'royal-drums',
    file: "Ingoma z' umwami.jpg",
  },
];

// Only these licenses are accepted. Anything else is skipped, never saved.
const ALLOWED_LICENSE = /^(public domain|cc0|cc by[- ]\d\.\d|cc by-sa[- ]\d\.\d)$/i;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function stripHtml(value) {
  return String(value || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isAllowedLicense(license) {
  return ALLOWED_LICENSE.test(String(license || '').trim());
}

async function getImageInfo(fileTitle, width) {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    formatversion: '2',
    titles: `File:${fileTitle}`,
    prop: 'imageinfo',
    iiprop: 'url|size|mime|extmetadata',
    iiurlwidth: String(width),
  });

  let response;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    response = await fetch(`${API_URL}?${params}`, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    const bodyText = await response.text();
    if (response.ok && !/too many requests/i.test(bodyText.slice(0, 200))) {
      return parseImageInfo(bodyText, fileTitle);
    }
    if (attempt < 3) {
      console.warn(`     Commons busy (${response.status}); retry ${attempt} in ${attempt * 3}s`);
      await sleep(attempt * 3000);
    } else {
      throw new Error(`Commons API answered ${response.status}: ${bodyText.slice(0, 80)}`);
    }
  }
}

function parseImageInfo(text, fileTitle) {
  let data;
  try {
    data = JSON.parse(text);
  } catch (error) {
    throw new Error(`Commons API did not return JSON: ${text.slice(0, 80)}`);
  }

  if (data.error) throw new Error(`Commons API error: ${data.error.info || data.error.code}`);
  const page = data && data.query && data.query.pages && data.query.pages[0];
  if (!page || page.missing || !page.imageinfo || !page.imageinfo[0]) {
    throw new Error(`File not found on Commons: ${fileTitle}`);
  }
  const info = page.imageinfo[0];
  const meta = info.extmetadata || {};
  return {
    pageTitle: page.title,
    descriptionUrl: info.descriptionurl || '',
    url: info.thumburl || info.url,
    width: info.thumbwidth || info.width,
    height: info.thumbheight || info.height,
    originalWidth: info.width,
    originalHeight: info.height,
    mime: info.mime,
    license: meta.LicenseShortName ? stripHtml(meta.LicenseShortName.value) : 'Unknown',
    licenseUrl: meta.LicenseUrl ? stripHtml(meta.LicenseUrl.value) : '',
    author: meta.Artist ? stripHtml(meta.Artist.value) : 'Unknown',
  };
}

function isJpeg(buffer) {
  return buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
}

// Read the real pixel size from the JPEG start-of-frame marker.
function jpegSize(buffer) {
  let offset = 2;
  while (offset + 8 < buffer.length) {
    if (buffer[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = buffer[offset + 1];
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return {
        height: buffer.readUInt16BE(offset + 5),
        width: buffer.readUInt16BE(offset + 7),
      };
    }
    offset += 2 + buffer.readUInt16BE(offset + 2);
  }
  throw new Error('JPEG size not found in the downloaded data');
}

async function applyPostProcess(buffer, postProcess) {
  if (!postProcess || !postProcess.crop) {
    return { buffer, cropped: false };
  }

  const { left, top, width, height } = postProcess.crop;
  const metadata = await sharp(buffer).metadata();
  if (
    !Number.isInteger(left) ||
    !Number.isInteger(top) ||
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    left < 0 ||
    top < 0 ||
    width < 1 ||
    height < 1 ||
    left + width > metadata.width ||
    top + height > metadata.height
  ) {
    throw new Error(
      `crop ${left},${top} ${width}x${height} is outside the ${metadata.width}x${metadata.height} source image`
    );
  }

  const cropped = await sharp(buffer)
    .extract({ left, top, width, height })
    .jpeg({ quality: 90 })
    .toBuffer();

  return { buffer: cropped, cropped: true };
}

async function downloadJpeg(url, destination, postProcess) {
  const response = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT },
    redirect: 'follow',
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Download answered ${response.status}`);

  let buffer = Buffer.from(await response.arrayBuffer());
  if (!isJpeg(buffer)) throw new Error('Downloaded data is not a JPEG image');

  const processed = await applyPostProcess(buffer, postProcess);
  buffer = processed.buffer;
  const size = jpegSize(buffer);
  await fs.writeFile(destination, buffer);
  return {
    bytes: buffer.length,
    width: size.width,
    height: size.height,
    cropped: processed.cropped,
    buffer,
  };
}

async function fetchArtwork(artwork) {
  const full = await getImageInfo(artwork.file, FULL_WIDTH);
  await sleep(API_DELAY_MS);
  const thumb = await getImageInfo(artwork.file, THUMB_WIDTH);

  if (!isAllowedLicense(full.license)) {
    throw new Error(`license not allowed (${full.license}); use a data-only card instead`);
  }

  if (full.mime !== 'image/jpeg') {
    throw new Error(`${artwork.file} is ${full.mime}, not image/jpeg`);
  }

  const fullPath = path.join(OUTPUT_DIR, `${artwork.slug}.jpg`);
  const thumbPath = path.join(OUTPUT_DIR, `${artwork.slug}-thumb.jpg`);
  const savedFull = await downloadJpeg(full.url, fullPath, artwork.postProcess);
  let savedThumb;

  if (artwork.postProcess) {
    // Post-processed works use the same processed image as the full file and
    // the thumbnail, so both point to the cropped result.
    await fs.writeFile(thumbPath, savedFull.buffer);
    savedThumb = {
      bytes: savedFull.bytes,
      width: savedFull.width,
      height: savedFull.height,
    };
  } else {
    savedThumb = await downloadJpeg(thumb.url, thumbPath);
  }

  const responsive = [];
  if (Array.isArray(artwork.responsiveWidths)) {
    const metadata = await sharp(savedFull.buffer).metadata();
    for (const width of artwork.responsiveWidths) {
      if (!Number.isInteger(width) || width < 1 || width >= metadata.width) continue;
      const file = `${artwork.slug}-${width}.jpg`;
      await sharp(savedFull.buffer)
        .resize({ width, withoutEnlargement: true })
        .jpeg({ quality: 90 })
        .toFile(path.join(OUTPUT_DIR, file));
      responsive.push({ width, file });
    }
  }

  return {
    ...artwork,
    pageTitle: full.pageTitle,
    descriptionUrl: full.descriptionUrl,
    width: savedFull.width,
    height: savedFull.height,
    license: full.license,
    licenseUrl: full.licenseUrl,
    author: full.author,
    cropped: Boolean(savedFull.cropped),
    modified:
      Boolean(savedFull.cropped) ||
      savedFull.width !== full.originalWidth ||
      savedThumb.width !== full.originalWidth ||
      savedFull.height !== full.originalHeight,
    responsive,
    thumbWidth: savedThumb.width,
    thumbHeight: savedThumb.height,
    fullBytes: savedFull.bytes,
    thumbBytes: savedThumb.bytes,
  };
}

async function main() {
  await fs.mkdir(OUTPUT_DIR, { recursive: true });
  console.log(`Saving images in ${OUTPUT_DIR}`);

  let failed = 0;

  const selected = ONLY ? ARTWORKS.filter((artwork) => ONLY.has(artwork.slug)) : ARTWORKS;

  for (const artwork of selected) {
    try {
      const result = await fetchArtwork(artwork);
      console.log(
        `OK   ${result.slug}: ${result.width}x${result.height}, license: ${result.license}, author: ${result.author}`,
      );
      console.log(`     file: ${result.pageTitle}`);
      console.log(`     licenseUrl: ${result.licenseUrl}`);
      console.log(`     source: ${result.descriptionUrl}`);
      console.log(
        `     ${result.slug}.jpg (${Math.round(result.fullBytes / 1024)} KB), ${result.slug}-thumb.jpg (${result.thumbWidth}x${result.thumbHeight}, ${Math.round(result.thumbBytes / 1024)} KB)`,
      );
      console.log(
        `     Use image.width=${result.width} and image.height=${result.height} for ${result.slug} in server/seed.js, then run: npm run seed`,
      );
      if (result.responsive && result.responsive.length > 0) {
        console.log(
          `     responsive: ${result.responsive.map((item) => `${item.file} (${item.width}px)`).join(', ')}`,
        );
      }
      if (result.cropped) {
        console.log('     NOTE: saved file is cropped and resized from the original (mark as modified).');
      } else if (result.modified) {
        console.log('     NOTE: saved file is resized from the original (mark as modified).');
      }
      if (/^cc by/i.test(result.license)) {
        console.log(
          `     NOTE: this license needs credit: ${result.author} / ${result.license}`,
        );
      }
    } catch (error) {
      failed += 1;
      console.error(`FAIL ${artwork.slug}: ${error.message}`);
    }

    await sleep(API_DELAY_MS);
  }

  if (failed > 0) {
    console.error(`${failed} image(s) failed.`);
    process.exitCode = 1;
  } else {
    console.log(`All ${ARTWORKS.length} artwork images downloaded.`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
