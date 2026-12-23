(function () {
  const $ = id => document.getElementById(id);
  const KEY = 'coop-recycle';
  const DEFAULT = { items: '종이\n캔·유리\n비닐\n플라스틱\n우유팩\n일반 쓰레기', per: '2', orient: 'p', style: 'band', font: 'MaplestoryOTFBold' };
  let state = { ...DEFAULT };
  try { Object.assign(state, JSON.parse(localStorage.getItem(KEY))); } catch { }
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

  // 그림은 0~100 칸에 직접 그린다. 모두 얼굴이 있는 친구들
  const face = (x, y) => `<circle cx="${x - 8}" cy="${y}" r="2.6" fill="#222" stroke="none"/><circle cx="${x + 8}" cy="${y}" r="2.6" fill="#222" stroke="none"/><path d="M${x - 6},${y + 7}q6,6 12,0" fill="none"/>`;
  const art = (body) => `<g stroke="#222" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${body}</g>`;
  const KINDS = [
    // [이름에 들어 있는 말, 색, 그림]
    [/우유|팩/, '#3a86c8', `<path d="M28,34L40,16H66L76,34V90H28Z" fill="#fff"/><path d="M28,34H76M40,16L52,34" fill="none"/><rect x="28" y="72" width="48" height="10" fill="#bfdcff"/>${face(52, 52)}`],
    [/종이|박스|상자/, '#2f78c4', `<path d="M22,12H64L80,28V90H22Z" fill="#fff"/><path d="M64,12V28H80" fill="#dce9f7"/><path d="M32,30h22M32,40h38M32,78h38" fill="none"/>${face(51, 56)}`],
    [/캔|유리|병|고철/, '#8a5cc2', `<path d="M10,30h34v56q-17,8 -34,0Z" fill="#d9d5e6"/><ellipse cx="27" cy="30" rx="17" ry="5" fill="#fff"/><path d="M62,14h16v18q10,8 10,20v36H52V52q0,-12 10,-20Z" fill="#cdebd9"/><rect x="62" y="8" width="16" height="7" fill="#8a5cc2"/>${face(70, 58)}`],
    [/비닐|봉지/, '#e0803a', `<path d="M26,34L32,12q8,4 8,20h20q0,-16 8,-20l6,22q10,34 0,54q-24,8 -48,0q-10,-20 0,-54Z" fill="#fff4e3"/>${face(50, 58)}`],
    [/플라스틱|페트/, '#2e9e5b', `<rect x="40" y="6" width="20" height="10" rx="2" fill="#2e9e5b"/><path d="M42,16h16v8q14,8 14,20v42q0,6 -6,6H34q-6,0 -6,-6V44q0,-12 14,-20Z" fill="#dff5e6"/><path d="M28,70h44" fill="none"/>${face(50, 48)}`],
    [/음식/, '#b07d2b', `<path d="M50,26q34,-12 34,26q-4,38 -34,38t-34,-38q0,-38 34,-26Z" fill="#ffb0a0"/><path d="M50,26q-2,-12 8,-18" fill="none"/><path d="M56,14q14,-8 18,4q-12,8 -18,-4Z" fill="#8fce7a"/>${face(50, 54)}`],
    [/건전지|전지/, '#d64545', `<rect x="40" y="8" width="20" height="10" fill="#bbb"/><rect x="28" y="18" width="44" height="74" rx="6" fill="#ffe27a"/><path d="M28,40h44" fill="none"/><path d="M44,30h12M50,24v12" fill="none"/>${face(50, 60)}`],
    [/./, '#666', `<path d="M24,30h52l-6,62H30Z" fill="#e6e6e6"/><rect x="18" y="20" width="64" height="10" rx="3" fill="#bbb"/><path d="M40,20v-8h20v8" fill="none"/>${face(50, 54)}`],
  ];
  const kind = name => KINDS.find(k => k[0].test(name));

  const ctx = document.createElement('canvas').getContext('2d');
  function text(s, cx, cy, maxW, maxH, color) {
    ctx.font = `100px "${state.font}", "Malgun Gothic"`;
    const size = Math.min(maxH, maxW / (ctx.measureText(s).width / 100 || 1));
    return `<text x="${cx}" y="${cy}" font-size="${size}" font-family="'${state.font}','Malgun Gothic'" text-anchor="middle" dominant-baseline="central" fill="${color}">${esc(s)}</text>`;
  }

  function card(name, y, w, h) {
    const [, color, body] = kind(name), x = 6, W = w - 12, H = h - 8, top = y + 4;
    const fill = state.style === 'fill', back = fill ? color : '#fff';
    let g = `<rect x="${x}" y="${top}" width="${W}" height="${H}" rx="8" fill="${back}" stroke="${color}" stroke-width="${state.style === 'line' ? 1.2 : 3}"/>`;
    if (state.style === 'band') g += `<rect x="${x + 4}" y="${top + 4}" width="${W * .34}" height="${H - 8}" rx="5" fill="${color}" opacity=".18"/>`;
    // 칸이 납작하면 그림을 왼쪽에, 길쭉하면 위에 둔다
    const wide = W > H * 1.15, size = wide ? Math.min(W * .3, H - 14) : Math.min(W - 30, H * .55);
    const ix = wide ? x + 4 + (W * .34 - size) / 2 : x + (W - size) / 2, iy = wide ? top + (H - size) / 2 : top + 10;
    if (fill) g += `<circle cx="${ix + size / 2}" cy="${iy + size / 2}" r="${size * .6}" fill="#fff"/>`;
    g += `<g transform="translate(${ix},${iy}) scale(${size / 100})">${art(body)}</g>`;
    const ink = fill ? '#fff' : color;
    g += wide ? text(name, x + W * .68, top + H / 2, W * .57, H * .5, ink) : text(name, x + W / 2, top + 10 + size + (H - size - 10) / 2, W - 16, (H - size - 14) * .8, ink);
    return g;
  }

  const list = () => state.items.split('\n').map(s => s.trim()).filter(Boolean);
  function pages() {
    const [pw, ph] = state.orient === 'l' ? [297, 210] : [210, 297], per = +state.per, items = list(), out = [], h = (ph - 8) / per;
    for (let i = 0; i < items.length; i += per) {
      const body = items.slice(i, i + per).map((n, j) => card(n, 4 + j * h, pw, h)).join('');
      out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pw} ${ph}" width="${pw}mm" height="${ph - .5}mm">${body}</svg>`);
    }
    return { pw, ph, out };
  }

  function render() {
    const p = pages();
    $('preview').innerHTML = p.out.join('');
    $('info').textContent = list().length ? `이름표 ${list().length}개 · A4 ${p.out.length}장` : '품목을 적어 주세요.';
    $('go').disabled = !list().length;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { }
  }
  const fontReady = () => document.fonts.load(`100px "${state.font}"`, state.items || '가').catch(() => { });
  const update = () => fontReady().then(render);
  function fillPrint() {
    const p = pages();
    $('page').textContent = `@page{size:${p.pw}mm ${p.ph}mm;margin:0}@media print{html,body{margin:0}}`;
    $('print').innerHTML = p.out.map(s => `<section class="sheet">${s}</section>`).join('');
  }
  ['items', 'per', 'orient', 'style', 'font'].forEach(k => {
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
