/* =========================================================
   Para Você, Graziella — comportamento
   ========================================================= */
(() => {
  'use strict';

  // ---------- Configuração ----------
  const START = new Date('2025-12-12T17:00:00');   // início do namoro
  const PASSWORD = '12122025';                     // aceita 12/12/2025 ou 12122025
  const SLIDE_INTERVAL = 5000;
  const TARGET_VOLUME = 0.6;                       // volume final confortável (sem susto)

  // Fotos do casal: coloque na mesma pasta com os nomes foto1.jpg, foto2.jpg, foto3.png...
  // (extensões aceitas: jpg, jpeg, png, webp). Elas são detectadas automaticamente em sequência.
  // Se preferir nomes próprios, liste-os aqui: ['nos-dois.jpg', 'praia.jpg']
  const MANUAL_PHOTOS = [];
  const PHOTO_EXTS = ['jpg', 'jpeg', 'png', 'webp'];
  const MAX_AUTO_PHOTOS = 40;

  const $ = (sel) => document.querySelector(sel);
  const rand = (a, b) => a + Math.random() * (b - a);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Personagens (PNG recortado embutido nos img-*.js) ----------
  const IMGS = window.IMG || {};
  const imgSrc = (key) => IMGS[key] || (key + '.png'); // se faltar, cai no PNG original da pasta
  document.querySelectorAll('img[data-img]').forEach((im) => { im.src = imgSrc(im.dataset.img); });

  // ---------- Corações e personagens no fundo ----------
  const bgHearts = $('#hearts');
  const burstHearts = $('#burst');

  function spawnHeart(container, burst) {
    const el = document.createElement('span');
    el.className = 'heart';
    el.textContent = '♥';
    el.style.left = rand(2, 96) + '%';
    el.style.fontSize = (burst ? rand(16, 34) : rand(10, 22)) + 'px';
    el.style.color = Math.random() < 0.55 ? 'var(--rose)' : 'var(--sky)';
    el.style.setProperty('--dx', rand(-60, 60) + 'px');
    el.style.setProperty('--o', burst ? rand(0.6, 0.9).toFixed(2) : rand(0.16, 0.34).toFixed(2));
    el.style.animationDuration = (burst ? rand(3.2, 5.5) : rand(9, 17)) + 's';
    el.addEventListener('animationend', () => el.remove());
    container.appendChild(el);
  }

  const FLOATERS = ['snoopy-solo', 'woodstock-solo', 'snoopy-coracao'];
  let lastFloater = '';

  function spawnFloater() {
    if (reduceMotion || document.hidden) return;
    if (bgHearts.querySelectorAll('.floater').length >= 3) return;

    let key;
    do { key = FLOATERS[Math.floor(Math.random() * FLOATERS.length)]; } while (key === lastFloater && FLOATERS.length > 1);
    lastFloater = key;

    const el = new Image();
    el.className = 'floater';
    el.src = imgSrc(key);
    el.alt = '';
    el.setAttribute('aria-hidden', 'true');
    el.draggable = false;
    el.style.width = rand(44, 70).toFixed(0) + 'px';
    el.style.left = rand(2, 70) + '%';
    el.style.setProperty('--dx', rand(-50, 50).toFixed(0) + 'px');
    el.style.setProperty('--r', rand(6, 14).toFixed(0) + 'deg');
    el.style.setProperty('--o', rand(0.14, 0.24).toFixed(2));
    el.style.animationDuration = rand(16, 26).toFixed(1) + 's';
    el.addEventListener('animationend', () => el.remove());
    bgHearts.appendChild(el);
  }

  if (!reduceMotion) {
    setInterval(() => {
      if (!document.hidden && bgHearts.querySelectorAll('.heart').length < 22) spawnHeart(bgHearts, false);
    }, 1000);
    setInterval(spawnFloater, 5200);
    for (let i = 0; i < 6; i++) setTimeout(() => spawnHeart(bgHearts, false), i * 350);
    setTimeout(spawnFloater, 1200);
  }

  function heartRain() {
    const total = reduceMotion ? 10 : 40;
    for (let i = 0; i < total; i++) setTimeout(() => spawnHeart(burstHearts, true), i * 45);
  }

  // ---------- Senha e Áudio com Fade-In ----------
  const form = $('#lockForm');
  const pass = $('#pass');
  const field = $('#field');
  const msg = $('#msg');
  const lock = $('#lock');
  const main = $('#main');
  const player = $('#player');
  const audio = $('#music');
  let fadeTimer = null;

  function playWithFadeIn(durationMs = 3000) {
    if (fadeTimer) { clearInterval(fadeTimer); fadeTimer = null; }
    audio.volume = 0.04;
    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => { /* ela pode tocar no player */ });
    }

    const steps = 30;
    const stepMs = durationMs / steps;
    const delta = (TARGET_VOLUME - audio.volume) / steps;
    let count = 0;

    fadeTimer = setInterval(() => {
      count++;
      audio.volume = Math.min(TARGET_VOLUME, +(audio.volume + delta).toFixed(3));
      if (count >= steps || audio.paused) {
        clearInterval(fadeTimer);
        fadeTimer = null;
      }
    }, stepMs);
  }

  // Formata automaticamente como dd/mm/aaaa enquanto digita
  pass.addEventListener('input', () => {
    const d = pass.value.replace(/\D/g, '').slice(0, 8);
    let out = d;
    if (d.length > 4) out = d.slice(0, 2) + '/' + d.slice(2, 4) + '/' + d.slice(4);
    else if (d.length > 2) out = d.slice(0, 2) + '/' + d.slice(2);
    pass.value = out;
    msg.textContent = '';
  });

  field.addEventListener('animationend', () => field.classList.remove('is-wrong'));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const digits = pass.value.replace(/\D/g, '');
    if (digits === PASSWORD) unlock();
    else wrong();
  });

  function wrong() {
    msg.textContent = 'Quase lá... tenta de novo ❤️';
    field.classList.remove('is-wrong');
    void field.offsetWidth; // reinicia a animação
    field.classList.add('is-wrong');
    if (navigator.vibrate) navigator.vibrate(60);
  }

  function unlock() {
    // Dispara o áudio dentro do clique com volume subindo devagar
    playWithFadeIn(3000);

    pass.blur();
    heartRain();

    main.hidden = false;
    player.hidden = false;
    document.body.classList.remove('is-locked');
    window.scrollTo(0, 0);
    lock.classList.add('is-leaving');
    requestAnimationFrame(() => requestAnimationFrame(() => main.classList.add('is-visible')));
    setTimeout(() => { lock.hidden = true; }, 900);

    startSlideshow();
  }

  // ---------- Player ----------
  const playBtn = $('#playBtn');

  function syncPlayer() {
    const playing = !audio.paused;
    player.classList.toggle('is-playing', playing);
    playBtn.setAttribute('aria-label', playing ? 'Pausar música' : 'Tocar música');
  }
  audio.addEventListener('play', syncPlayer);
  audio.addEventListener('pause', syncPlayer);
  playBtn.addEventListener('click', () => {
    if (audio.paused) {
      playWithFadeIn(1200);
    } else {
      if (fadeTimer) { clearInterval(fadeTimer); fadeTimer = null; }
      audio.pause();
    }
  });

  // ---------- Contador ----------
  const cD = $('#c-d'), cH = $('#c-h'), cM = $('#c-m'), cS = $('#c-s');
  const pad = (n) => String(n).padStart(2, '0');

  function tick() {
    const total = Math.max(0, Math.floor((Date.now() - START.getTime()) / 1000));
    cD.textContent = Math.floor(total / 86400);
    cH.textContent = pad(Math.floor((total % 86400) / 3600));
    cM.textContent = pad(Math.floor((total % 3600) / 60));
    cS.textContent = pad(total % 60);
  }
  tick();
  setInterval(tick, 1000);

  // ---------- Slideshow ----------
  const slideshow = $('#slideshow');
  const slidesEl = $('#slides');
  const dotsEl = $('#dots');
  let slides = [];
  let dots = [];
  let current = 0;
  let timer = null;

  function tryLoad(src) {
    return new Promise((resolve) => {
      const im = new Image();
      im.onload = () => resolve(src);
      im.onerror = () => resolve(null);
      im.src = src;
    });
  }

  // Descobre foto1, foto2, ... em sequência; para na primeira que não existir
  async function discoverPhotos() {
    const found = [];
    for (const name of MANUAL_PHOTOS) {
      if (await tryLoad(name)) found.push(name);
    }
    for (let n = 1; n <= MAX_AUTO_PHOTOS; n++) {
      let hit = null;
      for (const ext of PHOTO_EXTS) {
        hit = await tryLoad(`foto${n}.${ext}`);
        if (hit) break;
      }
      if (!hit) break;
      if (!found.includes(hit)) found.push(hit);
    }
    return found;
  }

  function renderSlides(list) {
    if (!list.length) return; // mantém o cartão "fotos em breve"

    slidesEl.innerHTML = '';
    dotsEl.innerHTML = '';
    slideshow.classList.remove('is-empty');
    slideshow.classList.toggle('is-single', list.length < 2);

    list.forEach((src, i) => {
      const fig = document.createElement('figure');
      fig.className = 'slide';
      const im = new Image();
      im.className = 'photo';
      im.src = src;
      im.alt = 'Nós dois — foto ' + (i + 1);
      im.draggable = false;
      im.decoding = 'async';
      fig.appendChild(im);
      slidesEl.appendChild(fig);

      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'dot';
      dot.setAttribute('aria-label', 'Ir para a foto ' + (i + 1));
      dot.addEventListener('click', () => { go(i); restart(); });
      dotsEl.appendChild(dot);
    });

    slides = Array.from(slidesEl.children);
    dots = Array.from(dotsEl.children);
    go(0);
  }

  function go(i) {
    if (!slides.length) return;
    current = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle('is-active', k === current));
    dots.forEach((d, k) => d.classList.toggle('is-active', k === current));
  }
  const next = () => go(current + 1);
  const prev = () => go(current - 1);

  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function start() { stop(); if (slides.length > 1) timer = setInterval(next, SLIDE_INTERVAL); }
  function restart() { start(); }
  function startSlideshow() { start(); }

  $('#next').addEventListener('click', () => { next(); restart(); });
  $('#prev').addEventListener('click', () => { prev(); restart(); });

  // Deslizar no celular
  let startX = null;
  slideshow.addEventListener('pointerdown', (e) => { startX = e.clientX; });
  slideshow.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40 && slides.length > 1) {
      dx < 0 ? next() : prev();
      restart();
    }
  });
  slideshow.addEventListener('pointercancel', () => { startX = null; });

  // Aba oculta: pausa animações do fundo e o slideshow (economiza bateria)
  document.addEventListener('visibilitychange', () => {
    document.body.classList.toggle('tab-hidden', document.hidden);
    if (document.hidden) stop();
    else if (lock.hidden) start();
  });

  discoverPhotos().then(renderSlides);
})();