{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const main = $('#main'), card = $('#card');
const embedded = window.top !== window.self;       // a preview frame: no mic, no install, no service worker
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pic = p => `<span class="pic" aria-hidden="true">${SVGS[p] || p}</span>`;
const SPEAKER = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9z"/><path d="M16 8q3 4 0 8M19 5q5 7 0 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const ARROW = { back: 'M15 4L7 12l8 8', next: 'M9 4l8 8-8 8', close: 'M5 5l14 14M19 5L5 19' };
const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ARROW[n]}"/></svg>`;

/* ---------- progress: three stars a letter (heard, traced, won in a game) ---------- */
const KEY = 'aane-progress-v1';
let done = {};
try { done = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const earn = (i, what) => { const k = LETTERS[i].k; if ((done[k] || '').includes(what)) return; done[k] = (done[k] || '') + what; try { localStorage.setItem(KEY, JSON.stringify(done)); } catch {} };
const count = i => (done[LETTERS[i].k] || '').length;
const stars = i => `<span class="stars" role="img" aria-label="${count(i)} of 3 stars">${'★'.repeat(count(i))}<i>${'★'.repeat(3 - count(i))}</i></span>`;

/* ---------- sound: family recording, else Kannada voice, else Hindi voice reading the same sounds ---------- */
let voice = null, kind = 'none', clips = {}, player = null, turn = 0;
const synth = window.speechSynthesis;
const findVoice = () => {
  const v = synth ? synth.getVoices() : [], by = l => v.find(x => x.lang.toLowerCase().startsWith(l));
  voice = by('kn') || by('hi') || null;
  kind = voice ? (voice.lang.toLowerCase().startsWith('kn') ? 'kannada' : 'hindi') : 'none';
  const s = $('#voice'); if (s) s.textContent = voiceText();
};
if (synth) { findVoice(); synth.addEventListener?.('voiceschanged', findVoice); }
const voiceText = () => ({
  kannada: 'This device has a Kannada voice. You are all set.',
  hindi: 'This device has no Kannada voice, so a Hindi voice is standing in. It is close, but it often drops the last “a” of a word. Add a Kannada voice for the right sound.',
  none: 'This device has no Kannada voice yet, so letters may be silent. Add one, or record your own below.'
})[kind];
// Kannada and Devanagari sit in the same order in Unicode, so a fixed shift gives the same sound.
const toHindi = t => [...t].map(c => { const n = c.codePointAt(0); return n >= 0xC80 && n <= 0xCFF ? String.fromCodePoint(n - 0x380) : c; }).join('')
  .replace(/ऎ/g, 'ए').replace(/ऒ/g, 'ओ').replace(/ॆ/g, 'े').replace(/ॊ/g, 'ो');
const hush = () => { turn++; synth?.cancel(); player?.pause(); $$('.talk').forEach(e => e.classList.remove('talk')); };
const speakText = (t, rate) => new Promise(res => {
  if (!synth) return res();
  const u = new SpeechSynthesisUtterance(kind === 'hindi' ? toHindi(t) : t);
  u.lang = voice ? voice.lang.replace('_', '-') : 'kn-IN'; if (voice) u.voice = voice; u.rate = rate; u.pitch = 1.1;
  window._u = u;                                   // Chrome can lose an utterance nobody holds
  const t0 = setTimeout(res, 6000); u.onend = u.onerror = () => { clearTimeout(t0); res(); };
  synth.speak(u);
});
const playClip = b => new Promise(res => { player = new Audio(URL.createObjectURL(b)); player.onended = player.onerror = player.onpause = res; player.play().catch(res); });
// parts: [{ i, w }] where w = true says the word, or [{ text }]
async function say(parts, rate = .7) {
  if (synth?.speaking || player) hush();
  const me = ++turn;
  for (const p of parts) {
    if (me !== turn) return;
    const l = LETTERS[p.i], text = p.text || (p.w ? l.w : l.k), el = p.el && $(p.el);
    if (!text) continue;
    el?.classList.add('talk');
    const c = !p.text && clips[l.k + (p.w ? 'W' : 'L')];
    await (c ? playClip(c) : speakText(text, rate));
    el?.classList.remove('talk');
  }
}
const canHear = i => kind !== 'none' || clips[LETTERS[i].k + 'L'];

/* family recordings live in IndexedDB on this device */
const db = new Promise(res => { try { const r = indexedDB.open('aane', 1); r.onupgradeneeded = () => r.result.createObjectStore('clips'); r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch { res(null); } });
db.then(d => { if (!d) return; const c = d.transaction('clips').objectStore('clips').openCursor(); c.onsuccess = () => { const r = c.result; if (r) { clips[r.key] = r.value; r.continue(); } }; });
const saveClip = async (k, b) => { clips[k] = b; (await db)?.transaction('clips', 'readwrite').objectStore('clips').put(b, k); };

/* ---------- the pull-along elephant ---------- */
const elephant = l => `<svg viewBox="0 0 340 262" role="img" aria-label="Wooden toy elephant carrying the letter ${l}">
<path d="M6 226q30-26 44-6" fill="none" stroke="#3a1020" stroke-width="4" stroke-linecap="round"/><circle cx="8" cy="226" r="8" fill="#1560b0"/>
<path d="M276 96q16 4 14 30" fill="none" stroke="#a01522" stroke-width="9" stroke-linecap="round"/><circle cx="290" cy="130" r="8" fill="#ffd84d"/>
<path d="M118 132h46v78h-46zM222 132h46v78h-46z" fill="#a01522"/><path d="M118 192h46v18h-46zM222 192h46v18h-46z" fill="#fffaf0"/>
<rect x="104" y="42" width="180" height="136" rx="66" fill="#c8202f"/>
<path d="M150 43h88v100q-44 26-88 0z" fill="#fffaf0"/><path d="M150 43h12v107q-7-3-12-7zM226 43h12v100q-5 4-12 7z" fill="#1b7a3d"/>
<text x="194" y="122" text-anchor="middle" font-size="66" font-weight="700" fill="#c8202f" font-family="Baloo Tamma 2,Noto Sans Kannada,sans-serif">${l}</text>
<path d="M78 126q-26 34-22 58 3 17 20 13 12-4 7-16" fill="none" stroke="#c8202f" stroke-width="25" stroke-linecap="round"/>
<path d="M44 160l25 5M43 178l25 1" stroke="#ffd84d" stroke-width="6"/>
<circle cx="98" cy="94" r="54" fill="#c8202f"/><path d="M80 144q-2 22 18 25-2-14 6-25z" fill="#fffaf0"/>
<ellipse cx="130" cy="98" rx="30" ry="42" fill="#f08a1c"/><ellipse cx="130" cy="98" rx="18" ry="28" fill="#ffd84d"/>
<circle cx="78" cy="86" r="10" fill="#fff"/><circle cx="76" cy="87" r="6" fill="#3a1020"/><path d="M76 44q22-15 44 0" fill="none" stroke="#1b7a3d" stroke-width="9" stroke-linecap="round"/><circle cx="98" cy="36" r="8" fill="#ffd84d"/>
<rect x="48" y="208" width="244" height="18" rx="9" fill="#1b7a3d"/><path d="M80 208h10v18H80zM250 208h10v18h-10z" fill="#ffd84d"/>
${[92, 248].map(x => `<g transform="translate(${x} 232)"><circle r="27" fill="#1560b0"/><circle r="19" fill="#ffd84d"/><circle r="12" fill="#c8202f"/><circle r="4" fill="#fffaf0"/></g>`).join('')}</svg>`;

/* ---------- pages ---------- */
let installer = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installer = e; const b = $('#install'); if (b) b.hidden = false; });

