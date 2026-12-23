(function () {
  const $ = id => document.getElementById(id);
  const KEY = 'coop-nametag';   // 이름은 이 브라우저에만 저장한다
  const DEFAULT = { names: '', w: '90', h: '40', orient: 'p', label: '', num: true, line: true, font: 'BMJUA', bg: 'white' };
  let state = { ...DEFAULT };
  try { Object.assign(state, JSON.parse(localStorage.getItem(KEY))); } catch { }
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

  // "1  김하늘", "1. 김하늘", "김하늘" 모두 받는다. 번호가 없으면 줄 순서
  const people = () => state.names.split('\n').map(x => x.trim()).filter(Boolean)
    .map((line, i) => {
      const m = line.match(/^(\d+)(?:번)?[\s.,)]+(.+)$/);
      return m ? { no: +m[1], name: m[2].trim() } : { no: i + 1, name: line };
    })
    .filter(p => !/^(번호|이름|성명)/.test(p.name));

  function layout() {
    const [pw, ph] = state.orient === 'l' ? [297, 210] : [210, 297];
    const clamp = (v, max, d) => Math.max(10, Math.min(max, +v || d));
    const w = clamp(state.w, pw - 10, 90), h = clamp(state.h, ph - 10, 40);
    const cols = Math.floor((pw - 10) / w), rows = Math.floor((ph - 10) / h);
    return { pw, ph, w, h, cols, rows, per: cols * rows };
  }

  const ctx = document.createElement('canvas').getContext('2d');
  // 글자가 칸을 넘지 않는 가장 큰 크기(mm)
  function fit(text, maxW, maxH) {
    ctx.font = `100px "${state.font}", "Malgun Gothic"`;
    return Math.min(maxH, maxW / (ctx.measureText(text).width / 100 || 1));
  }
  const text = (s, x, y, size, color = '#111') =>
    `<text x="${x}" y="${y}" font-size="${size}" font-family="'${state.font}','Malgun Gothic'" text-anchor="middle" dominant-baseline="central" fill="${color}">${esc(s)}</text>`;

  // 예쁜 배경: 가장자리에 무늬를 두고 이름은 흰 판 위에 올린다. [바탕색, 무늬색들, 무늬]
  const star = (r, c) => `<path d="M${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; return `${(q * Math.cos(a)).toFixed(2)},${(q * Math.sin(a)).toFixed(2)}`; }).join('L')}Z" fill="${c}"/>`;
  const dot = (r, c) => `<circle r="${r}" fill="${c}"/>`;
  const flower = (r, c) => [0, 72, 144, 216, 288].map(d => `<circle cx="0" cy="${-r * .6}" r="${r * .48}" fill="${c}" transform="rotate(${d})"/>`).join('') + dot(r * .35, '#ffd23f');
  const heart = (r, c) => `<path d="M0,${r * .8}C${-r * 1.6},${-r * .3} ${-r * .6},${-r * 1.2} 0,${-r * .35}C${r * .6},${-r * 1.2} ${r * 1.6},${-r * .3} 0,${r * .8}Z" fill="${c}"/>`;
  const snow = (r, c) => `<g stroke="${c}" stroke-width="${r * .22}" stroke-linecap="round">${[0, 60, 120].map(d => `<path d="M0,${-r}V${r}" transform="rotate(${d})"/>`).join('')}</g>`;
  const holly = (r, c) => `<ellipse cx="${-r * .6}" rx="${r * .8}" ry="${r * .4}" fill="#1f6b45" transform="rotate(25)"/><ellipse cx="${r * .6}" rx="${r * .8}" ry="${r * .4}" fill="#2e8b57" transform="rotate(-25)"/>` + dot(r * .35, c);
  const cloud = (r, c) => `<g fill="${c}"><circle cx="${-r * .7}" r="${r * .55}"/><circle cy="${-r * .35}" r="${r * .75}"/><circle cx="${r * .8}" r="${r * .55}"/><rect x="${-r * .7}" width="${r * 1.5}" height="${r * .55}"/></g>`;
  const BG = {
    snow: ['#2b4a7c', ['#fff'], snow], xmas: ['#b3202a', ['#ffd23f'], holly], flower: ['#ffe3ec', ['#ff8fab', '#fff', '#c8a2e8'], flower],
    star: ['#2d2a5a', ['#ffd23f', '#fff6c2'], star], sky: ['#a9dcff', ['#fff'], cloud], heart: ['#fff0d9', ['#ff6b6b', '#ff9fb2', '#ffb347'], heart],
    dot: ['#c7ecc0', ['#fff', '#ffe8a3', '#bfdcff'], dot],
  };
  function background(x, y, w, h) {
    if (!BG[state.bg]) return '';
    const [base, colors, shape] = BG[state.bg], r = Math.min(w, h) * .09;
    let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${base}"/>`;
    // 네 변을 따라 무늬를 고르게 놓는다
    const nx = Math.max(2, Math.round(w / (r * 3.4))), ny = Math.max(1, Math.round(h / (r * 3.4))), pts = [];
    for (let i = 0; i < nx; i++) { const px = x + (i + .5) * w / nx; pts.push([px, y + r * 1.15], [px, y + h - r * 1.15]); }
    for (let j = 1; j < ny; j++) { const py = y + j * h / ny; pts.push([x + r * 1.15, py], [x + w - r * 1.15, py]); }
    pts.forEach(([px, py], i) => { g += `<g transform="translate(${px},${py}) rotate(${(i % 3 - 1) * 14})">${shape(r * (i % 2 ? .75 : 1), colors[i % colors.length])}</g>`; });
    return g + `<rect x="${x + w * .09}" y="${y + h * .16}" width="${w * .82}" height="${h * .68}" rx="${h * .12}" fill="#fff"/>`;
  }

  function pages(list) {
    const L = layout(), out = [];
    // 칸 묶음을 종이 가운데에 놓는다
    const ox = (L.pw - L.cols * L.w) / 2, oy = (L.ph - L.rows * L.h) / 2;
    for (let i = 0; i < list.length; i += L.per) {
      const body = list.slice(i, i + L.per).map((p, j) => {
        const x = ox + (j % L.cols) * L.w, y = oy + Math.floor(j / L.cols) * L.h, cx = x + L.w / 2;
        const top = [state.label.trim(), state.num ? `${p.no}번` : ''].filter(Boolean).join(' ');
        const fancy = !!BG[state.bg];
        // 배경이 있으면 글자를 흰 판 안으로 좁힌다
        const inW = L.w * (fancy ? .74 : .86), topY = fancy ? .3 : .22, nameY = y + L.h * (top ? (fancy ? .59 : .63) : .5);
        return background(x, y, L.w, L.h) + (state.line ? `<rect x="${x}" y="${y}" width="${L.w}" height="${L.h}" fill="none" stroke="#999" stroke-width=".3" stroke-dasharray="2 1.5"/>` : '') +
          (top ? text(top, cx, y + L.h * topY, fit(top, inW, L.h * (fancy ? .15 : .2)), '#444') : '') +
          text(p.name, cx, nameY, fit(p.name, inW, L.h * (top ? (fancy ? .36 : .5) : (fancy ? .46 : .66))));
      }).join('');
      out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L.pw} ${L.ph}" width="${L.pw}mm" height="${L.ph - .3}mm">${body}</svg>`);
    }
    return out;
  }

  function render() {
    const list = people(), L = layout(), shown = list.length ? list : [{ no: 1, name: '김하늘' }, { no: 2, name: '이바다' }];
    const all = pages(shown);
    $('preview').innerHTML = all.join('');
    $('info').textContent = `칸 ${L.w} × ${L.h}mm · 한 장에 ${L.per}개 (${L.cols}칸 × ${L.rows}줄)` +
      (list.length ? ` · ${list.length}명 → A4 ${all.length}장` : ' · 아래는 견본이에요. 명렬표를 넣어 주세요.');
    $('go').disabled = !list.length;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { }
  }

  const fontReady = () => document.fonts.load(`100px "${state.font}"`, state.names + state.label || '가').catch(() => { });
  const update = () => fontReady().then(render);

  function fillPrint() {
    const L = layout();
    $('page').textContent = `@page{size:${L.pw}mm ${L.ph}mm;margin:0}@media print{html,body{margin:0}}`;
    $('print').innerHTML = pages(people()).map(p => `<section class="sheet">${p}</section>`).join('');
  }

  ['names', 'w', 'h', 'orient', 'label', 'num', 'line', 'font', 'bg'].forEach(k => {
    const el = $(k), prop = el.type === 'checkbox' ? 'checked' : 'value';
    el[prop] = state[k];
    el.addEventListener('input', () => { state[k] = el[prop]; update(); });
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
