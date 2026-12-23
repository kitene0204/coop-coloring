/* 주제 정의와 장면 배치. 높이를 1000으로 둔 좌표에서 어떤 비율이든 다시 배치한다. */
(function () {
  const { M, set } = window.ART;
  // motifs: 앞에 있을수록 먼저 쓰인다. ^ = 하늘 쪽, _ = 땅 쪽
  const T = (id, name, emoji, title, sub, hero, motifs, fillers, sky, ground, bg) =>
    ({ id, name, emoji, title, sub, hero, motifs: motifs.split(' '), fillers: fillers.split(' '), sky, ground, bg: bg || 'hills' });

  const THEMES = [
    T('newyear', '새해', '🌅', 'HAPPY NEW YEAR', '2027', 'sun', '^firework _pouch ^magpie _kidgirl ^firework _house ^balloon _pine ^kite _kidwave ^cloud _pouch _gift ^firework', 'star star firework', '#1d3461', '#e8f1ff', 'hills'),
    T('seollal', '설날', '🧧', '새해 복 많이 받으세요', '설날', 'pouch', '^kite _hanbok ^magpie _tteokguk ^crescent _yut ^cloud _top ^kite _hanok _rabbit ^sun _pine _hanbok', 'star flower cloud', '#ffd6e0', '#fff4e6'),
    T('samil', '삼일절', '🙌', '대한 독립 만세', '3·1절', 'flag', '^dove _kidflag ^mugunghwa _kidwave ^cloud _gate ^dove _kidflag ^sun _mugunghwa _kidwave ^mugunghwa _tree _kidflag', 'star flower leaf', '#bfe3ff', '#d8f3dc'),
    T('children', '어린이날', '🎈', '어린이 세상', '5월 5일', 'rocket', '^balloon _kidwave ^pinwheel _teddy ^kite _icecream ^balloon _kidgirl ^sun _gift ^butterfly _flower ^cloud _tree', 'star heart flower', '#bde0fe', '#caffbf'),
    T('parents', '어버이날', '🌹', '감사합니다 사랑해요', '어버이날', 'carnation', '^heart _letter ^butterfly _house ^sun _kidgirl ^heart _gift ^cloud _kidwave ^balloon _carnation ^butterfly _tree', 'heart flower star', '#ffe5ec', '#d8f3dc'),
    T('buddha', '부처님 오신 날', '🏮', '부처님 오신 날', '연등 축제', 'lantern', '^lantern _lotus ^lantern _pagoda ^cloud _lotus ^lantern _kidgirl ^butterfly _tree ^dove _lotus ^lantern _flower', 'flower star leaf', '#ffd8a8', '#c7f0d8'),
    T('memorial', '현충일', '🕊️', '잊지 않겠습니다', '6월 6일 현충일', 'monument', '^dove _flag ^cloud _chrys ^mugunghwa _candle ^dove _kidflag ^mugunghwa _chrys ^sun _pine ^dove _mugunghwa', 'star flower leaf', '#cfe8ff', '#dfeedd'),
    T('constitution', '제헌절', '📜', '헌법을 지켜요', '7월 17일 제헌절', 'book', '^flag _scales ^mugunghwa _kidflag ^dove _gate ^cloud _kidwave ^mugunghwa _tree ^sun _kidgirl ^dove _mugunghwa', 'star flower leaf', '#d0ebff', '#e9f5db'),
    T('liberation', '광복절', '✨', '빛을 되찾은 날', '8월 15일 광복절', 'flag', '^firework _kidflag ^dove _kidwave ^firework _gate ^mugunghwa _kidflag ^balloon _mugunghwa ^firework _kidwave ^sun _tree', 'star star firework', '#a9d6ff', '#d8f3dc'),
    T('chuseok', '추석', '🌕', '즐거운 한가위', '추석', 'moonrabbit', '^cloud _songpyeon ^maple _hanbok ^persimmon _hanok ^cloud _rabbit ^maple _rice _persimmon ^maple _chestnut _hanbok', 'star maple leaf', '#27306b', '#f3d9a4'),
    T('foundation', '개천절', '⛰️', '하늘이 열린 날', '10월 3일 개천절', 'mountain', '^flag _bear ^cloud _tiger ^sun _mugunghwa ^cloud _pine ^dove _tree ^maple _bear _pine ^maple _mugunghwa', 'cloud maple star', '#bfe3ff', '#d9ed92'),
    T('hangeul', '한글날', '✏️', '한글 사랑', '10월 9일 한글날', 'sejong', '^hangul:ㄱ _book ^hangul:ㄴ _brush ^hangul:ㅎ _kidgirl ^hangul:한 _hangul:글 ^hangul:ㅏ _mugunghwa ^hangul:ㅁ _kidwave ^maple _tree', 'star maple flower', '#fdf0d5', '#e9edc9'),
    T('halloween', '할로윈', '🎃', 'HAPPY HALLOWEEN', '10월 31일', 'pumpkin', '^ghost _cat ^bat _house ^crescent _pumpkin ^witchhat _candy ^web _pumpkin ^bat _tree ^ghost _candy', 'star candy bat', '#2d1b4e', '#6a4c93'),
    T('christmas', '크리스마스', '🎄', 'MERRY CHRISTMAS', '2026', 'xmastree', '^santa _snowman ^reindeer _gift ^bell _house ^stocking _pine ^crescent _gift ^cane _snowman ^bell _cane', 'flake star flake', '#1b2a5c', '#f4f8ff'),
  ];

  // 색 조합: 모티프의 기본색을 바꾸고 하늘·땅 색을 정한다
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * t));
  // 빨강·초록·금색 세 가지로 모은다. 흰색·살색·갈색·짙은 색은 그대로
  function xmas(c) {
    const [r, g, b] = hex(c), max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, light = (max + min) / 510;
    if (d < 40 || light > .84 || light < .2 || c.toLowerCase() === '#ffd9b8') return c;
    const h = (60 * (max === r ? (g - b) / d : max === g ? (b - r) / d + 2 : (r - g) / d + 4) + 360) % 360;
    if (h >= 15 && h < 45 && light < .62 && d < 130) return c;
    if (h >= 20 && h < 70) return '#d4a017';
    if (h >= 70 && h < 250) return light > .6 ? '#2e8b57' : '#146b3a';
    return light > .72 ? '#e5757c' : '#c1121f';
  }

  const PALETTES = [
    { name: '선명하게', fx: c => c, sky: t => t.sky, ground: t => t.ground },
    { name: '파스텔', fx: c => mix(c, '#ffffff', .45), sky: t => mix(t.sky, '#ffffff', .65), ground: t => mix(t.ground, '#ffffff', .5) },
    { name: '따뜻한 빈티지', fx: c => mix(c, '#b07d48', .28), sky: () => '#f2e3c6', ground: () => '#e3cfa8' },
    { name: '분홍 노을', fx: c => mix(c, '#ff70a6', .25), sky: () => '#ffc2d1', ground: () => '#ffe5ec' },
    { name: '시원한 파랑', fx: c => mix(c, '#3a86ff', .35), sky: () => '#7fb0ee', ground: () => '#dcebff' },
    { name: '별밤', fx: c => c, sky: () => '#141236', ground: () => '#7bdff2' },
    { name: '정통 크리스마스', fx: c => xmas(c), sky: () => '#0f3d2e', ground: () => '#fdfaf3' },
  ];

  const LEVELS = {
    1: { name: '저학년 · 쉬움', count: 5, fill: 3, lw: 4.2 },
    2: { name: '중학년 · 보통', count: 9, fill: 9, lw: 3 },
    3: { name: '고학년 · 어려움', count: 15, fill: 20, lw: 2.1 },
  };

  function rng(seed) { let s = seed * 9301 + 49297; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

  /* opt: {theme, level, aspect(가로/세로), heightMm, color, palette, title, sub, seed} → {W,H,body} */
  function build(opt) {
    const t = THEMES.find(x => x.id === opt.theme), lv = LEVELS[opt.level], pl = PALETTES[opt.palette || 0];
    set({ color: opt.color, pal: pl.fx, level: opt.level });
    const H = 1000, W = Math.round(1000 * opt.aspect), rand = rng(opt.seed + 1);
    const lw = lv.lw * H / opt.heightMm;                 // 인쇄했을 때 mm 굵기가 일정하도록
    const F = c => opt.color ? c : '#fff';
    const thin = lw * .7;
    let out = `<rect width="${W}" height="${H}" fill="${opt.color ? pl.sky(t) : '#fff'}"/>`;

    // 고학년: 하늘 햇살 무늬
    if (opt.level === 3) {
      const cx = W / 2, cy = H * .62, far = Math.hypot(W, H);
      let rays = '';
      for (let i = 0; i <= 14; i++) {
        const a = Math.PI + i * Math.PI / 14;
        rays += `M${cx},${cy}L${(cx + far * Math.cos(a)).toFixed(0)},${(cy + far * Math.sin(a)).toFixed(0)}`;
      }
      out += `<path d="${rays}" fill="none" stroke-width="${thin * .6}"/>`;
    }

    // 땅
    const gy = H * .74;
    const hill = (y, amp, c) => `<path d="M0,${y} C${W * .2},${y - amp} ${W * .35},${y + amp} ${W * .55},${y} S${W * .85},${y - amp} ${W},${y} L${W},${H} L0,${H}Z" fill="${F(c)}" stroke-width="${lw}"/>`;
    out += hill(gy, 55, pl.ground(t)) + hill(H * .86, 40, mix(pl.ground(t), '#ffffff', .4));

    // 제목: 세로로 긴 종이에서는 두 줄
    const words = (opt.title || '').trim();
    let lines = words ? [words] : [];
    if (words.includes(' ') && W < H * 1.15) {
      const w = words.split(' ');
      let best = 1, diff = 1e9;
      for (let i = 1; i < w.length; i++) {
        const d = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length);
        if (d < diff) { diff = d; best = i; }
      }
      lines = [w.slice(0, best).join(' '), w.slice(best).join(' ')];
    }
    const units = s => [...s].reduce((n, ch) => n + (/[ㄱ-ㅣ가-힣]/.test(ch) ? .92 : ch === ' ' ? .3 : .68), 0);
    const text = (s, x, y, size, maxW, c) => {
      const w = Math.min(maxW, units(s) * size), fs = Math.min(size, w / units(s) * 1.15);
      return `<text x="${x}" y="${y}" font-family="Jua, 'Malgun Gothic', sans-serif" font-size="${fs}" text-anchor="middle" textLength="${w}" lengthAdjust="spacingAndGlyphs" fill="${F(c)}" stroke-width="${lw * 2}" paint-order="stroke">${esc(s)}</text>`;
    };
    const size = Math.min(130, W * .9 / Math.max(1, ...lines.map(units)));
    lines.forEach((s, i) => { out += text(s, W / 2, 30 + size * (i + .86) + i * 12, size, W * .92, '#ffd23f'); });
    const top = lines.length ? 40 + lines.length * (size + 14) : 30;
    const sub = (opt.sub || '').trim();
    const subSize = sub ? Math.min(90, W * .6 / Math.max(1, units(sub))) : 0;
    const bottom = sub ? H - subSize - 45 : H - 20;

    // 배치: 남은 영역을 격자로 나누고, 가운데는 주인공
    const aw = W - 40, ah = bottom - top;
    const heroR = Math.min(ah * (opt.level === 1 ? .46 : opt.level === 2 ? .41 : .33), aw * (opt.level === 1 ? .32 : .27));
    const hx = W / 2, hy = top + ah * .55;
    const need = lv.count;
    let cells = [], n = need;
    while (n < 120) {   // 주인공을 피한 칸이 충분해질 때까지
      const cols = Math.max(2, Math.round(Math.sqrt(n * aw / ah))), rows = Math.max(2, Math.ceil(n / cols));
      const cw = aw / cols, ch = ah / rows;
      cells = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const x = 20 + (c + .5) * cw, y = top + (r + .5) * ch, rad = Math.min(cw, ch) * .56;
        if (Math.hypot(x - hx, y - hy) > heroR * .9 + rad * .7) cells.push({ x, y, r: rad, row: r / (rows - 1) });
      }
      if (cells.length >= need) break;
      n += 1;
    }
    // 칸이 남으면 고르게 골라낸다
    while (cells.length > need) cells.splice(Math.floor(rand() * cells.length), 1);

    const sky = t.motifs.filter(m => m[0] === '^'), land = t.motifs.filter(m => m[0] === '_');
    cells.sort((a, b) => a.y - b.y || a.x - b.x);
    const half = Math.ceil(cells.length / 2);
    let si = opt.seed, li = opt.seed;
    const place = (key, x, y, r, rot = 0) => {
      const [name, arg] = key.replace(/^[\^_]/, '').split(':');
      const s = r / 100;
      return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${s.toFixed(3)})" stroke-width="${(lw / s).toFixed(2)}">${M[name](arg)}</g>`;
    };
    const placed = cells.map((c, i) => {
      const key = i < half ? sky[si++ % sky.length] : land[li++ % land.length];
      return { key, x: c.x + (rand() - .5) * c.r * .25, y: c.y + (rand() - .5) * c.r * .15, r: c.r * (.92 + rand() * .1) };
    });

    // 작은 장식: 겹치지 않는 빈 곳에만
    const busy = placed.map(p => ({ x: p.x, y: p.y, r: p.r * .95 }));
    busy.push({ x: hx, y: hy, r: heroR });
    let added = 0;
    for (let i = 0; i < 900 && added < lv.fill; i++) {
      const r = 18 + rand() * (opt.level === 1 ? 30 : 20);
      const x = r + 10 + rand() * (W - 2 * r - 20), y = top + r + rand() * Math.max(1, gy - top - r);
      if (busy.some(b => Math.hypot(b.x - x, b.y - y) < b.r + r + 6)) continue;
      busy.push({ x, y, r });
      out += place(t.fillers[added++ % t.fillers.length], x, y, r, rand() * 30 - 15);
    }

    placed.forEach(p => { out += place(p.key, p.x, p.y, p.r); });
    out += place(t.hero, hx, hy, heroR);
    if (sub) out += text(sub, W / 2, H - 30, subSize, W * .8, '#ff5d5d');

    // 고학년: 무늬 테두리
    if (opt.level === 3) {
      const b = 24;
      let tri = '';
      const edge = (len, fn) => { const k = Math.round(len / (b * 1.6)), step = len / k; for (let i = 0; i < k; i++) tri += fn(i * step, step); };
      edge(W, (x, s) => `M${x},0 L${x + s / 2},${b} L${x + s},0Z M${x},${H} L${x + s / 2},${H - b} L${x + s},${H}Z`);
      edge(H, (y, s) => `M0,${y} L${b},${y + s / 2} L0,${y + s}Z M${W},${y} L${W - b},${y + s / 2} L${W},${y + s}Z`);
      out += `<path d="${tri}" fill="${F('#ffd23f')}" stroke-width="${thin}"/>`;
    }

    return { W, H, body: `<g stroke="#222" stroke-width="${lw}" stroke-linejoin="round" stroke-linecap="round">${out}</g>` };
  }

  window.SCENE = { THEMES, PALETTES, LEVELS, build };
})();