function learn() {
  const next = Math.max(0, LETTERS.findIndex((_, i) => !count(i))), n = LETTERS.filter((_, i) => count(i)).length;
  let i = 0;
  main.innerHTML = `<div class="wrap hero"><div><h1>Kannada letters</h1><p>${n ? `You have met ${n} of ${LETTERS.length} letters.` : 'Tap a letter. See it, hear it, trace it!'}</p><button class="btn" data-go="letter-${next + 1}">${n ? 'Next letter' : 'Start with ಅ'}</button><button class="btn alt" id="install" ${installer ? '' : 'hidden'}>Install app</button></div>${elephant(LETTERS[next].k)}</div>
  <div>${GROUPS.map(g => `<section class="group" style="--c:${g.color}"><div class="wrap"><h2>${g.name}</h2><p>${g.kn}</p><div class="tiles">${g.letters.map(l => { const t = `<button class="tile" data-go="letter-${i + 1}" aria-label="${l.k}, ${l.r}, ${l.en}"><b lang="kn">${l.k}</b>${pic(l.pic)}<small>${l.r}</small>${stars(i)}</button>`; i++; return t; }).join('')}</div></div></section>`).join('')}</div>`;
}

const TIPS = { tongue: '👅 Curl your tongue back', puff: '💨 Add a puff of air', teeth: '😁 Tongue on your teeth' };
let cur = 0, slow = false;
function letter(i) {
  cur = i; const l = LETTERS[i];
  let word = '';
  if (l.w) { // colour the letter (with any signs attached to it) inside the word
    const m = l.inside || l.w.match(new RegExp(l.k + '[\u0C82\u0C83\u0CBE-\u0CCC]*'))[0], at = l.w.indexOf(m);
    word = `<span lang="kn">${l.w.slice(0, at)}<mark>${m}</mark>${l.w.slice(at + m.length)}</span><small>${l.wr} · ${l.en}</small>`;
  } else word = `<small>A rare letter. You hear it in the English word “${l.as}”.</small>`;
  card.style.setProperty('--c', l.color); card.hidden = false; card.scrollTop = 0; document.body.style.overflow = 'hidden';
  card.innerHTML = `<div><div class="bar"><button class="round" data-go="learn" aria-label="Close">${icon('close')}</button><span id="cs">${stars(i)}</span><span style="display:flex;gap:10px"><button class="round" id="prev" aria-label="Previous letter" ${i ? '' : 'disabled'}>${icon('back')}</button><button class="round" id="next" aria-label="Next letter" ${i < LETTERS.length - 1 ? '' : 'disabled'}>${icon('next')}</button></span></div>
  <div class="stage"><button id="sayL" class="${l.k.length > 1 ? 'wide' : ''}" aria-label="Hear the letter ${l.r}"><b lang="kn">${l.k}</b><small>${l.r}</small></button><button id="sayW" aria-label="Hear the word for ${l.en}">${pic(l.pic)}</button></div>
  <p class="word">${word}</p>
  <div class="how">Say <b>${l.like}</b> like in <b>${l.as}</b>${l.tip ? `<div class="tips">${l.tip.split(' ').map(t => `<span>${TIPS[t]}</span>`).join('')}</div>` : ''}</div>
  <div class="acts"><button class="btn" id="hear">Hear it</button><button class="btn alt" id="slow" aria-pressed="${slow}">${slow ? '🐢 Slow' : '🐇 Normal'}</button><button class="btn alt" id="trace">Trace it</button></div></div>`;
  const rate = () => slow ? .4 : .75, L = { i, el: '#sayL' }, W = { i, w: true, el: '#sayW' };
  $('#sayL').onclick = () => say([L], rate()); $('#sayW').onclick = () => say([l.w ? W : L], rate()); $('#hear').onclick = () => say([L, W], rate());
  $('#slow').onclick = e => { slow = !slow; e.target.textContent = slow ? '🐢 Slow' : '🐇 Normal'; e.target.setAttribute('aria-pressed', slow); say([L, W], rate()); };
  $('#prev').onclick = () => go('letter-' + i); $('#next').onclick = () => go('letter-' + (i + 2)); $('#trace').onclick = () => trace(i);
  earn(i, 'h'); $('#cs').innerHTML = stars(i);
  say([L, W], rate());
}

