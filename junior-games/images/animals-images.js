/**
 * Shared Custom Animal & Habitat SVG Loader for Junior Arcade.
 *
 * Exposes `window.AnimalsImages`:
 *   - preload()                               Preload all 20 animal SVGs + 6 habitat SVGs
 *   - isReady(id)                             True when an animal SVG is decoded and drawable
 *   - isHabitatReady(id)                      True when a habitat SVG is decoded and drawable
 *   - drawAnimal(ctx, id, cx, cy, size)       Draw centered animal SVG; returns true if drawn
 *   - drawHabitat(ctx, id, x, y, w, h)        Draw cover-fit habitat SVG; returns true if drawn
 *   - toSlug(id)                              Normalize camelCase IDs (e.g. polarBear -> polar-bear)
 */
(function initAnimalsImages(global) {
  'use strict';

  const ANIMAL_SLUGS = [
    'lion', 'monkey', 'whale', 'fish',
    'cow', 'pig', 'dolphin', 'octopus',
    'dog', 'sheep', 'bird', 'bee',
    'elephant', 'tiger', 'frog', 'duck',
    'penguin', 'polar-bear', 'cat', 'chicken',
  ];

  const HABITAT_SLUGS = ['jungle', 'ocean', 'farm', 'sky', 'pond', 'snow'];

  let baseUrl = 'images/animals/';
  try {
    const cs = document.currentScript;
    if (cs && cs.src) {
      baseUrl = new URL('animals/', cs.src).href;
    }
  } catch (_) {}

  const animalCache = new Map();
  const habitatCache = new Map();

  function toSlug(id) {
    return String(id || '')
      .replace(/([a-z])([A-Z])/g, '$1-$2')
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function loadImage(cache, key, url) {
    if (cache.has(key)) return cache.get(key);
    const entry = { img: new Image(), ready: false, failed: false };
    entry.img.decoding = 'async';
    entry.img.onload = () => {
      if (entry.img.naturalWidth > 0 && entry.img.naturalHeight > 0) {
        entry.ready = true;
      } else {
        entry.failed = true;
      }
    };
    entry.img.onerror = () => {
      entry.failed = true;
    };
    entry.img.src = url;
    cache.set(key, entry);
    return entry;
  }

  function getAnimalEntry(id) {
    const slug = toSlug(id);
    return loadImage(animalCache, slug, baseUrl + slug + '.svg');
  }

  function getHabitatEntry(id) {
    const slug = toSlug(id);
    return loadImage(habitatCache, slug, baseUrl + 'habitats/' + slug + '.svg');
  }

  const api = {
    toSlug,

    preload() {
      for (const slug of ANIMAL_SLUGS) {
        getAnimalEntry(slug);
      }
      for (const slug of HABITAT_SLUGS) {
        getHabitatEntry(slug);
      }
    },

    isReady(id) {
      const entry = animalCache.get(toSlug(id));
      return Boolean(entry && entry.ready);
    },

    isHabitatReady(id) {
      const entry = habitatCache.get(toSlug(id));
      return Boolean(entry && entry.ready);
    },

    drawAnimal(ctx, id, cx, cy, size) {
      const entry = getAnimalEntry(id);
      if (!entry.ready) return false;
      const half = size * 0.5;
      try {
        ctx.drawImage(entry.img, cx - half, cy - half, size, size);
        return true;
      } catch (_) {
        return false;
      }
    },

    drawHabitat(ctx, id, x, y, w, h) {
      const entry = getHabitatEntry(id);
      if (!entry.ready || w <= 0 || h <= 0) return false;
      const img = entry.img;
      const iw = img.naturalWidth || 384;
      const ih = img.naturalHeight || 264;
      const imgAspect = iw / ih;
      const boxAspect = w / h;
      let dw = w;
      let dh = h;
      if (boxAspect > imgAspect) {
        dh = w / imgAspect;
      } else {
        dw = h * imgAspect;
      }
      const dx = x + (w - dw) * 0.5;
      const dy = y + (h - dh) * 0.5;
      try {
        ctx.drawImage(img, dx, dy, dw, dh);
        return true;
      } catch (_) {
        return false;
      }
    },
  };

  global.AnimalsImages = api;
})(window);
