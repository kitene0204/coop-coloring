(function () {
  const $ = id => document.getElementById(id);
  const KEY = 'coop-class';   // 이름과 생일은 이 브라우저에만 저장한다
  const read = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };
  const DEFAULT = {
    tab: 'role', klass: '', names: read('coop-nametag').names || '',
    roles: ['칠판 정리', '창문 열고 닫기', '전등·냉난방 끄기', '우유 당번', '신발장 정리', '사물함 위 정리', '분리수거', '교실 쓸기 (앞)', '교실 쓸기 (뒤)', '교실 닦기', '책상 줄 맞추기', '학급문고 정리', '식물 물 주기', '알림장 도우미', '준비물 나눔이', '복도 정리', '급식 도우미', '청소도구함 정리', '컴퓨터·TV 도우미'].join('\n'),
    times: '국어 수학 국어 사회 수학\n수학 영어 과학 국어 음악\n사회 체육 수학 영어 국어\n과학 국어 미술 수학 체육\n영어 음악 미술 과학 창체\n도덕 실과 체육 동아리 창체',
    births: '', checks: true, cols: '6', pair: true, flip: false, seats: [], shift: 0, size: 'A4', tone: 'pastel', font: 'CookieRun',
  };
  let state = { ...DEFAULT, ...read(KEY) };
  const TONES = {
    pastel: { bg: '#fdf3fb', head: '#8a6fc0', cells: ['#ffe3ec', '#e3f1ff', '#e6f7e1', '#fff3cf', '#efe5ff'] },
    warm: { bg: '#fff8e1', head: '#d9822b', cells: ['#ffeeb5', '#ffe0c2', '#fff6d8', '#ffd9d0', '#fdf0c8'] },
    green: { bg: '#f1f8ec', head: '#3f7d4e', cells: ['#d9eecd', '#eef7e4', '#c9e8d8', '#f4f2cc', '#dcefe9'] },
    plain: { bg: '#fff', head: '#444', cells: ['#fff'] },
  };
  const tone = () => TONES[state.tone] || TONES.pastel;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const ctx = document.createElement('canvas').getContext('2d');
  // 칸 안에 들어가는 글자 크기로 가운데 쓴다
  function text(s, cx, cy, maxW, maxH, color = '#2b2533') {
    ctx.font = `100px "${state.font}", "Malgun Gothic"`;
    const size = Math.min(maxH, maxW / (ctx.measureText(s).width / 100 || 1));
    return `<text x="${cx}" y="${cy}" font-size="${size}" font-family="'${state.font}','Malgun Gothic'" text-anchor="middle" dominant-baseline="central" fill="${color}">${esc(s)}</text>`;
  }
  const rect = (x, y, w, h, fill, r = 2, stroke = '#9a93a6') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width=".4"/>`;

  const lines = s => String(s).split('\n').map(x => x.trim()).filter(Boolean);
  const people = () => lines(state.names).map(l => { const m = l.match(/^(\d+)(?:번)?[\s.,)]+(.+)$/); return m ? m[2].trim() : l; }).filter(n => !/^(번호|이름|성명)/.test(n));
  const title = name => `${state.klass.trim() ? `${state.klass.trim()} ` : ''}${name}`;

  // 제목 띠와 바탕. 그림은 가로 297 × 세로 210 (세로면 반대) 좌표에 그린다
  const frame = (W, H, name) => rect(4, 4, W - 8, H - 8, tone().bg, 6, state.tone === 'plain' ? '#999' : 'none') +
    rect(W * .2, 9, W * .6, 20, tone().head, 10, 'none') + text(title(name), W / 2, 19, W * .54, 13, '#fff');

  const sample = ['김하늘', '이바다', '박별', '최솔', '정나래', '윤가람', '한빛나', '오새론'];
  const roster = () => people().length ? people() : sample;

  const VIEWS = {
    role() {
      const names = roster(), roles = lines(state.roles), n = Math.max(names.length, roles.length);
      const W = 210, H = 297, two = n > 24, per = two ? Math.ceil(n / 2) : n;
      let g = frame(W, H, '1인 1역');
      const tw = two ? 96 : 190, rh = Math.min(13, (H - 52) / (per + 1));
      const cols = [['번호', .1], ['역할', state.checks ? .36 : .6], ['이름', state.checks ? .24 : .3]];
      if (state.checks) '월화수목금'.split('').forEach(d => cols.push([d, .06]));
      for (let c = 0; c < (two ? 2 : 1); c++) {
        let x = 10 + c * (tw - 2 + 0);
        if (two) x = 7 + c * 100;
        const y0 = 36;
        let cx = x;
        cols.forEach(([label, f]) => { g += rect(cx, y0, tw * f, rh, tone().head, 0) + text(label, cx + tw * f / 2, y0 + rh / 2, tw * f - 2, rh * .6, '#fff'); cx += tw * f; });
        for (let i = c * per; i < Math.min(n, (c + 1) * per); i++) {
          const y = y0 + rh * (i - c * per + 1), role = roles.length ? roles[(i + (+state.shift || 0)) % n] || '' : '';
          const cells = [String(i + 1), role, names[i] || ''];
          let px = x;
          cols.forEach(([, f], k) => {
            g += rect(px, y, tw * f, rh, k === 1 ? tone().cells[i % tone().cells.length] : '#fff', 0) + (cells[k] ? text(cells[k], px + tw * f / 2, y + rh / 2, tw * f - 3, rh * .62) : '');
            px += tw * f;
          });
        }
      }
      return { W, H, g, note: `${names.length}명 · 역할 ${roles.length}개` };
    },
    time() {
      const rows = lines(state.times).slice(0, 8).map(l => l.split(/[\s,\t]+/)), W = 297, H = 210;
      const days = ['월', '화', '수', '목', '금'], x0 = 12, y0 = 36, first = 30, cw = (W - 24 - first) / 5, rh = Math.min(26, (H - y0 - 12 - 14) / Math.max(rows.length, 1));
      let g = frame(W, H, '시간표') + rect(x0, y0, first, 14, tone().head, 2);
      days.forEach((d, i) => { g += rect(x0 + first + i * cw, y0, cw, 14, tone().head) + text(d, x0 + first + i * cw + cw / 2, y0 + 7, cw, 9, '#fff'); });
      const subjects = [...new Set(rows.flat())];
      rows.forEach((row, r) => {
        const y = y0 + 14 + r * rh;
        g += rect(x0, y, first, rh, '#fff') + text(`${r + 1}교시`, x0 + first / 2, y + rh / 2, first - 4, 8);
        days.forEach((_, i) => {
          const s = row[i] || '', c = tone().cells[Math.max(0, subjects.indexOf(s)) % tone().cells.length];
          g += rect(x0 + first + i * cw, y, cw, rh, s ? c : '#fff') + (s ? text(s, x0 + first + i * cw + cw / 2, y + rh / 2, cw - 6, rh * .55) : '');
        });
      });
      return { W, H, g, note: `${rows.length}교시` };
    },
    seat() {
      const names = roster(), W = 297, H = 210, cols = Math.max(1, Math.min(10, +state.cols || 6));
      // 저장해 둔 섞은 순서가 인원과 맞지 않으면 번호 순서로
      const order = state.seats.length === names.length ? state.seats : names.map((_, i) => i);
      const rows = Math.ceil(names.length / cols), gap = 3, aisle = state.pair ? 9 : 0, pairs = Math.ceil(cols / 2);
      const cw = (W - 24 - (cols - 1) * gap - (state.pair ? (pairs - 1) * aisle : 0)) / cols;
      const ch = Math.min(30, (H - 66) / rows - gap);
      let g = frame(W, H, '자리 배치도');
      const boardY = state.flip ? H - 20 : 34;
      g += rect(W / 2 - 40, boardY, 80, 11, '#2f5d46', 2) + text('칠 판', W / 2, boardY + 5.5, 60, 7, '#fff');
      order.forEach((who, i) => {
        let c = i % cols, r = Math.floor(i / cols);
        if (state.flip) { c = cols - 1 - c; r = rows - 1 - r; }
        const x = 12 + c * (cw + gap) + (state.pair ? Math.floor(c / 2) * aisle : 0), y = (state.flip ? 36 : 51) + r * (ch + gap);
        g += rect(x, y, cw, ch, tone().cells[(state.pair ? Math.floor(c / 2) : c) % tone().cells.length], 3) + text(names[who], x + cw / 2, y + ch / 2, cw - 4, ch * .5);
      });
      return { W, H, g, note: `${names.length}명 · ${cols}칸 × ${rows}줄` };
    },
    birth() {
      const W = 297, H = 210, list = lines(state.births).map(l => { const m = l.match(/^(.*?)[\s,\t]+(\d{1,2})\s*[\/.\-월]\s*(\d{1,2})일?$/); return m ? { name: m[1].replace(/^\d+[\s.)]+/, ''), m: +m[2], d: +m[3] } : null; }).filter(x => x && x.m >= 1 && x.m <= 12);
      const show = list.length ? list : sample.map((name, i) => ({ name, m: (i * 5) % 12 + 1, d: i * 3 + 2 }));
      let g = frame(W, H, '생일 달력 🎂');
      const bw = (W - 24 - 3 * 4) / 4, bh = (H - 44 - 2 * 4) / 3;
      for (let m = 1; m <= 12; m++) {
        const x = 12 + ((m - 1) % 4) * (bw + 4), y = 34 + Math.floor((m - 1) / 4) * (bh + 4);
        const kids = show.filter(k => k.m === m).sort((a, b) => a.d - b.d);
        g += rect(x, y, bw, bh, tone().cells[(m - 1) % tone().cells.length], 4) + rect(x + bw * .25, y + 2, bw * .5, 9, tone().head, 4.5, 'none') + text(`${m}월`, x + bw / 2, y + 6.5, bw * .4, 6.5, '#fff');
        const lh = Math.min(7.5, (bh - 15) / Math.max(kids.length, 1));
        kids.forEach((k, i) => { g += text(`${k.d}일 ${k.name}`, x + bw / 2, y + 15 + i * lh, bw - 6, lh * .85); });
      }
      return { W, H, g, note: list.length ? `${list.length}명` : '아래는 견본이에요. 생일을 적어 주세요.' };
    },
  };

  function sheet() {
    const v = (VIEWS[state.tab] || VIEWS.role)();
    const k = state.size === 'A3' ? Math.SQRT2 : 1;
    const pw = Math.round(v.W * k), ph = Math.round(v.H * k);
    return { ...v, pw, ph, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${v.W} ${v.H}" width="${pw}mm" height="${ph - .5}mm">${v.g}</svg>` };
  }

  function render() {
    document.querySelectorAll('[data-for]').forEach(el => { el.hidden = !el.dataset.for.split(' ').includes(state.tab); });
    document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === state.tab));
    const s = sheet();
    $('preview').innerHTML = s.svg;
    const demo = (state.tab === 'role' || state.tab === 'seat') && !people().length;
    $('info').textContent = `${state.size} ${s.W > s.H ? '가로' : '세로'} 1장 · ${demo ? '아래는 견본 이름이에요. 명렬표를 넣어 주세요.' : s.note}`;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { }
  }
  const fontReady = () => document.fonts.load(`100px "${state.font}"`, state.names + state.roles + state.times + state.births + '월화수목금교시칠판').catch(() => { });
  const update = () => fontReady().then(render);

  function fillPrint() {
    const s = sheet();
    $('page').textContent = `@page{size:${s.pw}mm ${s.ph}mm;margin:0}@media print{html,body{margin:0}}`;
    $('print').innerHTML = `<section class="sheet">${s.svg}</section>`;
  }

  ['klass', 'names', 'roles', 'times', 'births', 'checks', 'cols', 'pair', 'flip', 'size', 'tone', 'font'].forEach(k => {
    const el = $(k), prop = el.type === 'checkbox' ? 'checked' : 'value';
    el[prop] = state[k];
    el.addEventListener('input', () => { state[k] = el[prop]; update(); });
  });
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { state.tab = b.dataset.tab; update(); });
  $('rotate').onclick = () => { const n = Math.max(roster().length, lines(state.roles).length); state.shift = ((+state.shift || 0) + 1) % n; update(); };
  $('shuffle').onclick = () => {
    const order = roster().map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    state.seats = order; update();
  };
  const step = d => {
    const f = $('font');
    f.selectedIndex = (f.selectedIndex + d + f.options.length) % f.options.length;
    state.font = f.value; update();
  };
  $('fprev').onclick = () => step(-1);
  $('fnext').onclick = () => step(1);
  $('go').onclick = () => fontReady().then(() => { render(); fillPrint(); window.print(); });
  window.addEventListener('beforeprint', fillPrint);
  update();
  window.addEventListener('load', update);
})();