/* tracing: a pale letter to paint over; passes once most of it is covered and the finger stayed near it */
async function trace(i) {
  hush(); const l = LETTERS[i], box = card.firstElementChild;
  box.innerHTML = `<div class="bar"><button class="round" id="back" aria-label="Back to the picture">${icon('back')}</button><span id="cs">${stars(i)}</span><button class="round" id="hearT" aria-label="Hear the letter">${SPEAKER}</button></div><p id="traceMsg" role="status">Paint over the letter with your finger</p><div class="pad"><canvas width="600" height="600" aria-label="Tracing pad for ${l.k}"></canvas></div><div class="acts"><button class="btn alt" id="wipe">Start again</button><button class="btn" id="go" ${i < LETTERS.length - 1 ? '' : 'hidden'}>Next letter</button></div>`;
  $('#back').onclick = () => letter(i); $('#hearT').onclick = () => say([{ i }]); $('#go').onclick = () => go('letter-' + (i + 2));
  const cv = $('canvas', box), g = cv.getContext('2d'), S = 600, R = 27;
  const FONT = '"Baloo Tamma 2","Noto Sans Kannada","Kannada Sangam MN",Tunga,"Nirmala UI",sans-serif';
  try { await Promise.race([document.fonts.load(`600 100px "Baloo Tamma 2"`, l.k), new Promise(r => setTimeout(r, 1500))]); } catch {}
  if (!cv.isConnected) return;
  const mk = () => Object.assign(document.createElement('canvas'), { width: S, height: S }).getContext('2d', { willReadFrequently: true });
  const ghost = mk(), ink = mk();
  g.font = `600 300px ${FONT}`; let m = g.measureText(l.k);
  const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, size = 300 * Math.min(470 / w, 430 / h);
  ghost.font = `600 ${size}px ${FONT}`; m = ghost.measureText(l.k); ghost.fillStyle = '#ddd0c4';
  ghost.fillText(l.k, (S - m.actualBoundingBoxRight + m.actualBoundingBoxLeft) / 2, (S + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  const gd = ghost.getImageData(0, 0, S, S).data, on = (x, y) => x >= 0 && y >= 0 && x < S && y < S && gd[((y | 0) * S + (x | 0)) * 4 + 3] > 99;
  const dots = []; for (let y = 0; y < S; y += 6) for (let x = 0; x < S; x += 6) if (on(x, y)) dots.push([x, y]);
  const near = (x, y) => [[0, 0], [R, 0], [-R, 0], [0, R], [0, -R], [19, 19], [-19, 19], [19, -19], [-19, -19]].some(([a, b]) => on(x + a, y + b));
  ink.lineWidth = R * 2; ink.lineCap = ink.lineJoin = 'round'; ink.strokeStyle = l.color;
  let last = null, steps = 0, good = 0, won = false;
  const paint = () => { g.clearRect(0, 0, S, S); g.drawImage(ghost.canvas, 0, 0); g.globalAlpha = .82; g.drawImage(ink.canvas, 0, 0); g.globalAlpha = 1; };
  const wipe = () => { ink.clearRect(0, 0, S, S); steps = good = 0; won = false; $('#traceMsg').textContent = 'Paint over the letter with your finger'; paint(); };
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * S / r.width, (e.clientY - r.top) * S / r.height]; };
  const draw = p => { const [x0, y0] = last || p, d = Math.hypot(p[0] - x0, p[1] - y0), n = Math.max(1, d / 10 | 0); for (let s = 1; s <= n; s++) { steps++; if (near(x0 + (p[0] - x0) * s / n, y0 + (p[1] - y0) * s / n)) good++; } ink.beginPath(); ink.moveTo(x0, y0); ink.lineTo(p[0], p[1] + .01); ink.stroke(); last = p; paint(); };
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); last = null; draw(at(e)); };
  cv.onpointermove = e => { if (last) (e.getCoalescedEvents?.() || []).concat(e).forEach(x => draw(at(x))); };
  cv.onpointerup = cv.onpointercancel = () => {
    if (!last) return; last = null; if (won) return;
    const d = ink.getImageData(0, 0, S, S).data, cover = dots.filter(([x, y]) => d[(y * S + x) * 4 + 3] > 99).length / dots.length;
    if (cover < .86) $('#traceMsg').textContent = cover > .5 ? 'Nearly there. Fill the grey bits!' : 'Good start. Keep going!';
    else if (good / steps < .7) $('#traceMsg').textContent = 'Stay on the grey letter. Start again?';
    else { won = true; $('#traceMsg').textContent = 'You wrote it! ★'; earn(i, 't'); $('#cs').innerHTML = stars(i); confetti(); say([{ i }]); }
  };
  $('#wipe').onclick = wipe; paint();
}

