(function () {
  const { THEMES, PALETTES, LEVELS, build } = window.SCENE;
  const $ = id => document.getElementById(id);
  const PAPERS = { A4: [210, 297], B4: [257, 364], A3: [297, 420], B5: [182, 257], '8절': [272, 394] };
  const KEY = 'coop-coloring-v2';
  const state = Object.assign(
    { theme: 'christmas', level: 2, paper: 'A4', orient: 'l', cols: 5, rows: 4, people: 20, view: 2, palette: 2, seed: 0, grid: true, guide: true, sample: false, names: '', only: '', title: null, sub: null, ui: '' },
    (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
  const MINE = { id: 'upload', emoji: '📷', name: '내 그림', title: '', sub: '' };
  const mine = () => state.theme === 'upload';
  const theme = () => mine() ? MINE : THEMES.find(t => t.id === state.theme) || THEMES[0];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { } };
  const clamp = (v, a, b, d) => Number.isFinite(+v) && v !== '' ? Math.max(a, Math.min(b, Math.round(+v))) : d;

  // 종이 한 장에서 그림이 차지하는 크기: 좌우 8mm, 위 6mm, 아래 12mm(번호·이름) 여백
  function size() {
    let [pw, ph] = PAPERS[state.paper];
    if (state.orient === 'l') [pw, ph] = [ph, pw];
    const tw = pw - 16, th = ph - 18;
    return { pw, ph, tw, th, w: tw * state.cols, h: th * state.rows };
  }
  function scene(color, palette) {
    const s = size();
    if (mine()) return UPLOAD.scene({ aspect: s.w / s.h, line: !color && state.upMode !== 'orig', level: state.upLevel || 2, fill: state.upFill });
    const a = build({ theme: state.theme, level: state.level, aspect: s.w / s.h, heightMm: s.h, color, palette, title: state.title ?? theme().title, sub: state.sub ?? theme().sub, seed: state.seed });
    if (!color && state.zen) a.body = ZEN.apply(a.body, a.W, a.H, a.H / s.h, state.zen);
    return a;
  }
  const svg = (a, extra = '', attrs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${a.W} ${a.H}" ${attrs}>${a.body}${extra}</svg>`;

  function gridLines(a) {
    let g = '';
    const cw = a.W / state.cols, ch = a.H / state.rows, r = Math.min(26, ch * .12);
    for (let y = 0; y < state.rows; y++) for (let x = 0; x < state.cols; x++) {
      g += `<rect x="${x * cw}" y="${y * ch}" width="${cw}" height="${ch}" fill="none" stroke="#e5383b" stroke-width="2.5" stroke-dasharray="10 8"/>` +
        `<circle cx="${x * cw + r + 6}" cy="${y * ch + r + 6}" r="${r}" fill="#e5383b"/>` +
        `<text x="${x * cw + r + 6}" y="${y * ch + r + 6 + r * .4}" font-size="${r * 1.15}" font-family="Arial" font-weight="bold" fill="#fff" text-anchor="middle">${y * state.cols + x + 1}</text>`;
    }
    return g;
  }

  function chips(box, items, current, pick) {
    box.innerHTML = '';
    items.forEach(([value, label]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = label;
      b.setAttribute('aria-pressed', value === current);
      b.onclick = () => pick(value);
      box.appendChild(b);
    });
  }

  // 마니또 나눔 앱과 같은 색 테마
  const UI = [['', '기본', ['#fff8ef', '#ff6b6b', '#4d9de0', '#eadfce']], ['spring', '봄소풍', ['#FBF8CC', '#FDE4CF', '#FFCFD2', '#CFBAF0']], ['summer', '여름 과일', ['#E65747', '#F5C46B', '#FAEB95', '#90DCCA']], ['forest', '초록 숲', ['#457A4C', '#64B37C', '#93D486', '#DCEFC4']], ['sea', '시원한 바다', ['#F0EFE0', '#83D7EA', '#4688BD', '#304B8E']], ['sunset', '노을 주황', ['#FF933E', '#FFCB56', '#FFE9A9', '#73A5CA']], ['ocean', '깊은 바다', ['#0B2D72', '#0992C2', '#0AC4E0', '#F6E7BC']]];
  function applyUi() {
    if (!UI.some(t => t[0] === state.ui)) state.ui = '';
    if (state.ui) document.documentElement.dataset.theme = state.ui;
    else delete document.documentElement.dataset.theme;
    $('uiThemes').innerHTML = '';
    UI.forEach(([key, label, colors]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.setAttribute('aria-pressed', key === state.ui);
      b.innerHTML = `<span>${colors.map(c => `<i style="background:${c}"></i>`).join('')}</span>${label}`;
      b.onclick = () => { state.ui = key; applyUi(); save(); };
      $('uiThemes').appendChild(b);
    });
  }

  function render() {
    state.cols = clamp(state.cols, 1, 10, 5); state.rows = clamp(state.rows, 1, 10, 4);
    chips($('themes'), [MINE, ...THEMES].map(t => [t.id, `${t.emoji} ${t.name}`]), state.theme, v => { state.theme = v; state.title = state.sub = null; state.seed = 0; render(); });
    chips($('levels'), Object.entries(LEVELS).map(([k, l]) => [+k, l.name]), state.level, v => { state.level = v; render(); });
    $('upBox').hidden = !mine();
    $('upMode').value = state.upMode || 'line'; $('upLevel').value = state.upLevel || 2; $('upFill').checked = !!state.upFill;
    ['title', 'sub', 'shuffle'].forEach(k => { $(k).disabled = mine(); });
    $('thumbs').closest('.card').hidden = mine();
    chips($('views'), mine() ? [[-1, '✏️ 인쇄될 도안'], [state.palette, '🖼️ 원본 보기']] : [[-1, '✏️ 색칠 도안'], ...PALETTES.map((p, i) => [i, p.name])], state.view, v => { state.view = v; if (v >= 0) state.palette = v; render(); });
    chips($('zens'), [[0, '없음'], [1, '숭덩숭덩'], [2, '쉬움'], [3, '보통'], [4, '어려움']], state.zen || 0, v => { state.zen = v; if (v) state.view = -1; render(); });
    $('zenBox').hidden = mine();
    $('title').value = state.title ?? theme().title;
    $('sub').value = state.sub ?? theme().sub;
    ['paper', 'orient', 'people', 'cols', 'rows', 'names', 'only'].forEach(k => { $(k).value = state[k]; });
    ['grid', 'guide', 'sample'].forEach(k => { $(k).checked = state[k]; });
    preview();
  }

  function preview() {
    const s = size(), n = state.cols * state.rows;
    const a = scene(state.view >= 0, state.palette);
    $('stage').innerHTML = svg(a, state.grid ? gridLines(a) : '');
    $('thumbs').innerHTML = '';
    if (!mine()) PALETTES.forEach((p, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.setAttribute('aria-pressed', state.view === i);
      b.innerHTML = svg(scene(true, i)) + p.name;
      b.onclick = () => { state.view = state.palette = i; render(); $('stage').scrollIntoView({ behavior: 'smooth', block: 'center' }); };
      $('thumbs').appendChild(b);
    });
    const diff = n - state.people;
    $('info').textContent = `${state.paper} ${n}장 · 완성 크기 약 ${Math.round(s.w / 10)} × ${Math.round(s.h / 10)}cm` +
      (diff > 0 ? ` · ${diff}장이 남아요 (빨리 끝낸 아이에게)` : diff < 0 ? ` · ${-diff}명이 모자라요 (짝 활동 추천)` : ' · 한 명에 한 장!');
    showRecs();
    save();
  }

  // 추천: 인원에 딱 맞으면서 완성 그림의 모양이 좋은 칸·줄·종이 방향을 고른다
  const TALL = ['children', 'buddha', 'memorial', 'hangeul'];   // 주인공이 세로로 긴 주제
  const bannerRatio = () => mine() && UPLOAD.ratio() ? UPLOAD.ratio() : TALL.includes(state.theme) ? 1.35 : 1.65;

  function options(people) {
    const list = [];
    let [pw, ph] = PAPERS[state.paper];
    for (const orient of ['l', 'p']) {
      const tw = (orient === 'l' ? ph : pw) - 16, th = (orient === 'l' ? pw : ph) - 18;
      for (let c = 1; c <= 10; c++) for (let r = 1; r <= 10; r++) {
        const n = c * r;
        if (n < people || n > people + 6 || (people >= 4 && (c < 2 || r < 2))) continue;
        list.push({ c, r, n, orient, w: c * tw, h: r * th, ratio: c * tw / (r * th) });
      }
    }
    return list;
  }

  function recommend() {
    const people = state.people, all = options(people);
    const score = (o, target) => Math.abs(Math.log(o.ratio / target)) + (o.n - people) * .12 + (o.orient === 'p' ? .15 : 0);
    const picks = [];
    const add = (tag, why, target, filter) => {
      const best = all.filter(o => filter(o) && !picks.some(p => p.c === o.c && p.r === o.r && p.orient === o.orient))
        .sort((a, b) => score(a, target) - score(b, target))[0];
      if (best) picks.push({ ...best, tag, why });
    };
    add('⭐ 가장 추천', '게시판에 걸기 좋은 가로 그림', bannerRatio(), () => true);
    const other = picks[0] && picks[0].orient === 'l' ? 'p' : 'l';
    add(other === 'p' ? '📄 종이를 세로로' : '📄 종이를 가로로', '같은 인원, 다른 모양', bannerRatio(), o => o.orient === other);
    add('🚪 문·기둥용', '위아래로 긴 그림', .72, o => o.ratio < .95);
    return picks;
  }

  const left = d => d > 0 ? `${d}장 남음` : '한 명에 한 장';
  function apply(o) { state.cols = o.c; state.rows = o.r; state.orient = o.orient; render(); }

  function showRecs() {
    const box = $('recs');
    box.innerHTML = '';
    recommend().forEach(o => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-pressed', o.c === state.cols && o.r === state.rows && o.orient === state.orient);
      const mw = o.ratio >= 1 ? 68 : Math.round(68 * o.ratio), mh = o.ratio >= 1 ? Math.round(68 / o.ratio) : 68;
      b.innerHTML = `<span class="mini" style="width:${mw}px;height:${mh}px;grid-template-columns:repeat(${o.c},1fr)">${'<i></i>'.repeat(o.n)}</span>` +
        `<span class="txt"><b>${o.tag}</b><br>${state.paper} ${o.orient === 'l' ? '가로' : '세로'} · ${o.c}칸 × ${o.r}줄 = ${o.n}장<br>` +
        `<small>${Math.round(o.w / 10)} × ${Math.round(o.h / 10)}cm · ${left(o.n - state.people)} · ${o.why}</small></span>`;
      b.onclick = () => apply(o);
      box.appendChild(b);
    });
  }

  function autoSplit() {
    state.people = clamp($('people').value, 2, 60, 20);
    const best = recommend()[0];
    if (best) apply(best);
  }

  function selected(n) {
    const t = state.only.trim();
    if (!t) return Array.from({ length: n }, (_, i) => i + 1);
    const set = new Set();
    t.split(/[,\s]+/).forEach(part => {
      const m = part.match(/^(\d+)(?:[-~](\d+))?$/);
      if (m) for (let i = +m[1]; i <= +(m[2] || m[1]) && i <= n; i++) if (i >= 1) set.add(i);
    });
    return [...set].sort((a, b) => a - b);
  }
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

  function fullPage(a, s, title, note) {
    const k = Math.min((s.pw - 20) / a.W, (s.ph - (note.grid ? 95 : 40)) / a.H);
    return `<h3>${title}</h3>` + svg(a, note.grid ? gridLines(a) : '', `class="guide" width="${a.W * k}mm" height="${a.H * k}mm"`) + `<p>${note.text}</p>` + (note.grid ? $('howpic').innerHTML : '');
  }

  function doPrint(colorOnly) {
    const s = size(), n = state.cols * state.rows, pages = [];
    const name = `${theme().name} 협동화`;
    if (colorOnly) {
      pages.push(fullPage(scene(true, state.palette), s, `${name} · 완성 예시`, { text: PALETTES[state.palette].name }));
    } else {
      const list = selected(n);
      if (!list.length) { alert(`1부터 ${n} 사이의 번호를 적어 주세요.`); return; }
      if (state.guide && !state.only.trim()) pages.push(fullPage(scene(false), s, `${name} · 붙이는 순서`, { grid: true, text: `① 색칠하고 뒷면에 번호 쓰기 ② 왼쪽·위쪽 여백만 회색 선 따라 자르기 (첫 줄 위, 첫 칸 왼쪽은 그대로) ③ 번호 순서대로 앞 종이 여백 위에 겹쳐 붙이기 · 완성 약 ${Math.round(s.w / 10)} × ${Math.round(s.h / 10)}cm` }));
      if (state.sample) pages.push(fullPage(scene(true, state.palette), s, `${name} · 색칠 예시`, { text: '색은 자유롭게! 여러 장에 걸친 하늘·땅 색만 미리 정해요.' }));
      const a = scene(false), names = state.names.split('\n').map(x => x.trim()).filter(Boolean);
      const cw = a.W / state.cols, ch = a.H / state.rows;
      list.forEach(i => {
        const x = (i - 1) % state.cols, y = Math.floor((i - 1) / state.cols);
        pages.push(`<svg class="tile" xmlns="http://www.w3.org/2000/svg" viewBox="${x * cw} ${y * ch} ${cw} ${ch}" width="${s.tw}mm" height="${s.th}mm" preserveAspectRatio="none">${a.body}</svg>` +
          (x ? '<div class="cut-l"><span>✂ 자르기</span></div>' : '') +
          (y ? '<div class="cut-t"><span>✂ 여기를 자르기</span></div>' : '') +
          `<div class="tag"><b>${i}번</b> 이름: ${names[i - 1] ? esc(names[i - 1]) : '______________'} <small>(${y + 1}줄 ${x + 1}칸)</small></div>`);
      });
    }
    $('page').textContent = `@page{size:${s.pw}mm ${s.ph}mm;margin:0}@media print{html,body{margin:0}.sheet{width:${s.pw}mm;height:${s.ph - .3}mm}}`;
    $('print').innerHTML = pages.map(p => `<section class="sheet">${p}</section>`).join('');
    document.fonts.ready.then(() => setTimeout(() => window.print(), 400));
  }

  function savePng() {
    const a = scene(true, state.palette), k = 2000 / Math.max(a.W, a.H);
    const url = URL.createObjectURL(new Blob([svg(a, '', `width="${a.W * k}" height="${a.H * k}"`)], { type: 'image/svg+xml' }));
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.width; c.height = img.height;
      c.getContext('2d').drawImage(img, 0, 0);
      URL.revokeObjectURL(url);
      const link = document.createElement('a');
      link.download = `${theme().name}_협동화_완성.png`;
      link.href = c.toDataURL('image/png');
      link.click();
    };
    img.src = url;
  }

  $('paper').innerHTML = Object.keys(PAPERS).map(p => `<option>${p}</option>`).join('');
  ['paper', 'orient'].forEach(k => $(k).onchange = e => { state[k] = e.target.value; render(); });
  ['cols', 'rows'].forEach(k => $(k).onchange = e => { state[k] = clamp(e.target.value, 1, 10, state[k]); render(); });
  $('people').oninput = e => { if (+e.target.value >= 2 && +e.target.value <= 60) { state.people = Math.round(+e.target.value); showRecs(); save(); } };
  $('people').onchange = () => autoSplit();
  ['title', 'sub'].forEach(k => $(k).onchange = e => { state[k] = e.target.value; preview(); });
  ['names', 'only'].forEach(k => $(k).oninput = e => { state[k] = e.target.value; save(); });
  ['grid', 'guide', 'sample'].forEach(k => $(k).onchange = e => { state[k] = e.target.checked; preview(); });
  $('auto').onclick = autoSplit;
  $('shuffle').onclick = () => { state.seed = (state.seed + 1) % 50; preview(); };
  $('printBtn').onclick = () => doPrint(false);
  $('printColor').onclick = () => doPrint(true);
  $('save').onclick = savePng;

  window.APP = { state, render, scene, svg, doPrint };   // 점검용
  $('gear').onclick = () => $('settings').showModal();
  $('closeSettings').onclick = () => $('settings').close();
  $('settings').onclick = e => { if (e.target === $('settings')) $('settings').close(); };
  $('howBtn').onclick = () => $('howDlg').showModal();
  $('closeHow').onclick = () => $('howDlg').close();
  $('howDlg').onclick = e => { if (e.target === $('howDlg')) $('howDlg').close(); };
  // 다 붙이면: 20장(지금 나눈 수)이 번호대로 하나씩 날아와 붙는다
  let source = 'vintage', doneTimer;
  function puzzle() {
    const s = size(), box = $('puzzle'), c = state.cols, r = state.rows;
    const vintage = source === 'vintage';
    const a = vintage ? { W: 1405, H: 776, body: '<image href="vintage.jpg" width="1405" height="776"/>' } : scene(true, state.palette);
    const ratio = a.W / a.H, w = Math.min(innerWidth * .88, innerHeight * .52 * ratio);
    box.className = '';
    box.style.cssText = `width:${w}px;height:${w / ratio}px;grid-template-columns:repeat(${c},1fr);grid-template-rows:repeat(${r},1fr)`;
    const cw = a.W / c, ch = a.H / r;
    box.innerHTML = Array.from({ length: c * r }, (_, i) =>
      `<svg viewBox="${(i % c) * cw} ${Math.floor(i / c) * ch} ${cw} ${ch}" preserveAspectRatio="none">${a.body}</svg>`).join('');
    const step = Math.min(350, 6000 / (c * r));
    [...box.children].forEach((t, i) => t.animate(
      [{ opacity: 0, transform: `translate(${(i % 2 ? 1 : -1) * 120}px, ${-80 - (i % 3) * 40}px) rotate(${(i % 2 ? 1 : -1) * 25}deg) scale(1.3)` }, { opacity: 1, transform: 'none' }],
      { duration: 600, delay: i * step, easing: 'cubic-bezier(.2,.8,.3,1.2)', fill: 'both' }));
    $('doneMsg').textContent = `${c * r}장이 한 장씩 붙어요…`;
    clearTimeout(doneTimer);
    doneTimer = setTimeout(() => { box.classList.add('done'); $('doneMsg').textContent = '🎉 짠! 우리 반 협동화 완성!';
      doneTimer = setTimeout(puzzle, 4000);   // 4초 보여 주고 처음부터 다시
    }, c * r * step + 700);
    $('srcVintage').setAttribute('aria-pressed', vintage);
    $('srcNow').setAttribute('aria-pressed', !vintage);
  }
  function tab(done) {
    $('cutPane').hidden = done; $('donePane').hidden = !done;
    $('tabCut').setAttribute('aria-pressed', !done); $('tabDone').setAttribute('aria-pressed', done);
    if (done) puzzle(); else clearTimeout(doneTimer);
  }
  $('tabCut').onclick = () => tab(false);
  $('tabDone').onclick = () => tab(true);
  $('replay').onclick = puzzle;
  $('srcVintage').onclick = () => { source = 'vintage'; puzzle(); };
  $('srcNow').onclick = () => { source = 'now'; puzzle(); };
  // 우리 그림 예시, 옆으로, 아래로. 옆·아래는 번갈아 보여 주고, 숨겼다 보이면 처음부터 다시 움직인다
  let dirTimer, grid = null, mode_ = 'ex';
  const showDir = mode => {
    mode_ = mode;
    clearTimeout(dirTimer);
    for (const [key, id] of [['ex', 'Ex'], ['h', 'H'], ['v', 'V']]) {
      $('anim' + id).toggleAttribute('hidden', key !== (mode === 'all' ? 'ex' : mode));
      $('dir' + id).setAttribute('aria-pressed', key === mode);
    }
    $('dirAll').setAttribute('aria-pressed', mode === 'all');
    // 예시 그림은 몇 장인지 먼저 물어보고 재생한다
    const ask = (mode === 'ex' || mode === 'all') && !grid;
    $('askBox').hidden = !ask;
    if (ask) { $('animEx').toggleAttribute('hidden', true); CutDemo.stop(); }
    else if (mode === 'ex' || mode === 'all') CutDemo.start($('animEx'), 'vintage.jpg', mode === 'all', ...grid);
    else { CutDemo.stop(); dirTimer = setTimeout(() => showDir(mode === 'h' ? 'v' : 'h'), 8000); }
  };
  $('dirEx').addEventListener('click', () => { grid = null; showDir('ex'); });
  $('askBox').addEventListener('click', e => {
    const b = e.target.closest('[data-grid]');
    if (b) { grid = b.dataset.grid.split('x').map(Number); showDir(mode_); }
  });
  $('dirAll').addEventListener('click', () => showDir('all'));
  $('dirH').addEventListener('click', () => showDir('h'));
  $('dirV').addEventListener('click', () => showDir('v'));
  const openHow = () => { source = state.theme === 'christmas' ? 'vintage' : 'now'; tab(false); grid = null; showDir('ex'); };
  $('howBtn').addEventListener('click', openHow);
  $('vintageCut').onclick = () => { $('howDlg').showModal(); openHow(); };
  $('howDlg').addEventListener('close', () => { clearTimeout(dirTimer); clearTimeout(doneTimer); CutDemo.stop(); });
  $('vintageBtn').onclick = () => $('bigDlg').showModal();
  $('closeBig').onclick = () => $('bigDlg').close();
  $('bigDlg').onclick = e => { if (e.target !== $('bigDlg').querySelector('img')) $('bigDlg').close(); };
  $('upFile').onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;
    try { await UPLOAD.fromFile(file); } catch { alert('이 그림은 열 수 없어요. JPG나 PNG 파일을 골라 주세요.'); return; }
    e.target.value = '';
    state.view = -1;
    autoSplit();   // 그림 모양에 맞는 나누기를 바로 적용
  };
  $('upMode').onchange = e => { state.upMode = e.target.value; render(); };
  $('upLevel').onchange = e => { state.upLevel = +e.target.value; render(); };
  $('upFill').onchange = e => { state.upFill = e.target.checked; render(); };
  applyUi();
  render();
  document.fonts.ready.then(preview);
  UPLOAD.ready.then(() => { if (mine()) render(); });
})();
