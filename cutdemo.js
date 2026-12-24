// 우리 반 색칠 예시 그림을 6장으로 나눠 자르고 붙이는 모습을 보여 준다
window.CutDemo = (function () {
  const W = 600, M = 9, GAP = 2 * M + 8;
  let COLS = 5, ROWS = 4;   // 고른 장수에 맞춰 바뀐다. 기본은 우리 반처럼 20장
  let timers = [], run = 0;
  const stop = () => { run++; timers.forEach(clearTimeout); timers = []; };

  // still: 움직이지 않고 번호마다 자를 곳을 보여 준다
  function start(svg, src, still, cols, rows) {
    stop();
    COLS = cols || 5; ROWS = rows || 4;
    const token = run, img = new Image();
    img.onload = () => { if (token === run) build(svg, src, W * img.naturalHeight / img.naturalWidth, token, still); };
    img.src = src;
  }

  function build(svg, src, H, token, still) {
    const pw = W / COLS, ph = H / ROWS, sheets = [];
    let body = '';
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const x = c * pw, y = r * ph, n = r * COLS + c + 1;
      // 첫 칸의 왼쪽, 첫 줄의 위쪽 여백은 자르지 않는다
      const l = c ? 0 : M, t = r ? 0 : M;
      let strips = '';
      if (c) strips += `<rect class="strip" x="${x - M}" y="${y - M}" width="${M}" height="${ph + 2 * M}"/>`;
      if (r) strips += `<rect class="strip" x="${c ? x : x - M}" y="${y - M}" width="${c ? pw + M : pw + 2 * M}" height="${M}"/>`;
      let cuts = '';
      if (c) cuts += `<path class="cut" d="M${x},${y - M - 6}V${y + ph + M + 6}"/><text class="sc" x="${x}" y="${y - M + 8}" data-dx="0" data-dy="${ph + M}">✂️</text>`;
      if (r) cuts += `<path class="cut" d="M${x - M - 6},${y}H${x + pw + M + 6}"/><text class="sc" x="${x - M}" y="${y + 8}" data-dx="${pw + M}" data-dy="0">✂️</text>`;
      body += `<g class="sheet" data-x="${c * GAP}" data-y="${r * GAP}">` +
        `<rect x="${x - l}" y="${y - t}" width="${pw + l + M}" height="${ph + t + M}" fill="#fff" stroke="#777" stroke-width="1.2"/>` +
        `<svg x="${x}" y="${y}" width="${pw}" height="${ph}" viewBox="${x} ${y} ${pw} ${ph}"><image href="${src}" width="${W}" height="${H}"/></svg>` +
        `<circle cx="${x + 11}" cy="${y + 11}" r="9" fill="#e03131"/><text x="${x + 11}" y="${y + 15}" font-size="11" text-anchor="middle" fill="#fff">${n}</text>` +
        strips + cuts + (still ? label(x + pw / 2, y + ph / 2 + 4, c && r ? '왼쪽+위' : c ? '왼쪽' : r ? '위' : '안 잘라요', c || r) : '') + `</g>`;
    }
    const vw = W + 2 * M + (COLS - 1) * GAP + 24, vh = H + 2 * M + (ROWS - 1) * GAP + 64;
    svg.setAttribute('viewBox', `${-M - 12} ${-M - 12} ${vw} ${vh}`);
    svg.innerHTML = `<style>
      .sheet{transition:transform .9s ease-in-out}
      .strip{fill:#fff;stroke:#777;stroke-width:1;transition:fill .4s,opacity .8s,transform .8s}
      .cut{stroke:#d00;stroke-width:2.5;stroke-dasharray:7 5;fill:none;opacity:0;transition:opacity .3s}
      .sc{font-size:17px;text-anchor:middle;opacity:0;transition:transform 2s linear,opacity .2s}
      .cutting .strip{fill:#ff8a8a;stroke:#d00}
      .cutting .cut{opacity:1}
      .cutting .sc{opacity:${still ? 0 : 1}}
      .dropped .strip{opacity:0;transform:translate(-10px,24px)}
      .dropped .cut,.dropped .sc{opacity:0}
    </style><g>${body}</g><text class="say" x="${-M - 12 + vw / 2}" y="${-M - 12 + vh - 14}" font-size="26" text-anchor="middle"></text>`;
    const root = svg.querySelector('g'), say = svg.querySelector('.say');
    sheets.push(...svg.querySelectorAll('.sheet'));
    sheets.forEach(s => { s.style.transform = `translate(${s.dataset.x}px,${s.dataset.y}px)`; });

    const tell = (s, color) => { say.textContent = s; say.setAttribute('fill', color || '#222'); };
    const at = (ms, fn) => timers.push(setTimeout(() => { if (token === run) fn(); }, ms));
    if (still) {
      root.classList.add('cutting');
      tell('빨간 여백만 잘라요 · 1번 안 자름 · 첫 줄은 왼쪽 · 첫 칸은 위 · 나머지는 둘 다', '#d00');
      say.setAttribute('font-size', 17);
      return;
    }
    tell(`색칠한 종이 ${COLS * ROWS}장이에요`);
    at(1800, () => {
      root.classList.add('cutting');
      tell('① 왼쪽·위쪽 빨간 여백을 싹둑!', '#d00');
    });
    at(2200, () => svg.querySelectorAll('.sc').forEach(s => { s.style.transform = `translate(${s.dataset.dx}px,${s.dataset.dy}px)`; }));
    at(4600, () => root.classList.add('dropped'));
    const step = Math.min(1100, 8500 / (sheets.length - 1));
    sheets.slice(1).forEach((s, i) => at(6000 + i * step, () => {
      tell(`② ${i + 2}번을 겹쳐 붙여요`);
      s.style.transform = 'translate(0px,0px)';
    }));
    const end = 6000 + (sheets.length - 1) * step + 700;
    // 다 붙인 그림은 가운데로 옮긴다
    at(end, () => { root.style.transition = 'transform .9s'; root.style.transform = `translate(${(COLS - 1) * GAP / 2}px,${(ROWS - 1) * GAP / 2}px)`; });
    at(end, () => tell('③ 착! 우리 반 협동화 완성 🎉', '#1a7f4b'));
    at(end + 4500, () => build(svg, src, H, token));
  }
  function label(x, y, text, cut) {
    const w = text.length * 14 + 14;
    return `<rect x="${x - w / 2}" y="${y - 12}" width="${w}" height="24" rx="12" fill="#fff" stroke="${cut ? '#d00' : '#1a7f4b'}" stroke-width="2"/>` +
      `<text x="${x}" y="${y + 5}" font-size="14" text-anchor="middle" fill="${cut ? '#d00' : '#1a7f4b'}">${text}</text>`;
  }
  return { start, stop };
})();