/* games use letters already met, topped up with the next few */
const pool = (min, ok) => { const all = LETTERS.map((_, i) => i).filter(ok), met = all.filter(count); return met.length >= min ? met : [...met, ...all.filter(i => !count(i))].slice(0, min); };
function play() {
  main.innerHTML = `<div class="wrap page"><h1>Play</h1><div class="games"><button class="game" id="quiz" style="--c:#1560b0">${pic('ಅ?')}<h2>Find it</h2><p>Listen, look and tap the match</p></button><button class="game" id="memo" style="--c:#1b7a3d">${pic('🐘')}<h2>Pairs</h2><p>Match each letter to its picture</p></button></div></div>`;
  $('#quiz').onclick = quiz; $('#memo').onclick = memo;
}
function quiz() {
  const ok = i => !LETTERS[i].rare, from = pool(8, ok), items = shuffle(from).slice(0, 8); let n = 0, right = 0;
  const ask = () => {
    if (n === items.length) return win(`${right} of ${items.length} right first time!`, quiz);
    const i = items[n], l = LETTERS[i], modes = canHear(i) ? ['hear', 'pic', 'letter'] : ['pic', 'letter'], mode = modes[n % modes.length];
    const others = shuffle(from.filter(j => j !== i && LETTERS[j].r !== l.r)).slice(0, 3), opts = shuffle([i, ...others]);
    const face = mode === 'hear' ? SPEAKER : mode === 'pic' ? pic(l.pic) : `<b lang="kn">${l.k}</b>`;
    const text = mode === 'hear' ? 'Which letter do you hear?' : mode === 'pic' ? `Which letter is in <b lang="kn">${l.inside ? l.w : '＿' + l.w.slice(l.w.match(new RegExp(l.k + '[\u0C82\u0C83\u0CBE-\u0CCC]*'))[0].length)}</b> (${l.wr})?` : 'Which picture has this letter?';
    main.innerHTML = `<div class="wrap page"><div class="beads" role="img" aria-label="Question ${n + 1} of ${items.length}">${items.map((_, q) => `<i class="${q < n ? 'on' : q === n ? 'now' : ''}"></i>`).join('')}</div><div class="ask"><button id="again" aria-label="Hear it again">${face}</button><p>${text}</p></div><div class="opts ${mode === 'letter' ? 'pics' : ''}">${opts.map(j => `<button data-i="${j}" style="--c:${LETTERS[j].color}" aria-label="${mode === 'letter' ? LETTERS[j].en : LETTERS[j].k}">${mode === 'letter' ? pic(LETTERS[j].pic) : `<span lang="kn">${LETTERS[j].k}</span>`}</button>`).join('')}</div></div>`;
    const prompt = () => say([{ i, w: mode === 'pic' }]); $('#again').onclick = prompt; prompt();
    let first = true, over = false;
    $$('.opts button').forEach(b => b.onclick = () => {
      if (over) return; const j = +b.dataset.i;
      if (j !== i) { first = false; b.classList.add('no'); b.disabled = true; say([{ i: j }]); return; }
      over = true; b.classList.add('yes'); if (first) { right++; earn(i, 'g'); }
      const here = b; Promise.all([say([{ i }, { i, w: true }]), new Promise(r => setTimeout(r, 1100))]).then(() => { if (here.isConnected) { n++; ask(); } });
    });
  };
  ask(); scrollTo(0, 0);
}
function memo() {
  const set = shuffle(pool(8, i => !LETTERS[i].rare)).slice(0, 6), deck = shuffle(set.flatMap(i => [[i, 0], [i, 1]])); let open = [], left = 6, busy = false;
  main.innerHTML = `<div class="wrap page"><h1>Pairs</h1><p>Find the letter and its picture.</p><div class="memo">${deck.map(([i, p]) => `<button style="--c:${LETTERS[i].color}" data-i="${i}" data-p="${p}" aria-label="Hidden card">${p ? pic(LETTERS[i].pic) : `<span lang="kn">${LETTERS[i].k}</span>`}</button>`).join('')}</div></div>`;
  scrollTo(0, 0);
  $$('.memo button').forEach(b => b.onclick = () => {
    if (busy || b.classList.contains('up')) return;
    const i = +b.dataset.i, p = b.dataset.p === '1'; b.classList.add('up'); b.ariaLabel = p ? LETTERS[i].en : LETTERS[i].k; open.push(b); const said = say([{ i, w: p }]);
    if (open.length < 2) return;
    const [a, c] = open; open = [];
    if (a.dataset.i === c.dataset.i) { a.classList.add('done'); c.classList.add('done'); earn(i, 'g'); if (!--left) Promise.all([said, new Promise(r => setTimeout(r, 900))]).then(() => c.isConnected && win('You found every pair!', memo)); }
    else { busy = true; setTimeout(() => { for (const x of [a, c]) { x.classList.remove('up'); x.ariaLabel = 'Hidden card'; } busy = false; }, 1200); }
  });
}
function win(text, again) {
  main.innerHTML = `<div class="wrap page win">${elephant('★')}<h1>Shabash!</h1><p>${text}</p><button class="btn">Play again</button><button class="btn alt" data-go="learn">Letters</button></div>`;
  $('.win .btn').onclick = again; confetti(); scrollTo(0, 0); say([{ text: 'ಶಭಾಷ್' }]);
}
function confetti() {
  for (let i = 0; i < 36; i++) { const b = document.createElement('i'); b.className = 'bit'; b.style.cssText = `left:${Math.random() * 100}%;background:${['#c8202f', '#1b7a3d', '#1560b0', '#ffd84d', '#fff'][i % 5]};animation-delay:${Math.random() * .8}s`; document.body.append(b); setTimeout(() => b.remove(), 3400); }
}

