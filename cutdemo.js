// 우리 반 색칠 예시 그림을 6장으로 나눠 자르고 붙이는 모습을 보여 준다
window.CutDemo = (function () {
  const W = 600, COLS = 3, ROWS = 2, M = 14, GAP = 2 * M + 12;
  let timers = [], run = 0;
  const stop = () => { run++; timers.forEach(clearTimeout); timers = []; };

  function start(svg, src) {
    stop();
    const token = run, img = new Image();
    img.onload = () => { if (token === run) build(svg, src, W * img.naturalHeight / img.naturalWidth, token); };
    img.src = src;
  }

  function build(svg, src, H, token) {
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
        `<circle cx="${x + 15}" cy="${y + 15}" r="11" fill="#e03131"/><text x="${x + 15}" y="${y + 20}" font-size="14" text-anchor="middle" fill="#fff">${n}</text>` +
        strips + cuts + `</g>`;
    }
    const vw = W + 2 * M + (COLS - 1) * GAP + 24, vh = H + 2 * M + (ROWS - 1) * GAP + 64;
    svg.setAttribute('viewBox', `${-M - 12} ${-M - 12} ${vw} ${vh}`);
    svg.innerHTML = `<style>
      .sheet{transition:transform .9s ease-in-out}
      .strip{fill:#fff;stroke:#777;stroke-width:1;transition:fill .4s,opacity .8s,transform .8s}
      .cut{stroke:#d00;stroke-width:2.5;stroke-dasharray:7 5;fill:none;opacity:0;transition:opacity .3s}
      .sc{font-size:24px;text-anchor:middle;opacity:0;transition:transform 2s linear,opacity .2s}
      .cutting .strip{fill:#ff8a8a;stroke:#d00}
      .cutting .cut{opacity:1}
      .cutting .sc{opacity:1}
      .dropped .strip{opacity:0;transform:translate(-10px,24px)}
      .dropped .cut,.dropped .sc{opacity:0}
    </style><g>${body}</g><text class="say" x="${-M - 12 + vw / 2}" y="${-M - 12 + vh - 14}" font-size="26" text-anchor="middle"></text>`;
    const root = svg.querySelector('g'), say = svg.querySelector('.say');
    sheets.push(...svg.querySelectorAll('.sheet'));
    sheets.forEach(s => { s.style.transform = `translate(${s.dataset.x}px,${s.dataset.y}px)`; });

    const tell = (s, color) => { say.textContent = s; say.setAttribute('fill', color || '#222'); };
    const at = (ms, fn) => timers.push(setTimeout(() => { if (token === run) fn(); }, ms));
    tell('색칠한 종이 6장이에요');
    at(1800, () => {
      root.classList.add('cutting');
      tell('① 왼쪽·위쪽 빨간 여백을 싹둑!', '#d00');
    });
    at(2200, () => svg.querySelectorAll('.sc').forEach(s => { s.style.transform = `translate(${s.dataset.dx}px,${s.dataset.dy}px)`; }));
    at(4600, () => root.classList.add('dropped'));
    sheets.slice(1).forEach((s, i) => at(6000 + i * 1100, () => {
      tell(`② ${i + 2}번을 겹쳐 붙여요`);
      s.style.transform = 'translate(0px,0px)';
    }));
    const end = 6000 + (sheets.length - 1) * 1100 + 400;
    // 다 붙인 그림은 가운데로 옮긴다
    at(end, () => { root.style.transition = 'transform .9s'; root.style.transform = `translate(${(COLS - 1) * GAP / 2}px,${(ROWS - 1) * GAP / 2}px)`; });
    at(end, () => tell('③ 착! 우리 반 협동화 완성 🎉', '#1a7f4b'));
    at(end + 4500, () => build(svg, src, H, token));
  }
  return { start, stop };
})();
