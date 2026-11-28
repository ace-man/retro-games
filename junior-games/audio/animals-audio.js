/**
 * Shared British English Animal Voice & Real Animal Sound Loader for Junior Arcade.
 *
 * Exposes `window.AnimalsAudio`:
 *   - unlock(ctx?)                     Bind/resume Web Audio context on first user gesture
 *   - setMuted(muted)                  Mute or unmute all clip playback
 *   - stop()                           Stop active spoken word & animal sound clips
 *   - preload(ids?)                    Warm decoded buffers for words, praise, and real sounds
 *   - playWord(id, opts?)              Speak British English animal name (local .m4a + en-GB fallback)
 *   - playSound(id, opts?)             Play real animal recording (local .m4a + optional synth fallback)
 *   - playCelebration(opts?)           Play British English round-complete praise clip
 *   - toSlug(id)                       Normalize camelCase IDs (e.g. polarBear -> polar-bear)
 */
(function initAnimalsAudio(global) {
  'use strict';

  const ANIMAL_SLUGS = [
    'lion', 'monkey', 'whale', 'fish',
    'cow', 'pig', 'dolphin', 'octopus',
    'dog', 'sheep', 'bird', 'bee',
    'elephant', 'tiger', 'frog', 'duck',
    'penguin', 'polar-bear', 'cat', 'chicken',
  ];

  const CELEBRATION_CLIPS = [
    { slug: 'well-done', text: 'Well done!' },
    { slug: 'brilliant', text: 'Brilliant!' },
    { slug: 'hooray', text: 'Hooray! You did it!' },
  ];

  // Resolve base URL relative to this script file (works from junior-games/ and nested routes)
  let baseUrl = 'audio/animals/';
  try {
    const cs = document.currentScript;
    if (cs && cs.src) {
      baseUrl = new URL('animals/', cs.src).href;
    }
  } catch (_) {}

  let audioCtx = null;
  let muted = false;
  let useHtmlFallback = typeof location !== 'undefined' && location.protocol === 'file:';
  let activeWord = null;   // { stop() }
  let activeSound = null;  // { stop() }
  let celebrationIndex = 0;

  const bufferCache = new Map();  // key -> AudioBuffer
  const pendingLoads = new Map(); // key -> Promise<AudioBuffer|null>
  const htmlCache = new Map();    // key -> HTMLAudioElement

  function toSlug(id) {
    return String(id || '')
      .replace(/([a-z])([A-Z])/g, '$1-$2')
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function clipUrl(kind, slug) {
    return baseUrl + kind + '/' + slug + '.m4a';
  }

  function ensureContext(ctx) {
    if (ctx) {
      audioCtx = ctx;
    } else if (!audioCtx) {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function fetchAndDecode(kind, slug) {
    const key = kind + '/' + slug;
    if (bufferCache.has(key)) return Promise.resolve(bufferCache.get(key));
    if (useHtmlFallback) return Promise.resolve(null);
    if (pendingLoads.has(key)) return pendingLoads.get(key);

    const ctx = ensureContext();
    if (!ctx || typeof fetch !== 'function') {
      useHtmlFallback = true;
      return Promise.resolve(null);
    }

    const url = clipUrl(kind, slug);
    const p = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.arrayBuffer();
      })
      .then((buf) => ctx.decodeAudioData(buf))
      .then((decoded) => {
        bufferCache.set(key, decoded);
        pendingLoads.delete(key);
        return decoded;
      })
      .catch(() => {
        pendingLoads.delete(key);
        return null;
      });

    pendingLoads.set(key, p);
    return p;
  }

  function getHtmlAudio(kind, slug) {
    const key = kind + '/' + slug;
    let el = htmlCache.get(key);
    if (!el) {
      el = new Audio(clipUrl(kind, slug));
      el.preload = 'auto';
      el.playsInline = true;
      htmlCache.set(key, el);
    }
    return el;
  }

  function stopHandle(handle) {
    if (!handle) return;
    try { handle.stop(); } catch (_) {}
  }

  function playBuffer(buf, volume, channel) {
    const ctx = ensureContext();
    if (!ctx || !buf || muted) return null;

    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    src.buffer = buf;
    gain.gain.value = Math.max(0, Math.min(1.5, volume));
    src.connect(gain);
    gain.connect(ctx.destination);

    let stopped = false;
    const handle = {
      stop() {
        if (stopped) return;
        stopped = true;
        try {
          const now = ctx.currentTime;
          gain.gain.cancelScheduledValues(now);
          gain.gain.setValueAtTime(gain.gain.value, now);
          gain.gain.linearRampToValueAtTime(0.0001, now + 0.03);
          src.stop(now + 0.035);
        } catch (_) {
          try { src.stop(); } catch (_) {}
        }
      },
    };

    if (channel === 'word') {
      stopHandle(activeWord);
      activeWord = handle;
    } else {
      stopHandle(activeSound);
      activeSound = handle;
    }

    src.onended = () => {
      stopped = true;
      if (channel === 'word' && activeWord === handle) activeWord = null;
      if (channel === 'sound' && activeSound === handle) activeSound = null;
    };

    src.start(0);
    return handle;
  }

  function playHtml(kind, slug, volume, channel, onFail) {
    if (muted) return;
    const el = getHtmlAudio(kind, slug);
    const handle = {
      stop() {
        try {
          el.pause();
          el.currentTime = 0;
        } catch (_) {}
      },
    };

    if (channel === 'word') {
      stopHandle(activeWord);
      activeWord = handle;
    } else {
      stopHandle(activeSound);
      activeSound = handle;
    }

    try {
      el.pause();
      el.currentTime = 0;
      el.volume = Math.max(0, Math.min(1, volume));
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (typeof onFail === 'function') onFail();
        });
      }
    } catch (_) {
      if (typeof onFail === 'function') onFail();
    }
  }

  function pickBritishVoice() {
    if (!('speechSynthesis' in global)) return null;
    const voices = global.speechSynthesis.getVoices() || [];
    if (!voices.length) return null;
    const enGb = voices.filter((v) => /^en[-_]GB/i.test(v.lang));
    return (
      enGb.find((v) => /libby|sonia|serena|martha|kate|daniel|natural|neural|google uk/i.test(v.name)) ||
      enGb[0] ||
      voices.find((v) => /^en/i.test(v.lang)) ||
      null
    );
  }

  function speakFallback(text) {
    if (muted || !text || !('speechSynthesis' in global)) return;
    try {
      global.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-GB';
      u.rate = 0.9;
      u.pitch = 1.08;
      u.volume = 0.95;
      const v = pickBritishVoice();
      if (v) u.voice = v;
      global.speechSynthesis.speak(u);
    } catch (_) {}
  }

  function playClip(kind, slug, opts) {
    if (muted) return false;
    const options = opts || {};
    const volume = typeof options.volume === 'number' ? options.volume : (kind === 'words' ? 0.96 : 0.88);
    const channel = kind === 'words' ? 'word' : 'sound';
    const fallback = typeof options.fallback === 'function' ? options.fallback : null;
    const key = kind + '/' + slug;

    const cached = bufferCache.get(key);
    if (cached) {
      playBuffer(cached, volume, channel);
      return true;
    }

    if (useHtmlFallback) {
      playHtml(kind, slug, volume, channel, fallback);
      return true;
    }

    // Attempt decode; if quick, play Web Audio buffer, else fall back cleanly
    fetchAndDecode(kind, slug).then((buf) => {
      if (muted) return;
      if (buf) {
        playBuffer(buf, volume, channel);
      } else {
        playHtml(kind, slug, volume, channel, fallback);
      }
    });
    return true;
  }

  function preload(ids) {
    const slugs = Array.isArray(ids) && ids.length
      ? ids.map(toSlug)
      : ANIMAL_SLUGS;

    const queue = [];
    for (const s of slugs) {
      queue.push(['words', s]);
      queue.push(['sounds', s]);
    }
    for (const c of CELEBRATION_CLIPS) {
      queue.push(['words', c.slug]);
    }

    if (useHtmlFallback) {
      for (const [kind, slug] of queue) {
        getHtmlAudio(kind, slug);
      }
      return;
    }

    // Load with modest concurrency so mobile browsers stay responsive
    let cursor = 0;
    const CONCURRENCY = 4;
    function pump() {
      if (cursor >= queue.length) return;
      const [kind, slug] = queue[cursor++];
      fetchAndDecode(kind, slug).finally(pump);
    }
    for (let i = 0; i < CONCURRENCY; i++) pump();
  }

  const api = {
    toSlug,

    unlock(ctx) {
      ensureContext(ctx);
      if ('speechSynthesis' in global) {
        try { global.speechSynthesis.getVoices(); } catch (_) {}
      }
    },

    setMuted(flag) {
      muted = Boolean(flag);
      if (muted) api.stop();
    },

    isMuted() {
      return muted;
    },

    stop() {
      stopHandle(activeWord);
      stopHandle(activeSound);
      activeWord = null;
      activeSound = null;
      if ('speechSynthesis' in global) {
        try { global.speechSynthesis.cancel(); } catch (_) {}
      }
    },

    preload,

    playWord(id, opts) {
      const slug = toSlug(id);
      const options = opts || {};
      const fallbackText = options.text || slug.replace(/-/g, ' ');
      return playClip('words', slug, {
        volume: typeof options.volume === 'number' ? options.volume : 0.96,
        fallback: () => speakFallback(fallbackText),
      });
    },

    playSound(id, opts) {
      const slug = toSlug(id);
      const options = opts || {};
      return playClip('sounds', slug, {
        volume: typeof options.volume === 'number' ? options.volume : 0.9,
        fallback: typeof options.fallback === 'function' ? options.fallback : null,
      });
    },

    playCelebration(opts) {
      const options = opts || {};
      const clip = CELEBRATION_CLIPS[celebrationIndex % CELEBRATION_CLIPS.length];
      celebrationIndex++;
      return playClip('words', clip.slug, {
        volume: typeof options.volume === 'number' ? options.volume : 0.96,
        fallback: () => speakFallback(options.text || clip.text),
      });
    },

    isReady(kind, id) {
      return bufferCache.has(kind + '/' + toSlug(id));
    },
  };

  global.AnimalsAudio = api;
})(window);