/* mixing a consonant with a vowel sign */
let mc = LETTERS.findIndex(l => l.k === 'ಕ'), ms = 1;
function mix() {
  const l = LETTERS[mc], [s, r, v] = SIGNS[ms], out = l.k + s, sound = l.r.replace(/a$/, '') + r;
  const at = $$('.pick').map(e => e.scrollLeft);
  main.innerHTML = `<div class="wrap page"><h1>Mix two letters</h1><p>A vowel changes shape when it joins a letter. Pick one from each row.</p><button class="sum" style="--c:${l.color}" aria-label="Hear ${sound}"><span lang="kn">${l.k} + ${v} =</span><b lang="kn">${out}</b><span>${sound}</span></button><div class="pick" aria-label="First letter">${LETTERS.map((c, i) => i < 15 || c.rare ? '' : `<button data-c="${i}" aria-pressed="${i === mc}"><span lang="kn">${c.k}</span><small>${c.r}</small></button>`).join('')}</div><div class="pick" aria-label="Vowel">${SIGNS.map((c, i) => `<button data-s="${i}" aria-pressed="${i === ms}"><span lang="kn">${c[2]}</span><small>${c[1]}</small></button>`).join('')}</div></div>`;
  $$('.pick').forEach((e, i) => e.scrollLeft = at[i] || 0);
  const talk = () => say([{ text: out }], .6); $('.sum').onclick = talk;
  $$('.pick button').forEach(b => b.onclick = () => { if (b.dataset.c) mc = +b.dataset.c; else ms = +b.dataset.s; mix(); say([{ text: LETTERS[mc].k + SIGNS[ms][0] }], .6); });
}

