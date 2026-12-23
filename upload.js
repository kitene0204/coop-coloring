// 내 그림 올리기: 그림은 이 브라우저 안에서만 쓰고 어디에도 보내지 않는다
window.UPLOAD = (function () {
  const KEY = 'coop-coloring-img';
  let src = null, pic = null, cache = {};

  const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const load = url => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });

  async function use(url) { pic = await load(url); src = url; cache = {}; }

  async function fromFile(file) {
    const url = URL.createObjectURL(file);
    try {
      const i = await load(url), k = Math.min(1, 1600 / Math.max(i.width, i.height));
      const c = canvas(Math.round(i.width * k), Math.round(i.height * k)), g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);   // 투명 PNG는 흰 바탕
      g.drawImage(i, 0, 0, c.width, c.height);
      const data = c.toDataURL('image/jpeg', .9);
      await use(data);
      try { localStorage.setItem(KEY, data); } catch { }
    } finally { URL.revokeObjectURL(url); }
  }

  // 색 경계를 찾아 검은 선으로 바꾼다. level 1(선 적게) ~ 3(선 많이)
  function lineArt(level) {
    if (cache[level]) return cache[level];
    const w = pic.width, h = pic.height, c = canvas(w, h), g = c.getContext('2d');
    g.filter = `blur(${[1.6, 1, .5][level - 1]}px)`;
    g.drawImage(pic, 0, 0);
    const d = g.getImageData(0, 0, w, h).data, edge = new Uint8Array(w * h), limit = [170, 120, 70][level - 1];
    // 밝기가 비슷한 다른 색도 구분되도록 빨강·초록·파랑을 따로 본다
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const p = y * w + x;
      for (let k = 0; k < 3; k++) {
        const v = (dx, dy) => d[((y + dy) * w + x + dx) * 4 + k];
        const gx = v(1, -1) + 2 * v(1, 0) + v(1, 1) - v(-1, -1) - 2 * v(-1, 0) - v(-1, 1);
        const gy = v(-1, 1) + 2 * v(0, 1) + v(1, 1) - v(-1, -1) - 2 * v(0, -1) - v(1, -1);
        if (gx * gx + gy * gy > limit * limit) { edge[p] = 1; break; }
      }
    }
    const out = g.createImageData(w, h);
    out.data.fill(255);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const p = y * w + x;
      if (edge[p]) out.data.fill(40, p * 4, p * 4 + 3);
    }
    g.filter = 'none';
    g.putImageData(out, 0, 0);
    return (cache[level] = c.toDataURL('image/png'));
  }

  // 종이 모양(aspect)에 맞춰 그림을 놓는다
  function scene({ aspect, line, level, fill }) {
    const H = 1000, W = Math.round(H * aspect);
    const body = `<rect width="${W}" height="${H}" fill="#fff"/>` + (pic
      ? `<image href="${line ? lineArt(level) : src}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid ${fill ? 'slice' : 'meet'}"/>`
      : `<text x="${W / 2}" y="${H / 2}" font-size="${Math.min(70, W / 14)}" text-anchor="middle" fill="#888">📷 위에서 그림을 골라 주세요</text>`);
    return { W, H, body };
  }

  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch { }
  const ready = saved ? use(saved).catch(() => { }) : Promise.resolve();

  return { fromFile, scene, ready, ratio: () => pic ? pic.width / pic.height : null };
})();
