(function () {
  const $ = id => document.getElementById(id);
  const KEY = 'coop-garland';
  const COLORS = {
    none: [['#fff', '#fff']],
    xmas: [['#b3202a', '#fff'], ['#1f6b45', '#fff'], ['#fdf6e3', '#b3202a']],
    vintage: [['#9b2226', '#f2e3c6'], ['#005f73', '#f2e3c6'], ['#ee9b00', '#fff8e7'], ['#557a2f', '#f2e3c6']],
    pastel: [['#ffc9c9', '#fff'], ['#ffe8a3', '#fff'], ['#c7ecc0', '#fff'], ['#bfdcff', '#fff'], ['#e3ccf5', '#fff']],
  };
  const DEFAULT = { text: 'MERRY [X-]MAS [and] HAPPY NEW YEAR', shape: 'rect', color: 'none', font: 'Black Han Sans', per: '1', orient: 'p', holes: false };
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
    const { d, box: [bx, by, bw, bh] } = shapes[state.shape];
    // 글자의 실제 윤곽을 재서 칸에 꼭 맞게 키운다
    ctx.font = `100px "${state.font}", "Malgun Gothic"`;
    const m = ctx.measureText(token);
    const gw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, gh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    const k = Math.min(bw / gw, bh / gh) || 1;
    const x = bx + bw / 2 - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2 * k;
    const y = by + bh / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2 * k;
    const esc = token.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const plain = state.color === 'none';
    // 선을 두 배로 긋고 그 위를 채우면 글꼴 안쪽의 겹친 선이 보이지 않는다
    const glyph = `<text x="${x}" y="${y}" font-size="${100 * k}" font-family="'${state.font}','Malgun Gothic'" fill="${plain ? '#fff' : fg}" stroke="#111" stroke-width="${plain ? 3.6 : 2.4}" stroke-linejoin="round" paint-order="stroke">${esc}</text>`;
    const holes = state.holes ? [w * .09, w * .91].map(cx => `<circle cx="${cx}" cy="8" r="3" fill="#fff" stroke="#111" stroke-width=".6"/>`).join('') : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}mm" height="${h}mm">` +
      `<path d="${d}" fill="${bg}" stroke="#111" stroke-width="1" stroke-linejoin="round"/>${glyph}${holes}</svg>`;
  }

  function render() {
    const list = tokens(), per = +state.per;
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

  ['text', 'shape', 'color', 'font', 'orient', 'per', 'holes'].forEach(k => {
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
  $('go').onclick = () => fontReady().then(() => { render(); fillPrint(); window.print(); });
  window.addEventListener('beforeprint', fillPrint);
  update();
  window.addEventListener('load', update);   // 글꼴 목록을 다 받은 뒤 다시 맞춘다
})();
