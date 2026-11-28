/**
 * Shyamli Bakale Portfolio — Interactive Experience Controller
 * Features:
 *   1. Light/Dark Theme toggle with localStorage & prefers-color-scheme sync
 *   2. Cinematic intro sequence with session persistence, Skip Intro, & Replay Intro
 *   3. Scroll progress indicator, active nav section observer, & gentle desktop parallax/aura
 *   4. GPU-composited scroll reveals with prefers-reduced-motion respect
 *   5. Interactive "Beyond the Screen" micro-interactions & "Between the Lines" secret sanctuary
 *   6. Opt-in Web Audio dreamy ambient soundscape with custom MP3 & official embed hooks
 */
(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Audio Customization Config
     - Leave customAudioUrl empty to use the built-in royalty-free Web Audio
       ambient keys synthesizer.
     - Or set customAudioUrl to your own licensed MP3/OGG asset path
       (e.g. 'assets/ambient-instrumental.mp3').
     - Or set officialEmbedUrl to an official Spotify / YouTube embed iframe URL
       (e.g. 'https://open.spotify.com/embed/playlist/...') to surface inside the info tray.
     ------------------------------------------------------------------------ */
  var AUDIO_CONFIG = {
    customAudioUrl: '',
    officialEmbedUrl: '',
    trackTitle: 'Ambient Keys',
    embedLabel: 'Official Embed'
  };

  var STORAGE_KEYS = {
    theme: 'portfolio-theme',
    introSeen: 'portfolio-intro-seen',
    audioMuted: 'portfolio-audio-muted',
    audioVolume: 'portfolio-audio-volume',
    audioWanted: 'portfolio-audio-wanted',
    secretFound: 'portfolio-secret-found'
  };

  var root = document.documentElement;
  var body = document.body;
  var reducedMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var isReducedMotion = function () {
    return !!(reducedMotionQuery && reducedMotionQuery.matches);
  };

  /* ========================================================================
     1. Theme Controller (Light & Dark Mode)
     ======================================================================== */
  var themeToggleBtn = document.getElementById('theme-toggle');
  var metaTheme = document.getElementById('theme-color-meta');
  var navToggle = document.getElementById('nav-toggle');
  var arcPalette = {
    primary: '#7E56C2',
    secondary: '#C88C32',
    core: '#D96B84',
    glow: 'rgba(126, 86, 194, 0.32)'
  };

  function syncArcThemeColors() {
    if (!window.getComputedStyle) return;
    var styles = window.getComputedStyle(root);
    var p = styles.getPropertyValue('--arc-primary').trim();
    var s = styles.getPropertyValue('--arc-secondary').trim();
    var c = styles.getPropertyValue('--arc-core').trim();
    var g = styles.getPropertyValue('--arc-glow').trim();
    if (p) arcPalette.primary = p;
    if (s) arcPalette.secondary = s;
    if (c) arcPalette.core = c;
    if (g) arcPalette.glow = g;
  }

  function applyTheme(theme) {
    var isDark = theme === 'dark';
    root.setAttribute('data-theme', theme);
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#17151F' : '#F3EEE7');
    }
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      themeToggleBtn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      themeToggleBtn.setAttribute('title', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    }
    syncArcThemeColors();
  }

  var initialTheme = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  applyTheme(initialTheme);

  window.requestAnimationFrame(function () {
    root.classList.add('theme-transitions');
  });

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', function () {
      var current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      var next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem(STORAGE_KEYS.theme, next);
      } catch (e) {}
    });
  }

  if (window.matchMedia) {
    var darkSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)');
    var onSystemThemeChange = function (e) {
      try {
        var saved = localStorage.getItem(STORAGE_KEYS.theme);
        if (saved !== 'dark' && saved !== 'light') {
          applyTheme(e.matches ? 'dark' : 'light');
        }
      } catch (err) {
        applyTheme(e.matches ? 'dark' : 'light');
      }
    };
    if (typeof darkSchemeQuery.addEventListener === 'function') {
      darkSchemeQuery.addEventListener('change', onSystemThemeChange);
    } else if (typeof darkSchemeQuery.addListener === 'function') {
      darkSchemeQuery.addListener(onSystemThemeChange);
    }
  }

  /* Close mobile navigation drawer cleanly */
  if (navToggle) {
    var drawerLinks = document.querySelectorAll('.nav-links a');
    drawerLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        navToggle.checked = false;
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navToggle.checked) {
        navToggle.checked = false;
      }
    });
  }

  /* ========================================================================
     2. Cinematic Opening Sequence
     ======================================================================== */
  var introEl = document.getElementById('cinematic-intro');
  var introStarsEl = document.getElementById('intro-stars');
  var skipIntroBtn = document.getElementById('skip-intro-btn');
  var replayIntroBtn = document.getElementById('replay-intro-btn');
  var introTimer = null;
  var introCleanupTimer = null;

  function populateIntroStars() {
    if (!introStarsEl || introStarsEl.childElementCount > 0) return;
    var starCoords = [
      { x: 12, y: 18, s: 1.0, d: 0 },
      { x: 24, y: 74, s: 0.8, d: 0.6 },
      { x: 35, y: 26, s: 1.2, d: 1.1 },
      { x: 48, y: 14, s: 0.7, d: 0.3 },
      { x: 64, y: 22, s: 1.1, d: 1.4 },
      { x: 78, y: 16, s: 0.9, d: 0.8 },
      { x: 86, y: 38, s: 1.25, d: 0.2 },
      { x: 18, y: 52, s: 0.85, d: 1.5 },
      { x: 82, y: 68, s: 1.0, d: 0.9 },
      { x: 68, y: 80, s: 0.75, d: 1.7 },
      { x: 38, y: 84, s: 1.1, d: 0.4 },
      { x: 91, y: 55, s: 0.75, d: 1.2 },
      { x: 9, y: 82, s: 0.9, d: 1.0 },
      { x: 56, y: 76, s: 0.85, d: 0.5 }
    ];
    var frag = document.createDocumentFragment();
    starCoords.forEach(function (cfg, idx) {
      var star = document.createElement('span');
      star.className = idx % 3 === 0 ? 'intro-particle is-spark' : 'intro-particle';
      star.style.left = cfg.x + '%';
      star.style.top = cfg.y + '%';
      star.style.setProperty('--p-scale', String(cfg.s));
      star.style.setProperty('--p-delay', cfg.d + 's');
      if (idx % 3 === 0) {
        star.textContent = '✦';
      }
      frag.appendChild(star);
    });
    introStarsEl.appendChild(frag);
  }

  function finishIntro(immediate) {
    window.clearTimeout(introTimer);
    window.clearTimeout(introCleanupTimer);

    try {
      sessionStorage.setItem(STORAGE_KEYS.introSeen, '1');
    } catch (e) {}

    root.classList.remove('intro-active');
    body.classList.add('hero-revealed');

    if (!introEl || introEl.hidden) return;

    if (immediate || isReducedMotion()) {
      introEl.classList.remove('is-visible', 'is-leaving');
      introEl.hidden = true;
      return;
    }

    introEl.classList.add('is-leaving');
    introCleanupTimer = window.setTimeout(function () {
      introEl.classList.remove('is-visible', 'is-leaving');
      introEl.hidden = true;
    }, 620);
  }

  function startIntro(isReplay) {
    if (!introEl) {
      root.classList.remove('intro-active');
      body.classList.add('hero-revealed');
      return;
    }

    populateIntroStars();
    window.clearTimeout(introTimer);
    window.clearTimeout(introCleanupTimer);

    if (isReplay) {
      try {
        sessionStorage.removeItem(STORAGE_KEYS.introSeen);
      } catch (e) {}
      body.classList.remove('hero-revealed');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    root.classList.add('intro-active');
    introEl.hidden = false;
    introEl.classList.remove('is-leaving', 'is-visible');
    void introEl.offsetWidth;
    introEl.classList.add('is-visible');

    var duration = isReducedMotion() ? 1100 : 3550;
    introTimer = window.setTimeout(function () {
      finishIntro(false);
    }, duration);
  }

  var introSeen = false;
  try {
    introSeen = sessionStorage.getItem(STORAGE_KEYS.introSeen) === '1';
  } catch (e) {}

  var shouldPlayIntroOnLoad = root.classList.contains('intro-active') || (!introSeen && !isReducedMotion());
  if (introEl && shouldPlayIntroOnLoad && !isReducedMotion()) {
    startIntro(false);
  } else {
    root.classList.remove('intro-active');
    if (introEl) introEl.hidden = true;
    body.classList.add('hero-revealed');
  }

  if (skipIntroBtn) {
    skipIntroBtn.addEventListener('click', function () {
      finishIntro(false);
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && introEl && !introEl.hidden) {
      finishIntro(false);
    }
  });

  if (replayIntroBtn) {
    replayIntroBtn.addEventListener('click', function () {
      startIntro(true);
      if (skipIntroBtn) {
        window.setTimeout(function () {
          skipIntroBtn.focus();
        }, 80);
      }
    });
  }

  /* ========================================================================
     3. Scroll Progress, Active Navigation Indicator & Gentle Desktop Depth
     ======================================================================== */
  var scrollBar = document.getElementById('scroll-progress-bar');
  var navLinksList = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));
  var trackedSections = navLinksList
    .map(function (link) {
      var id = link.getAttribute('href').slice(1);
      var section = document.getElementById(id);
      return section ? { id: id, el: section, link: link } : null;
    })
    .filter(Boolean);

  function setActiveNavLink(activeId) {
    navLinksList.forEach(function (link) {
      var match = link.getAttribute('href') === '#' + activeId;
      link.classList.toggle('is-active', match);
      if (match) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function updateScrollProgress() {
    if (!scrollBar) return;
    var scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;
    var maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    var progress = Math.min(Math.max(scrollTop / maxScroll, 0), 1);
    scrollBar.style.transform = 'scaleX(' + progress.toFixed(4) + ')';
  }

  if ('IntersectionObserver' in window && trackedSections.length > 0) {
    var sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActiveNavLink(entry.target.id);
          }
        });
      },
      { rootMargin: '-32% 0px -56% 0px', threshold: 0 }
    );
    trackedSections.forEach(function (item) {
      sectionObserver.observe(item.el);
    });
  }

  var scrollTicking = false;
  window.addEventListener(
    'scroll',
    function () {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(function () {
          updateScrollProgress();
          if ((window.pageYOffset || 0) < 120) {
            setActiveNavLink('');
          }
          scrollTicking = false;
        });
      }
    },
    { passive: true }
  );
  updateScrollProgress();

  /* Gentle mouse aura, pure-JS Electric Arc Cursor canvas, & hero parallax on fine pointers */
  var finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  var cursorAura = document.getElementById('cursor-aura');
  var arcCanvas = document.getElementById('arc-cursor-canvas');
  var heroSection = document.querySelector('.hero');
  var artboard = document.querySelector('.artboard');

  if (finePointer && !isReducedMotion()) {
    var targetX = window.innerWidth * 0.5;
    var targetY = window.innerHeight * 0.35;
    var auraX = targetX;
    var auraY = targetY;
    var auraVisible = false;
    var auraRaf = null;

    var renderAura = function () {
      auraX += (targetX - auraX) * 0.14;
      auraY += (targetY - auraY) * 0.14;
      if (cursorAura) {
        cursorAura.style.transform = 'translate3d(' + (auraX - 180) + 'px, ' + (auraY - 180) + 'px, 0)';
      }
      if (Math.abs(targetX - auraX) > 0.4 || Math.abs(targetY - auraY) > 0.4) {
        auraRaf = window.requestAnimationFrame(renderAura);
      } else {
        auraRaf = null;
      }
    };

    /* Pure Canvas Electric Arc Trail Engine (sleeps automatically when idle) */
    var arcCtx = arcCanvas && arcCanvas.getContext ? arcCanvas.getContext('2d') : null;
    var arcTrail = [];
    var arcBursts = [];
    var arcRaf = null;
    var lastArcSample = null;
    var TRAIL_LIFE_MS = 270;
    var BURST_LIFE_MS = 240;

    function resizeArcCanvas() {
      if (!arcCanvas || !arcCtx) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      arcCanvas.width = Math.floor(window.innerWidth * dpr);
      arcCanvas.height = Math.floor(window.innerHeight * dpr);
      arcCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function buildJaggedSegment(x1, y1, x2, y2, spread) {
      var dx = x2 - x1;
      var dy = y2 - y1;
      var len = Math.hypot(dx, dy);
      if (len < 6) {
        return [{ x: x1, y: y1 }, { x: x2, y: y2 }];
      }
      var nx = -dy / len;
      var ny = dx / len;
      var steps = Math.min(5, Math.max(2, Math.floor(len / 14)));
      var pts = [{ x: x1, y: y1 }];
      for (var i = 1; i < steps; i++) {
        var t = i / steps;
        var taper = Math.sin(t * Math.PI);
        var offset = (Math.random() - 0.5) * 2 * spread * taper;
        pts.push({
          x: x1 + dx * t + nx * offset,
          y: y1 + dy * t + ny * offset
        });
      }
      pts.push({ x: x2, y: y2 });
      return pts;
    }

    function strokePolyline(pts, color, width, alpha, glowColor, glowSize) {
      if (!arcCtx || pts.length < 2 || alpha <= 0.01) return;
      arcCtx.save();
      arcCtx.beginPath();
      arcCtx.moveTo(pts[0].x, pts[0].y);
      for (var i = 1; i < pts.length; i++) {
        arcCtx.lineTo(pts[i].x, pts[i].y);
      }
      arcCtx.strokeStyle = color;
      arcCtx.lineWidth = width;
      arcCtx.lineCap = 'round';
      arcCtx.lineJoin = 'round';
      arcCtx.globalAlpha = alpha;
      if (glowSize > 0 && glowColor) {
        arcCtx.shadowColor = glowColor;
        arcCtx.shadowBlur = glowSize;
      }
      arcCtx.stroke();
      arcCtx.restore();
    }

    function spawnClickArcs(cx, cy) {
      var now = performance.now();
      var count = 5;
      for (var i = 0; i < count; i++) {
        var angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        var reach = 18 + Math.random() * 18;
        arcBursts.push({
          x1: cx,
          y1: cy,
          x2: cx + Math.cos(angle) * reach,
          y2: cy + Math.sin(angle) * reach,
          born: now,
          life: BURST_LIFE_MS,
          color: i % 2 === 0 ? arcPalette.primary : arcPalette.secondary
        });
      }
      scheduleArcFrame();
    }

    function drawArcFrame(now) {
      if (!arcCtx || !arcCanvas) {
        arcRaf = null;
        return;
      }

      arcCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      while (arcTrail.length > 0 && now - arcTrail[0].born > TRAIL_LIFE_MS) {
        arcTrail.shift();
      }
      arcBursts = arcBursts.filter(function (b) {
        return now - b.born <= b.life;
      });

      /* Draw trailing electric filaments between active cursor path vertices */
      for (var i = 1; i < arcTrail.length; i++) {
        var p0 = arcTrail[i - 1];
        var p1 = arcTrail[i];
        var age = now - p1.born;
        var life = Math.max(0, 1 - age / TRAIL_LIFE_MS);
        var spread = Math.min(11, Math.max(3, Math.hypot(p1.x - p0.x, p1.y - p0.y) * 0.28)) * life;
        var pts = buildJaggedSegment(p0.x, p0.y, p1.x, p1.y, spread);

        strokePolyline(pts, arcPalette.primary, 2.5 * life + 0.4, life * 0.55, arcPalette.glow, 10);
        strokePolyline(pts, arcPalette.core, 1.05 * life + 0.25, life * 0.9, null, 0);
      }

      /* Draw subtle gold secondary branches & click sparks */
      for (var j = 0; j < arcBursts.length; j++) {
        var b = arcBursts[j];
        var bLife = Math.max(0, 1 - (now - b.born) / b.life);
        var bPts = buildJaggedSegment(b.x1, b.y1, b.x2, b.y2, 6 * bLife);
        strokePolyline(bPts, b.color, 1.8 * bLife + 0.3, bLife * 0.65, arcPalette.glow, 7);
        strokePolyline(bPts, arcPalette.core, 0.85 * bLife + 0.2, bLife * 0.88, null, 0);
      }

      if (arcTrail.length > 1 || arcBursts.length > 0) {
        arcRaf = window.requestAnimationFrame(drawArcFrame);
      } else {
        arcCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        arcRaf = null;
      }
    }

    function scheduleArcFrame() {
      if (!arcRaf && arcCtx) {
        arcRaf = window.requestAnimationFrame(drawArcFrame);
      }
    }

    if (arcCanvas && arcCtx) {
      resizeArcCanvas();
      syncArcThemeColors();
      window.addEventListener('resize', resizeArcCanvas, { passive: true });
    }

    document.addEventListener(
      'mousemove',
      function (e) {
        targetX = e.clientX;
        targetY = e.clientY;
        if (cursorAura && !auraVisible) {
          auraVisible = true;
          cursorAura.classList.add('is-active');
        }
        if (!auraRaf) {
          auraRaf = window.requestAnimationFrame(renderAura);
        }

        if (arcCtx) {
          var now = performance.now();
          if (!lastArcSample) {
            lastArcSample = { x: e.clientX, y: e.clientY, born: now };
            arcTrail.push(lastArcSample);
          } else {
            var dist = Math.hypot(e.clientX - lastArcSample.x, e.clientY - lastArcSample.y);
            if (dist >= 4) {
              var pt = { x: e.clientX, y: e.clientY, born: now };
              arcTrail.push(pt);
              if (arcTrail.length > 22) arcTrail.shift();

              /* Emit occasional delicate micro-branch when moving swiftly */
              if (dist > 18 && arcBursts.length < 10 && Math.random() < 0.42) {
                var ang = Math.atan2(e.clientY - lastArcSample.y, e.clientX - lastArcSample.x) + (Math.random() - 0.5) * 2.1;
                var forkLen = 10 + Math.random() * 14;
                arcBursts.push({
                  x1: e.clientX,
                  y1: e.clientY,
                  x2: e.clientX + Math.cos(ang) * forkLen,
                  y2: e.clientY + Math.sin(ang) * forkLen,
                  born: now,
                  life: 180,
                  color: arcPalette.secondary
                });
              }
              lastArcSample = pt;
              scheduleArcFrame();
            }
          }
        }
      },
      { passive: true }
    );

    document.addEventListener(
      'mousedown',
      function (e) {
        if (e.button === 0 && arcCtx) {
          spawnClickArcs(e.clientX, e.clientY);
        }
      },
      { passive: true }
    );

    document.addEventListener('mouseleave', function () {
      if (cursorAura) {
        auraVisible = false;
        cursorAura.classList.remove('is-active');
      }
      lastArcSample = null;
    });

    if (heroSection && artboard) {
      heroSection.addEventListener(
        'mousemove',
        function (e) {
          var rect = heroSection.getBoundingClientRect();
          var rx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          var ry = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
          artboard.style.setProperty('--tilt-x', (rx * 6).toFixed(2) + 'px');
          artboard.style.setProperty('--tilt-y', (ry * 6).toFixed(2) + 'px');
        },
        { passive: true }
      );
      heroSection.addEventListener('mouseleave', function () {
        artboard.style.setProperty('--tilt-x', '0px');
        artboard.style.setProperty('--tilt-y', '0px');
      });
    }
  }

  /* ========================================================================
     4. Lightweight Scroll-Triggered Reveals
     ======================================================================== */
  function initScrollReveals() {
    var revealSelector = [
      '.section:not(.hero) .section-header',
      '.about-card',
      '.skill-category-card',
      '.contrib-subsection-header',
      '.sai-repo-banner',
      '.sai-quick-index',
      '.sai-pr-card',
      '.other-pr-card',
      '.other-verify-strip',
      '.project-card',
      '.academic-card',
      '.achievement-card',
      '.certificates-section .skill-cat-header',
      '.certificates-section-desc',
      '.cert-card',
      '.beyond-card',
      '.beyond-discovery-wrap',
      '.contact-wrapper'
    ].join(', ');

    var targets = Array.prototype.slice.call(document.querySelectorAll(revealSelector));
    if (isReducedMotion() || !('IntersectionObserver' in window)) {
      root.classList.remove('reveal-ready');
      targets.forEach(function (el) {
        el.classList.add('is-revealed');
      });
      return;
    }

    root.classList.add('reveal-ready');
    targets.forEach(function (el) {
      el.setAttribute('data-reveal', 'up');
      var parent = el.parentElement;
      if (parent && parent.children.length > 1) {
        var idx = Array.prototype.indexOf.call(parent.children, el);
        var delay = Math.min((idx % 4) * 55, 165);
        el.style.setProperty('--reveal-delay', delay + 'ms');
      }
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        el.classList.add('is-revealed');
      }
    });

    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px -32px 0px' }
    );

    targets.forEach(function (el) {
      if (!el.classList.contains('is-revealed')) {
        revealObserver.observe(el);
      }
    });
  }
  initScrollReveals();

  /* ========================================================================
     5. Ambient Sound Engine (Opt-in Web Audio Pad & Piano + MP3 / Embed Hooks)
     ======================================================================== */
  var audioEl = document.getElementById('ambient-audio');
  var playBtn = document.getElementById('audio-play-btn');
  var muteBtn = document.getElementById('audio-mute-btn');
  var volumeSlider = document.getElementById('audio-volume');
  var audioDock = document.getElementById('audio-dock');
  var audioTrackLabel = document.getElementById('audio-track-label');
  var audioStateLabel = document.getElementById('audio-state-label');
  var audioInfoBtn = document.getElementById('audio-info-btn');
  var audioPopover = document.getElementById('audio-embed-popover');
  var audioPopoverClose = document.getElementById('audio-popover-close');
  var audioSourceNote = document.getElementById('audio-source-note');
  var officialEmbedSlot = document.getElementById('official-embed-slot');

  var audioState = {
    playing: false,
    muted: false,
    volume: 0.35,
    mode: AUDIO_CONFIG.customAudioUrl ? 'file' : 'synth',
    wasWanted: false
  };

  try {
    var savedVol = parseFloat(localStorage.getItem(STORAGE_KEYS.audioVolume));
    if (!isNaN(savedVol) && savedVol >= 0 && savedVol <= 1) {
      audioState.volume = savedVol;
    }
    audioState.muted = localStorage.getItem(STORAGE_KEYS.audioMuted) === '1';
    audioState.wasWanted = localStorage.getItem(STORAGE_KEYS.audioWanted) === '1';
  } catch (e) {}

  /* Web Audio API state */
  var audioCtx = null;
  var masterGain = null;
  var delayNode = null;
  var loopInterval = null;
  var progressionStep = 0;

  /* Dreamy Fmaj7 -> Cmaj7 -> G6 -> Am9 progression (in Hz) */
  var CHORD_PROGRESSION = [
    [174.61, 220.0, 261.63, 329.63], /* Fmaj7 */
    [130.81, 196.0, 246.94, 329.63], /* Cmaj7 */
    [196.0, 246.94, 293.66, 329.63], /* G6    */
    [220.0, 261.63, 329.63, 493.88]  /* Am9   */
  ];

  var NOTE_FREQS = {
    C4: 261.63,
    D4: 293.66,
    E4: 329.63,
    F4: 349.23,
    G4: 392.0,
    A4: 440.0,
    B4: 493.88,
    C5: 523.25
  };

  function ensureAudioContext() {
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtx) {
      audioCtx = new AudioCtx();
      masterGain = audioCtx.createGain();
      var currentVol = audioState.muted ? 0 : audioState.volume;
      masterGain.gain.setValueAtTime(currentVol, audioCtx.currentTime);

      /* Gentle lowpass filter + subtle warm echo for dreamy atmosphere */
      var toneFilter = audioCtx.createBiquadFilter();
      toneFilter.type = 'lowpass';
      toneFilter.frequency.setValueAtTime(1650, audioCtx.currentTime);

      delayNode = audioCtx.createDelay(1.0);
      delayNode.delayTime.setValueAtTime(0.38, audioCtx.currentTime);
      var feedback = audioCtx.createGain();
      feedback.gain.setValueAtTime(0.28, audioCtx.currentTime);

      delayNode.connect(feedback);
      feedback.connect(delayNode);
      delayNode.connect(toneFilter);
      toneFilter.connect(masterGain);
      masterGain.connect(audioCtx.destination);
      masterGain._toneFilter = toneFilter;
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(function () {});
    }
    return audioCtx;
  }

  function playSoftVoice(freq, startOffset, duration, peakGain, oscType) {
    var ctx = ensureAudioContext();
    if (!ctx || !masterGain || !masterGain._toneFilter) return;

    var startTime = ctx.currentTime + startOffset;
    var osc = ctx.createOscillator();
    var env = ctx.createGain();
    osc.type = oscType || 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.exponentialRampToValueAtTime(Math.max(peakGain, 0.001), startTime + 0.09);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(env);
    env.connect(masterGain._toneFilter);
    if (delayNode) env.connect(delayNode);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.08);
  }

  function triggerSynthBar() {
    if (!audioState.playing || audioState.mode !== 'synth') return;
    var chord = CHORD_PROGRESSION[progressionStep % CHORD_PROGRESSION.length];
    progressionStep += 1;
    chord.forEach(function (freq, idx) {
      /* Warm felt-piano arpeggiated entrance + soft sub-pad */
      playSoftVoice(freq, idx * 0.42, 3.6, 0.095, 'triangle');
      if (idx === 0) {
        playSoftVoice(freq * 0.5, 0.0, 4.2, 0.06, 'sine');
      }
    });
  }

  function playSingleInteractiveChord(freqs) {
    var ctx = ensureAudioContext();
    if (!ctx || !masterGain) return;
    var effectiveGain = audioState.muted ? 0 : Math.max(audioState.volume * 0.35, 0.08);
    masterGain.gain.setTargetAtTime(effectiveGain, ctx.currentTime, 0.03);
    freqs.forEach(function (freq, idx) {
      playSoftVoice(freq, idx * 0.08, 1.65, 0.14, 'triangle');
    });
  }

  function syncAudioUI() {
    if (audioDock) {
      audioDock.classList.toggle('is-playing', audioState.playing);
      audioDock.classList.toggle('is-muted', audioState.muted);
    }
    if (playBtn) {
      playBtn.setAttribute('aria-pressed', audioState.playing ? 'true' : 'false');
      playBtn.setAttribute('aria-label', audioState.playing ? 'Pause ambient music' : 'Play dreamy ambient music');
      playBtn.setAttribute('title', audioState.playing ? 'Pause music' : 'Play dreamy ambient music');
    }
    if (muteBtn) {
      muteBtn.setAttribute('aria-pressed', audioState.muted ? 'true' : 'false');
      muteBtn.setAttribute('aria-label', audioState.muted ? 'Unmute ambient sound' : 'Mute ambient sound');
    }
    if (volumeSlider) {
      volumeSlider.value = String(audioState.volume);
    }
    if (audioTrackLabel) {
      audioTrackLabel.textContent = AUDIO_CONFIG.trackTitle;
    }
    if (audioStateLabel) {
      if (audioState.playing) {
        audioStateLabel.textContent = audioState.muted ? 'Audio On · Muted' : 'Audio On · Playing';
      } else {
        audioStateLabel.textContent = audioState.wasWanted ? 'Paused · Resume' : 'Sound Off · Opt-in';
      }
    }
  }

  function updateMasterGain() {
    var vol = audioState.muted ? 0 : audioState.volume;
    if (audioEl) {
      audioEl.volume = vol;
      audioEl.muted = audioState.muted;
    }
    if (audioCtx && masterGain) {
      masterGain.gain.setTargetAtTime(vol, audioCtx.currentTime, 0.05);
    }
  }

  function startAmbientPlayback() {
    audioState.playing = true;
    audioState.wasWanted = true;
    try {
      localStorage.setItem(STORAGE_KEYS.audioWanted, '1');
    } catch (e) {}

    if (audioState.mode === 'file' && audioEl && AUDIO_CONFIG.customAudioUrl) {
      if (!audioEl.src) {
        audioEl.src = AUDIO_CONFIG.customAudioUrl;
      }
      updateMasterGain();
      var playPromise = audioEl.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(function () {
          audioState.mode = 'synth';
          startSynthLoop();
        });
      }
    } else {
      startSynthLoop();
    }
    syncAudioUI();
  }

  function startSynthLoop() {
    ensureAudioContext();
    updateMasterGain();
    window.clearInterval(loopInterval);
    triggerSynthBar();
    loopInterval = window.setInterval(triggerSynthBar, 4000);
  }

  function stopAmbientPlayback() {
    audioState.playing = false;
    audioState.wasWanted = false;
    try {
      localStorage.setItem(STORAGE_KEYS.audioWanted, '0');
    } catch (e) {}
    window.clearInterval(loopInterval);
    loopInterval = null;
    if (audioEl && !audioEl.paused) {
      audioEl.pause();
    }
    syncAudioUI();
  }

  if (playBtn) {
    playBtn.addEventListener('click', function () {
      if (audioState.playing) {
        stopAmbientPlayback();
      } else {
        startAmbientPlayback();
      }
    });
  }

  if (muteBtn) {
    muteBtn.addEventListener('click', function () {
      audioState.muted = !audioState.muted;
      try {
        localStorage.setItem(STORAGE_KEYS.audioMuted, audioState.muted ? '1' : '0');
      } catch (e) {}
      updateMasterGain();
      syncAudioUI();
    });
  }

  if (volumeSlider) {
    volumeSlider.addEventListener('input', function () {
      var val = parseFloat(volumeSlider.value);
      if (isNaN(val)) return;
      audioState.volume = val;
      if (val > 0 && audioState.muted) {
        audioState.muted = false;
      }
      try {
        localStorage.setItem(STORAGE_KEYS.audioVolume, String(val));
        localStorage.setItem(STORAGE_KEYS.audioMuted, audioState.muted ? '1' : '0');
      } catch (e) {}
      updateMasterGain();
      syncAudioUI();
    });
  }

  /* Optional Official Embed Drawer inside Audio Popover */
  if (AUDIO_CONFIG.officialEmbedUrl && officialEmbedSlot && audioSourceNote) {
    var iframe = document.createElement('iframe');
    iframe.src = AUDIO_CONFIG.officialEmbedUrl;
    iframe.title = AUDIO_CONFIG.embedLabel;
    iframe.loading = 'lazy';
    iframe.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
    iframe.className = 'official-embed-iframe';
    officialEmbedSlot.appendChild(iframe);
    officialEmbedSlot.hidden = false;
    audioSourceNote.textContent = 'Official embedded player ready below, or toggle Ambient Keys anytime.';
  }

  function toggleAudioPopover(forceState) {
    if (!audioPopover || !audioInfoBtn) return;
    var nextOpen = typeof forceState === 'boolean' ? forceState : audioPopover.hidden;
    audioPopover.hidden = !nextOpen;
    audioInfoBtn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
  }

  if (audioInfoBtn && audioPopover) {
    audioInfoBtn.addEventListener('click', function () {
      toggleAudioPopover();
    });
  }
  if (audioPopoverClose) {
    audioPopoverClose.addEventListener('click', function () {
      toggleAudioPopover(false);
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && audioPopover && !audioPopover.hidden) {
      toggleAudioPopover(false);
    }
  });

  syncAudioUI();

  /* ========================================================================
     6. Beyond Code Micro-Interactions & "Between the Lines" Secret Section
     ======================================================================== */
  /* Playable mini piano chord keys inside Beyond Code Piano card */
  var PIANO_VOICINGS = {
    C: [NOTE_FREQS.C4, NOTE_FREQS.E4, NOTE_FREQS.G4],
    Dm: [NOTE_FREQS.D4, NOTE_FREQS.F4, NOTE_FREQS.A4],
    F: [NOTE_FREQS.F4, NOTE_FREQS.A4, NOTE_FREQS.C5],
    G: [NOTE_FREQS.G4, NOTE_FREQS.B4, NOTE_FREQS.D4 * 2],
    Am: [NOTE_FREQS.A4, NOTE_FREQS.C5, NOTE_FREQS.E4 * 2]
  };

  document.querySelectorAll('.mini-key-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var chordName = btn.getAttribute('data-chord');
      var freqs = PIANO_VOICINGS[chordName];
      if (freqs) {
        playSingleInteractiveChord(freqs);
      }
      btn.classList.add('is-struck');
      window.setTimeout(function () {
        btn.classList.remove('is-struck');
      }, 420);
    });
  });

  /* Subtle creative toggle pills in Songwriting / Poetry / Reading cards */
  document.querySelectorAll('.beyond-craft-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var pressed = btn.getAttribute('aria-pressed') === 'true';
      btn.setAttribute('aria-pressed', pressed ? 'false' : 'true');
      var altLabel = btn.getAttribute('data-alt-label');
      var defaultLabel = btn.getAttribute('data-default-label');
      var textEl = btn.querySelector('.craft-text');
      if (textEl && altLabel && defaultLabel) {
        textEl.textContent = pressed ? defaultLabel : altLabel;
      }
    });
  });

  /* Secret Easter Egg Discovery ("Between the Lines") */
  var discoveryWrap = document.getElementById('beyond-discovery');
  var secretTrigger = document.getElementById('secret-discovery-trigger');
  var secretSanctuary = document.getElementById('secret-sanctuary');
  var secretCloseBtn = document.getElementById('secret-close-btn');
  var secretChordBtn = document.getElementById('secret-play-ambience-btn');

  if (discoveryWrap && secretTrigger && finePointer && !isReducedMotion()) {
    discoveryWrap.addEventListener(
      'mousemove',
      function (e) {
        var rect = secretTrigger.getBoundingClientRect();
        var cx = rect.left + rect.width / 2;
        var cy = rect.top + rect.height / 2;
        var dist = Math.hypot(e.clientX - cx, e.clientY - cy);
        var proximity = Math.max(0, Math.min(1, 1 - dist / 220));
        secretTrigger.style.setProperty('--star-proximity', proximity.toFixed(2));
      },
      { passive: true }
    );
    discoveryWrap.addEventListener('mouseleave', function () {
      secretTrigger.style.setProperty('--star-proximity', '0');
    });
  }

  function openSecretSanctuary(scrollIntoView) {
    if (!secretSanctuary || !secretTrigger) return;
    secretSanctuary.hidden = false;
    window.requestAnimationFrame(function () {
      secretSanctuary.classList.add('is-open');
    });
    secretTrigger.setAttribute('aria-expanded', 'true');
    secretTrigger.classList.add('is-unlocked');
    try {
      sessionStorage.setItem(STORAGE_KEYS.secretFound, '1');
    } catch (e) {}

    if (scrollIntoView) {
      window.setTimeout(function () {
        secretSanctuary.scrollIntoView({
          behavior: isReducedMotion() ? 'auto' : 'smooth',
          block: 'nearest'
        });
      }, 120);
    }
  }

  function closeSecretSanctuary() {
    if (!secretSanctuary || !secretTrigger) return;
    secretSanctuary.classList.remove('is-open');
    secretTrigger.setAttribute('aria-expanded', 'false');
    window.setTimeout(function () {
      if (!secretSanctuary.classList.contains('is-open')) {
        secretSanctuary.hidden = true;
      }
    }, isReducedMotion() ? 0 : 320);
    secretTrigger.focus();
  }

  if (secretTrigger && secretSanctuary) {
    secretTrigger.addEventListener('click', function () {
      var isOpen = secretTrigger.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        closeSecretSanctuary();
      } else {
        openSecretSanctuary(true);
      }
    });

    try {
      if (sessionStorage.getItem(STORAGE_KEYS.secretFound) === '1') {
        openSecretSanctuary(false);
      }
    } catch (e) {}
  }

  if (secretCloseBtn) {
    secretCloseBtn.addEventListener('click', function () {
      closeSecretSanctuary();
    });
  }

  if (secretChordBtn) {
    secretChordBtn.addEventListener('click', function () {
      if (!audioState.playing) {
        startAmbientPlayback();
      }
      secretChordBtn.textContent = audioState.playing ? 'Midnight Keys Playing ♪' : 'Play Midnight Keys ♪';
    });
  }

  var SECRET_MOOD_CHORDS = {
    dreamy: [174.61, 220.0, 261.63, 329.63],
    nostalgic: [130.81, 196.0, 246.94, 329.63],
    cinematic: [196.0, 246.94, 293.66, 392.0],
    starlit: [220.0, 261.63, 329.63, 493.88]
  };

  document.querySelectorAll('.secret-mood-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var mood = btn.getAttribute('data-mood');
      var freqs = SECRET_MOOD_CHORDS[mood];
      if (freqs) {
        playSingleInteractiveChord(freqs);
      }
      document.querySelectorAll('.secret-mood-btn').forEach(function (other) {
        other.classList.remove('is-resonating');
      });
      btn.classList.add('is-resonating');
    });
  });

  /* ========================================================================
     7. Certificate Lightbox Modal Viewer (Accessible on Desktop & Mobile)
     ======================================================================== */
  var certModal = document.getElementById('certificate-modal');
  var certBackdrop = document.getElementById('cert-modal-backdrop');
  var certCloseBtn = document.getElementById('cert-modal-close');
  var certDismissBtn = document.getElementById('cert-modal-dismiss');
  var certModalImg = document.getElementById('cert-modal-img');
  var certModalTitle = document.getElementById('cert-modal-title');
  var certModalIssuer = document.getElementById('cert-modal-issuer');
  var certModalDate = document.getElementById('cert-modal-date');
  var certModalPdf = document.getElementById('cert-modal-pdf');
  var lastCertTrigger = null;

  function openCertModal(trigger) {
    if (!certModal || !trigger) return;
    lastCertTrigger = trigger;
    var imgSrc = trigger.getAttribute('data-cert-img') || '';
    var pdfHref = trigger.getAttribute('data-cert-pdf') || '#';
    var title = trigger.getAttribute('data-cert-title') || 'Certificate';
    var issuer = trigger.getAttribute('data-cert-issuer') || '';
    var dateText = trigger.getAttribute('data-cert-date') || 'Certificate Preview';

    if (certModalImg) {
      certModalImg.src = imgSrc;
      certModalImg.alt = title + (issuer ? ' — ' + issuer : '');
    }
    if (certModalTitle) certModalTitle.textContent = title;
    if (certModalIssuer) certModalIssuer.textContent = issuer;
    if (certModalDate) certModalDate.textContent = dateText;
    if (certModalPdf) certModalPdf.setAttribute('href', pdfHref);

    certModal.hidden = false;
    root.classList.add('modal-open');
    window.requestAnimationFrame(function () {
      certModal.classList.add('is-open');
    });
    if (certCloseBtn) {
      certCloseBtn.focus();
    }
  }

  function closeCertModal() {
    if (!certModal || certModal.hidden) return;
    certModal.classList.remove('is-open');
    root.classList.remove('modal-open');
    window.setTimeout(function () {
      if (!certModal.classList.contains('is-open')) {
        certModal.hidden = true;
        if (certModalImg) certModalImg.removeAttribute('src');
      }
    }, isReducedMotion() ? 0 : 220);

    if (lastCertTrigger && typeof lastCertTrigger.focus === 'function') {
      lastCertTrigger.focus();
    }
  }

  document.querySelectorAll('.cert-preview-btn, .cert-open-modal-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      openCertModal(btn);
    });
  });

  if (certCloseBtn) certCloseBtn.addEventListener('click', closeCertModal);
  if (certDismissBtn) certDismissBtn.addEventListener('click', closeCertModal);
  if (certBackdrop) certBackdrop.addEventListener('click', closeCertModal);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && certModal && !certModal.hidden) {
      closeCertModal();
    }
  });
})();
