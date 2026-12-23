// 젠탱글: 색칠 칸 안에 무늬를 넣는다. level 1(숭덩숭덩) ~ 4(촘촘)
window.ZEN = (function () {
  // 10×10 칸에 그린 무늬. 앞의 4개는 쉬운 무늬
  const DESIGNS = [
    '<path d="M-2,2L2,-2M0,10L10,0M8,12L12,8"/>',
    '<circle cx="5" cy="5" r="3"/>',
    '<path d="M0,7L2.5,3L5,7L7.5,3L10,7"/>',
    '<path d="M0,5Q2.5,1 5,5T10,5"/>',
    '<path d="M0,10A5,5 0 0 1 10,10M-5,5A5,5 0 0 1 5,5M5,5A5,5 0 0 1 15,5"/>',
    '<circle cx="5" cy="5" r="4"/><circle cx="5" cy="5" r="1.6"/>',
    '<path d="M5,0L10,5L5,10L0,5Z"/><circle cx="5" cy="5" r="1.2"/>',
    '<path d="M0,0H5V5H10V10H5V5H0ZM0,10V5M10,0H5"/>',
  ];
  const CELL = [0, 40, 24, 15, 10];   // 무늬 한 칸의 실제 크기(mm)
  let serial = 0;

  function pattern(id, design, size, line) {
    return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${size}" height="${size}">` +
      `<rect width="${size}" height="${size}" fill="#fff"/>` +
      `<g transform="scale(${size / 10})" fill="none" stroke="#333" stroke-width="${line * 10 / size}">${DESIGNS[design]}</g></pattern>`;
  }

  // 그림(SVG 본문)의 흰 칸 가운데 무늬가 들어갈 만한 크기인 곳을 채운다. unit = 1mm에 해당하는 길이
  function apply(body, W, H, unit, level) {
    const NS = 'http://www.w3.org/2000/svg', box = document.createElementNS(NS, 'svg');
    box.setAttribute('viewBox', `0 0 ${W} ${H}`);
    box.style.cssText = `position:absolute;left:-99999px;top:0;width:${W}px;height:${H}px`;
    box.innerHTML = body;
    document.body.appendChild(box);
    const prefix = 'zen' + (++serial), defs = {}, kinds = level <= 2 ? 4 : DESIGNS.length;
    const root = box.getScreenCTM(), cell = CELL[level] * unit;
    let next = 0;
    box.querySelectorAll('path,circle,ellipse,rect,polygon,text').forEach(el => {
      if (!/^#fff(fff)?$/i.test(el.getAttribute('fill') || '')) return;
      const m = root.inverse().multiply(el.getScreenCTM()), k = Math.hypot(m.a, m.b) || 1, b = el.getBBox();
      const w = b.width * k, h = b.height * k;
      if (Math.min(w, h) < Math.min(cell * 1.1, 20 * unit) || w * h > W * H * .12) return;   // 너무 작은 칸, 하늘·땅은 비워 둔다
      const design = next++ % kinds, scale = Math.round(k * 20) / 20 || k, id = `${prefix}-${design}-${Math.round(scale * 100)}`;
      defs[id] = pattern(id, design, cell / scale, .35 * unit / scale);
      el.setAttribute('fill', `url(#${id})`);
    });
    const out = `<defs>${Object.values(defs).join('')}</defs>${box.innerHTML}`;
    box.remove();
    return out;
  }

  // 가랜드 글자처럼 mm 단위 그림에 바로 쓰는 무늬 하나
  function one(n, level) {
    const id = 'zg' + (++serial), design = n % (level <= 2 ? 4 : DESIGNS.length);
    return { id, def: `<defs>${pattern(id, design, CELL[level], .45)}</defs>` };
  }

  return { apply, one };
})();
