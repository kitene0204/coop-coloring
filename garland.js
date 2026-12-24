(function () {
  const $ = id => document.getElementById(id);
  const KEY = 'coop-garland';
  const COLORS = {
    none: [['#fff', '#fff']],
    xmas: [['#b3202a', '#fff'], ['#1f6b45', '#fff'], ['#fdf6e3', '#b3202a']],
    vintage: [['#9b2226', '#f2e3c6'], ['#005f73', '#f2e3c6'], ['#ee9b00', '#fff8e7'], ['#557a2f', '#f2e3c6']],
    pastel: [['#ffc9c9', '#fff'], ['#ffe8a3', '#fff'], ['#c7ecc0', '#fff'], ['#bfdcff', '#fff'], ['#e3ccf5', '#fff']],
  };
  const DEFAULT = { text: 'MERRY [X-]MAS [and] HAPPY NEW YEAR', shape: 'rect', color: 'none', font: 'Black Han Sans', per: '1', orient: 'p', holes: false, zen: '0', cut: 'cut', bg: 'on', edge: '1' };
  let state = { ...DEFAULT };
  try { Object.assign(state, JSON.parse(localStorage.getItem(KEY))); } catch { }

  // 한 글자씩, [묶음]은 통째로. 띄어쓰기와 줄바꿈은 건너뛴다
  const tokens = () => (state.text.match(/\[[^\]]*\]|\S/gu) || [])
    .map(t => t.length > 1 && t[0] === '[' && t.endsWith(']') ? t.slice(1, -1).trim() : t).filter(Boolean);

  // 종이 방향과 한 칸의 크기(mm). 2개면 긴 쪽을 반으로 나눈다
  const paper = () => state.orient === 'l' ? [297, 210] : [210, 297];
  const cell = () => {
    const [pw, ph] = paper();
    if (state.per !== '2') return { w: pw - 14, h: ph - 14 };
    return state.orient === 'l' ? { w: 138, h: 196 } : { w: 196, h: 138 };
  };

  const ctx = document.createElement('canvas').getContext('2d');
  function flag(token, i) {
    const { w, h } = cell(), [bg, fg] = COLORS[state.color][i % COLORS[state.color].length];
    const shapes = {
      rect: { d: `M2,2H${w - 2}V${h - 2}H2Z`, box: [w * .1, h * .12, w * .8, h * .76] },
      flag: { d: `M2,2H${w - 2}L${w / 2},${h - 2}Z`, box: [w * .2, h * .08, w * .6, h * .46] },
      tail: { d: `M2,2H${w - 2}V${h - 2}L${w / 2},${h * .8}L2,${h - 2}Z`, box: [w * .1, h * .12, w * .8, h * .6] },
    };
    const full = state.cut === 'full', off = state.bg === 'off';
    const { d, box: [bx, by, bw, bh] } = full ? { d: `M0,0H${w}V${h}H0Z`, box: [w * .06, h * .06, w * .88, h * .88] } : shapes[state.shape];
    // 글자의 실제 윤곽을 재서 칸에 꼭 맞게 키운다
    ctx.font = `100px "${state.font}", "Malgun Gothic"`;
    const m = ctx.measureText(token);
    const gw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, gh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    const k = Math.min(bw / gw, bh / gh) || 1;
    const x = bx + bw / 2 - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2 * k;
    const y = by + bh / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2 * k;
    const esc = token.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const plain = state.color === 'none';
    const zen = plain && +state.zen ? ZEN.one(i, +state.zen) : null;
    // 선을 두 배로 긋고 그 위를 채우면 글꼴 안쪽의 겹친 선이 보이지 않는다
    const glyph = `<text x="${x}" y="${y}" font-size="${100 * k}" font-family="'${state.font}','Malgun Gothic'" fill="${zen ? `url(#${zen.id})` : plain ? '#fff' : off ? (bg.startsWith('#fdf') ? fg : bg) : fg}" stroke="#111" stroke-width="${(plain ? 3.6 : 2.4) * (+state.edge || 1)}" stroke-linejoin="round" paint-order="stroke">${esc}</text>`;
    const holes = state.holes ? [w * .09, w * .91].map(cx => `<circle cx="${cx}" cy="8" r="3" fill="#fff" stroke="#111" stroke-width=".6"/>`).join('') : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}mm" height="${h}mm">` +
      (zen ? zen.def : '') +
      // 오려 낼 때는 배경이 없어도 자르는 선(점선)은 남긴다. 통째로 쓸 때는 선을 긋지 않는다
      `<path d="${d}" fill="${off ? '#fff' : bg}" stroke="${full ? 'none' : off ? '#999' : '#111'}" stroke-width="${off ? .7 : 1}" ${off ? 'stroke-dasharray="4 3"' : ''} stroke-linejoin="round"/>` +
      (off && !full ? '<text x="6" y="12" font-size="8" fill="#999">✂</text>' : '') + `${glyph}${holes}</svg>`;
  }

  // 걸어 놓은 모습: 낱말이 끊기지 않게 줄을 나누고, 늘어진 끈을 따라 건다
  function hung() {
    const rows = [[]];
    let n = 0;
    (state.text.match(/(?:\[[^\]]*\]|[^\s\[])+|\[/g) || []).forEach(word => {
      const parts = (word.match(/\[[^\]]*\]|\S/gu) || [])
        .map(t => t.length > 1 && t[0] === '[' && t.endsWith(']') ? t.slice(1, -1).trim() : t).filter(Boolean);
      let row = rows[rows.length - 1];
      if (row.length && row.filter(Boolean).length + parts.length > 11) rows.push(row = []);
      if (row.length) row.push(null);   // 낱말 사이 띄우기
      parts.forEach(t => {
        if (row.filter(Boolean).length >= 11) rows.push(row = []);
        row.push({ t, i: n++ });
      });
    });
    const { w, h } = cell(), fw = 84, fh = fw * h / w, gap = 8, sag = 40, W = 1200, rowH = fh + sag + 34;
    let body = '';
    rows.forEach((row, r) => {
      const width = row.reduce((a, it) => a + (it ? fw + gap : fw * .45), 0);
      const y0 = 22 + r * rowH, yAt = x => y0 + sag * 4 * (x / W) * (1 - x / W);
      body += `<path d="M0,${y0}Q${W / 2},${y0 + sag * 2} ${W},${y0}" fill="none" stroke="#8a6a45" stroke-width="3"/>`;
      let x = (W - width) / 2;
      row.forEach(it => {
        if (!it) { x += fw * .45; return; }
        const cx = x + fw / 2, deg = Math.atan(sag * 4 * (1 - 2 * cx / W) / W) * 180 / Math.PI;
        body += `<g transform="translate(${cx},${yAt(cx)}) rotate(${deg})">` +
          flag(it.t, it.i).replace(/width="[\d.]+mm" height="[\d.]+mm"/, `x="${-fw / 2}" y="-3" width="${fw}" height="${fh}"`) +
          `<rect x="-5" y="-10" width="10" height="18" rx="2" fill="#d9a066" stroke="#7a5230"/></g>`;
        x += fw + gap;
      });
    });
    const H = rows.length * rowH + 20;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="줄에 걸린 가랜드 미리보기">${body}</svg>`;
  }

  function render() {
    $('zen').disabled = state.color !== 'none';
    $('shape').disabled = state.cut === 'full';
    const list = tokens(), per = +state.per;
    $('hung').innerHTML = $('bigHung').innerHTML = list.length ? hung() : '';
    $('preview').innerHTML = list.map(flag).join('');
    $('info').textContent = list.length ? `${list.length}글자 · A4 ${Math.ceil(list.length / per)}장` : '글자를 적어 주세요.';
    $('go').disabled = !list.length;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { }
  }

  // 글꼴을 받아 온 뒤에 재야 글자 크기가 맞는다
  const fontReady = () => document.fonts.load(`100px "${state.font}"`, state.text || 'A').catch(() => { });
  const update = () => fontReady().then(render);

  function fillPrint() {
    const list = tokens(), per = +state.per, pages = [];
    for (let i = 0; i < list.length; i += per) pages.push(list.slice(i, i + per).map((t, j) => flag(t, i + j)).join(''));
    const [pw, ph] = paper();
    $('page').textContent = `@page{size:${pw}mm ${ph}mm;margin:0}@media print{html,body{margin:0}.sheet{width:${pw}mm;height:${ph - .3}mm;gap:4mm;flex-direction:${state.orient === 'l' ? 'row' : 'column'}}}`;
    $('print').innerHTML = pages.map(p => `<section class="sheet">${p}</section>`).join('');
  }

  ['text', 'shape', 'color', 'font', 'orient', 'per', 'holes', 'zen', 'cut', 'bg', 'edge'].forEach(k => {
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
  if (!$('font').value) state.font = $('font').value = DEFAULT.font;
  $('hung').onclick = () => $('bigDlg').showModal();
  $('bigDlg').onclick = () => $('bigDlg').close();
  $('go').onclick = () => fontReady().then(() => { render(); fillPrint(); window.print(); });
  window.addEventListener('beforeprint', fillPrint);
  update();
  window.addEventListener('load', update);   // 글꼴 목록을 다 받은 뒤 다시 맞춘다
})();