/* grown-ups: voice help, recording, reset */
let rec = null;
function grownups() {
  const canRec = !embedded && navigator.mediaDevices?.getUserMedia && window.MediaRecorder;
  main.innerHTML = `<div class="wrap page"><h1>For grown-ups</h1>
  <div class="sheet"><h2>Kannada voice</h2><p id="voice">${voiceText()}</p><p><b>Android:</b> Settings, search “text-to-speech”, choose Google’s engine, then install Kannada voice data.</p><p><b>iPhone, iPad or Mac:</b> Settings, Accessibility, Spoken Content (or Read &amp; Speak), Voices, then add Kannada.</p><p><b>Windows:</b> open this app in Microsoft Edge, which has Kannada voices online.</p><button class="btn" id="test">Test the voice</button></div>
  <div class="sheet"><h2>Record your own voice</h2>${canRec ? `<p>A family voice is the best teacher. Tap to record, tap again to stop. It then plays in place of the computer voice, and stays on this device.</p><p id="recMsg" role="status"></p><div class="rec">${LETTERS.map((l, i) => `<div><b lang="kn">${l.k}</b>${['L', 'W'].map(t => t === 'W' && !l.w ? '' : `<button data-k="${l.k + t}" class="${clips[l.k + t] ? 'has' : ''}">${t === 'L' ? 'Letter' : l.en}</button>`).join('')}</div>`).join('')}</div>` : '<p>Recording works in the installed app or on its own website, not in this preview.</p>'}</div>
  <div class="sheet"><h2>What the stars mean</h2><p>One for hearing the letter, one for tracing it, one for getting it right in a game.</p><button class="btn alt" id="reset">Clear all stars</button></div></div>`;
  $('#test').onclick = () => say([{ text: 'ನಮಸ್ಕಾರ' }]);
  $('#reset').onclick = e => { if (e.target.dataset.sure) { done = {}; try { localStorage.removeItem(KEY); } catch {} e.target.textContent = 'Stars cleared'; delete e.target.dataset.sure; } else { e.target.dataset.sure = 1; e.target.textContent = 'Tap again to clear every star'; } };
  $$('.rec button').forEach(b => b.onclick = async () => {
    if (rec) { const same = rec.b === b; rec.m.stop(); if (same) return; await new Promise(r => setTimeout(r, 200)); }
    hush();
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: true }), m = new MediaRecorder(st), bits = [];
      rec = { m, b }; b.classList.add('live'); $('#recMsg').textContent = 'Recording. Tap the red button to stop.';
      m.ondataavailable = e => bits.push(e.data);
      m.onstop = async () => { clearTimeout(cap); st.getTracks().forEach(t => t.stop()); rec = null; const clip = new Blob(bits, { type: m.mimeType }); await saveClip(b.dataset.k, clip); b.classList.remove('live'); b.classList.add('has'); if (b.isConnected) { $('#recMsg').textContent = 'Saved.'; playClip(clip); } };
      m.start(); const cap = setTimeout(() => m.state === 'recording' && m.stop(), 6000);
    } catch { $('#recMsg').textContent = 'The microphone is blocked. Allow it for this app in your browser settings, then try again.'; }
  });
}

