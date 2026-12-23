(function () {
  const $ = id => document.getElementById(id);
  const KEY = 'coop-board';
  const GOAL = '학습 목표: 분수의 나눗셈 방법을 설명할 수 있다\n활동 1: 생활 속 문제 살펴보기\n활동 2: 짝과 함께 해결 방법 찾기\n활동 3: 문제 만들어 풀어 보기';
  const MORNING = '☀️ 아침 활동\n📚 교과서 정리\n📤 제출하기\n✏️ 주제 글쓰기\n🥛 우유 마시기\n📝 문제 풀기\n🕊️ 자유 시간\n📖 책 읽기';
  const PROMISE = '친구와 사이좋게 지내요\n만나면 반갑게 인사해요\n교실에서는 걸어 다녀요\n내 자리는 스스로 정리해요\n친구의 말을 끝까지 들어요\n고운 말을 써요';
  const DEFAULT = { mode: 'card', ptitle: '우리 반 약속', promises: PROMISE, cards: GOAL, per: '2', orient: 'p', deco: 'frame', font: 'Cafe24Ssurround' };
  let state = { ...DEFAULT };
  try { Object.assign(state, JSON.parse(localStorage.getItem(KEY))); } catch { }
  const COLORS = ['#f4a100', '#2f78c4', '#e0524a', '#2e9e5b', '#8a5cc2'];
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const ctx = document.createElement('canvas').getContext('2d');
  const width = (s, size) => { ctx.font = `100px "${state.font}", "Malgun Gothic"`; return ctx.measureText(s).width * size / 100; };
  const text = (s, x, y, size, color) =>
    `<text x="${x}" y="${y}" font-size="${size}" font-family="'${state.font}','Malgun Gothic'" text-anchor="middle" dominant-baseline="central" fill="${color}">${esc(s)}</text>`;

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

  // 칸에 들어가는 가장 큰 글씨로 가운데 정렬
  function block(s, cx, cy, w, h, color) {
    let size = Math.min(h * .8, 60), rows = wrap(s, size, w);
    // 낱말이 중간에서 끊기면 글씨를 줄인다
    const broken = () => rows.join(' ').replace(/ +/g, ' ') !== s.replace(/ +/g, ' ');
    while (size > 5 && (rows.length * size * 1.2 > h || broken())) { size -= 1; rows = wrap(s, size, w); }
    return rows.map((r, i) => text(r, cx, cy + (i - (rows.length - 1) / 2) * size * 1.2, size, color)).join('');
  }

  function card(line, i, x, y, w, h) {
    const m = line.match(/^([^:：]{1,12})[:：]\s*(.*)$/), label = m ? m[1].trim() : '', body = m ? m[2].trim() : line;
    const color = COLORS[i % COLORS.length], chalk = state.deco === 'chalk', ink = chalk ? '#fff' : '#22120c';
    const ix = x + 6, iy = y + 5, iw = w - 12, ih = h - 10;
    let g = '';
    if (state.deco === 'sky') {
      const cloud = (cx, cy, r) => `<g fill="#fff"><circle cx="${cx - r}" cy="${cy}" r="${r * .7}"/><circle cx="${cx}" cy="${cy - r * .4}" r="${r}"/><circle cx="${cx + r}" cy="${cy}" r="${r * .7}"/></g>`;
      g += `<rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="6" fill="#bfe3ff" stroke="#2e7d4f" stroke-width="1.6"/>` +
        cloud(ix + 18, iy + 11, 5.5) + cloud(ix + iw - 22, iy + 13, 4.5) +
        `<path d="M${ix},${iy + ih - 12}q${iw * .25},-9 ${iw * .5},0t${iw * .5},0v6q0,6 -6,6H${ix + 6}q-6,0 -6,-6Z" fill="#a8d982"/>`;
    } else if (state.deco === 'chalk') {
      g += `<rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="3" fill="#2f5d46" stroke="#a9763f" stroke-width="3.5"/>`;
    } else if (state.deco === 'note') {
      g += `<rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="4" fill="#fffdf4" stroke="#777" stroke-width=".6"/>`;
      for (let ly = iy + 12; ly < iy + ih - 3; ly += 9) g += `<path d="M${ix + 3},${ly}h${iw - 6}" stroke="#bcd8ee" stroke-width=".4"/>`;
      g += `<path d="M${ix + 12},${iy}v${ih}" stroke="#f3a6a6" stroke-width=".6"/>`;
    } else {
      g += `<rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="8" fill="#fff" stroke="${color}" stroke-width="3"/>`;
    }
    const cx = x + w / 2;
    if (!label) return g + block(body, cx, y + h / 2, iw - 20, ih - 14, ink);
    const lh = Math.min(ih * .26, 24), lw = Math.min(iw - 24, width(label, lh * .68) + lh);
    return g + `<rect x="${cx - lw / 2}" y="${iy + 5}" width="${lw}" height="${lh}" rx="${lh / 2}" fill="${color}"/>` +
      text(label, cx, iy + 5 + lh / 2, lh * .68, '#fff') +
      (body ? block(body, cx, iy + 5 + lh + (ih - lh - 9) / 2, iw - 22, ih - lh - 16, ink) : '');
  }

  // 약속판: A4 한 장에 제목과 번호 붙은 약속들
  function poster(pw, ph, items) {
    const chalk = state.deco === 'chalk';
    const [bg, head, box, ink] = { frame: ['#f3e6f5', '#e8767a', '#fff', '#22120c'], sky: ['#bfe3ff', '#2e7d4f', '#fff', '#22120c'], chalk: ['#2f5d46', '#a9763f', '#3d7057', '#fff'], note: ['#fffdf4', '#2f78c4', '#fff', '#22120c'] }[state.deco];
    const marks = ['🌟', '🌷', '🍀', '🎈', '🍎', '🐥', '🌈', '🎵'];
    const th = ph * .14, rh = Math.min((ph - th - 22) / items.length, ph * .16);
    let g = `<rect x="5" y="5" width="${pw - 10}" height="${ph - 10}" rx="8" fill="${bg}"${chalk ? ' stroke="#a9763f" stroke-width="4"' : ''}/>` +
      `<rect x="${pw * .12}" y="11" width="${pw * .76}" height="${th - 8}" rx="${(th - 8) / 2}" fill="${head}"/>` +
      block(state.ptitle, pw / 2, 11 + (th - 8) / 2, pw * .66, th - 10, '#fff');
    items.forEach((it, i) => {
      const y = 11 + th + i * rh, h = rh - 4, cy = y + h / 2;
      g += `<rect x="12" y="${y}" width="${pw - 24}" height="${h}" rx="6" fill="${box}" stroke="${head}" stroke-width=".8"/>` +
        text(marks[i % marks.length], 12 + h * .55, cy, Math.min(h * .5, 16), '#222') +
        block(it, 12 + h + (pw - 24 - h - 6) / 2, cy, pw - 24 - h - 8, h - 4, ink);
    });
    return g;
  }

  const list = () => (state.mode === 'promise' ? state.promises : state.cards).split('\n').map(s => s.trim()).filter(Boolean);
  function pages() {
    const [pw, ph] = state.orient === 'l' ? [297, 210] : [210, 297], per = +state.per, items = list(), out = [];
    const h = (ph - 8) / per;
    if (state.mode === 'promise') {
      if (items.length) out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pw} ${ph}" width="${pw}mm" height="${ph - .3}mm">${poster(pw, ph, items.slice(0, 10))}</svg>`);
      return { pw, ph, out };
    }
    for (let i = 0; i < items.length; i += per) {
      const body = items.slice(i, i + per).map((l, j) => card(l, i + j, 0, 4 + j * h, pw, h)).join('');
      out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pw} ${ph}" width="${pw}mm" height="${ph - .3}mm">${body}</svg>`);
    }
    return { pw, ph, out };
  }

  function render() {
    const promise = state.mode === 'promise';
    $('promiseBox').hidden = !promise; $('cardsBox').hidden = promise; $('per').disabled = promise;
    $('pPromise').setAttribute('aria-pressed', promise);
    const p = pages();
    $('preview').innerHTML = p.out.join('');
    $('info').textContent = list().length ? (promise ? `약속 ${Math.min(list().length, 10)}개 · A4 1장${list().length > 10 ? ' (10개까지 들어가요)' : ''}` : `카드 ${list().length}개 · A4 ${p.out.length}장`) : '카드에 넣을 글을 적어 주세요.';
    $('go').disabled = !list().length;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { }
  }
  const fontReady = () => document.fonts.load(`100px "${state.font}"`, state.cards + state.ptitle + state.promises || '가').catch(() => { });
  const update = () => fontReady().then(render);

  function fillPrint() {
    const p = pages();
    $('page').textContent = `@page{size:${p.pw}mm ${p.ph}mm;margin:0}@media print{html,body{margin:0}}`;
    $('print').innerHTML = p.out.map(s => `<section class="sheet">${s}</section>`).join('');
  }

  const KEYS = ['cards', 'per', 'orient', 'deco', 'font', 'ptitle', 'promises'];
  KEYS.forEach(k => {
    const el = $(k);
    el.value = state[k];
    el.addEventListener('input', () => { state[k] = el.value; update(); });
  });
  const preset = (cards, per) => { state.mode = 'card'; state.cards = $('cards').value = cards; state.per = $('per').value = per; update(); };
  $('pGoal').onclick = () => preset(GOAL, '2');
  $('pMorning').onclick = () => preset(MORNING, '2');
  $('pPromise').onclick = () => { state.mode = 'promise'; update(); };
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
