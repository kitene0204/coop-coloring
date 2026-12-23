(function () {
  const $ = id => document.getElementById(id);
  const KEY = 'coop-letter';
  const DEFAULT = {
    kind: 'one', deco: 'flower', rule: 'line', copies: '1', title: '고마운 마음을 담아', mtitle: '마니또 미션 리스트',
    missions: '발표할 때 크게 박수 치기\n먼저 반갑게 인사하기\n좋은 말 한마디 적어 주기\n작은 도움 몰래 주기\n칭찬할 점 3가지 편지로 쓰기', font: 'GmarketSansMedium',
  };
  let state = { ...DEFAULT };
  try { Object.assign(state, JSON.parse(localStorage.getItem(KEY))); } catch { }
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const ctx = document.createElement('canvas').getContext('2d');
  const width = (s, size) => { ctx.font = `100px "${state.font}", "Malgun Gothic"`; return ctx.measureText(s).width * size / 100; };
  const text = (s, x, y, size, anchor = 'middle', color = '#2f2a3a') =>
    `<text x="${x}" y="${y}" font-size="${size}" font-family="'${state.font}','Malgun Gothic'" text-anchor="${anchor}" fill="${color}">${esc(s)}</text>`;
  const heading = (s, x, y, w, size) => text(s, x, y, Math.min(size, size * w / (width(s, size) || 1)));

  // 긴 글은 칸 너비에 맞춰 여러 줄로
  function wrap(s, size, max) {
    const out = [''];
    for (const word of s.split(' ')) {
      const next = out[out.length - 1] ? `${out[out.length - 1]} ${word}` : word;
      if (width(next, size) <= max) { out[out.length - 1] = next; continue; }
      if (out[out.length - 1]) out.push('');
      for (const ch of word) {
        if (width(out[out.length - 1] + ch, size) > max) out.push('');
        out[out.length - 1] += ch;
      }
    }
    return out;
  }

  // 가장자리 꾸밈과 흰 종이판
  function frame(x, y, w, h) {
    const BG = window.MOTIFS[state.deco];
    if (!BG) return `<rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" rx="6" fill="none" stroke="#555" stroke-width=".5"/>`;
    const [base, colors, shape] = BG, r = 5.5;
    let g = `<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" rx="7" fill="${base}"/>`;
    const nx = Math.round((w - 8) / 17), ny = Math.round((h - 8) / 17), pts = [];
    for (let i = 0; i < nx; i++) { const px = x + 4 + (i + .5) * (w - 8) / nx; pts.push([px, y + 10.5], [px, y + h - 10.5]); }
    for (let j = 1; j < ny - 1; j++) { const py = y + 4 + (j + .5) * (h - 8) / ny; pts.push([x + 10.5, py], [x + w - 10.5, py]); }
    pts.forEach(([px, py], i) => { g += `<g transform="translate(${px},${py}) rotate(${(i % 3 - 1) * 14})">${shape(r * (i % 2 ? .7 : 1), colors[i % colors.length])}</g>`; });
    return g + `<rect x="${x + 17}" y="${y + 17}" width="${w - 34}" height="${h - 34}" rx="5" fill="#fff"/>`;
  }

  function lines(x, y, w, h) {
    if (state.rule === 'none') return '';
    let g = '';
    for (let ly = y + 11; ly <= y + h; ly += 11) g += `<path d="M${x},${ly}h${w}" stroke="#bbb" stroke-width=".35" ${state.rule === 'dot' ? 'stroke-dasharray="1.2 1.6"' : ''}/>`;
    return g;
  }

  function letter(x, y, w, h) {
    return frame(x, y, w, h) +
      heading(state.title, x + w / 2, y + 36, w - 48, 13) +
      text('에게', x + w - 26, y + 50, 7, 'end') + `<path d="M${x + w - 80},${y + 51}h43" stroke="#777" stroke-width=".4"/>` +
      lines(x + 25, y + 56, w - 50, h - 100) +
      text('가', x + w - 26, y + h - 27, 7, 'end') + `<path d="M${x + w - 80},${y + h - 26}h45" stroke="#777" stroke-width=".4"/>`;
  }

  // 선물 꼬리표 모양 안에 미션을 적는다
  function missions(x, y, w, h) {
    const items = state.missions.split('\n').map(s => s.trim()).filter(Boolean);
    const tx = x + 24, ty = y + 50, tw = w - 48, th = h - 74;
    let size = 8.5, rows;
    for (; size > 3.5; size -= .5) {
      rows = items.map(s => wrap(s, size, tw - 24));
      if (rows.reduce((a, r) => a + r.length * size * 1.35 + size, 0) <= th - 26) break;
    }
    let cy = ty + 26, body = '';
    (rows || []).forEach(r => {
      body += `<rect x="${tx + 7}" y="${cy - size * .75}" width="${size * .7}" height="${size * .7}" rx="1" fill="#fff" stroke="#555" stroke-width=".4"/>`;
      r.forEach(line => { body += text(line, tx + 17, cy, size, 'start'); cy += size * 1.35; });
      cy += size;
    });
    return frame(x, y, w, h) + heading(state.mtitle, x + w / 2, y + 36, w - 48, 12) +
      `<path d="M${tx + 14},${ty}H${tx + tw - 14}L${tx + tw},${ty + 14}V${ty + th}H${tx}V${ty + 14}Z" fill="#fff6d6" stroke="#c9a94a" stroke-width=".6"/>` +
      `<circle cx="${tx + tw / 2}" cy="${ty + 8}" r="3.2" fill="#fff" stroke="#c9a94a" stroke-width=".6"/>` + body;
  }

  function sheet() {
    const land = state.kind !== 'one', [pw, ph] = land ? [297, 210] : [210, 297], half = pw / 2;
    const body = state.kind === 'one' ? letter(0, 0, pw, ph)
      : (state.kind === 'two' ? letter(0, 0, half, ph) : missions(0, 0, half, ph)) + letter(half, 0, half, ph) +
        `<path d="M${half},0V${ph}" stroke="#999" stroke-width=".3" stroke-dasharray="3 2"/>`;
    return { pw, ph, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pw} ${ph}" width="${pw}mm" height="${ph - .3}mm">${body}</svg>` };
  }

  const copies = () => Math.max(1, Math.min(60, Math.round(+state.copies) || 1));
  function render() {
    $('manitoBox').hidden = state.kind !== 'manito';
    $('preview').innerHTML = sheet().svg;
    $('info').textContent = `A4 ${state.kind === 'one' ? '세로' : '가로'} ${copies()}장`;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { }
  }
  const fontReady = () => document.fonts.load(`100px "${state.font}"`, state.title + state.mtitle + state.missions + '에게가').catch(() => { });
  const update = () => fontReady().then(render);

  function fillPrint() {
    const s = sheet();
    $('page').textContent = `@page{size:${s.pw}mm ${s.ph}mm;margin:0}@media print{html,body{margin:0}}`;
    $('print').innerHTML = `<section class="sheet">${s.svg}</section>`.repeat(copies());
  }

  ['kind', 'deco', 'rule', 'copies', 'title', 'mtitle', 'missions', 'font'].forEach(k => {
    const el = $(k);
    el.value = state[k];
    el.addEventListener('input', () => { state[k] = el.value; update(); });
  });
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