/* ---------- routing, so the phone’s back button works ---------- */
const PAGES = { learn, play, mix, grownups };
let shown = '', pos = 0;
const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };
function route() {
  hush(); if (rec) rec.m.stop();
  const h = location.hash.slice(1), m = h.match(/^letter-(\d+)$/), i = m && +m[1] - 1;
  if (m && LETTERS[i]) { if (shown === 'learn' && card.hidden) pos = scrollY; if (!shown) { learn(); shown = 'learn'; } letter(i); return; }
  const back = !card.hidden, p = PAGES[h] ? h : 'learn';
  card.hidden = true; card.innerHTML = ''; document.body.style.overflow = '';
  PAGES[p](); shown = p; scrollTo(0, back && p === 'learn' ? pos : 0);
  $$('nav button').forEach(b => b.dataset.go === p ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
}
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-go],#install'); if (!b) return;
  if (b.id === 'install') { installer?.prompt(); installer = null; b.hidden = true; } else go(b.dataset.go);
});
addEventListener('keydown', e => { if (card.hidden) return; if (e.key === 'Escape') go('learn'); if (e.key === 'ArrowRight') $('#next')?.click(); if (e.key === 'ArrowLeft') $('#prev')?.click(); });
addEventListener('hashchange', route);
route();
if (!embedded && 'serviceWorker' in navigator && /^http/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
}
