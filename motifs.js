// 이름표·편지지가 함께 쓰는 배경 무늬. [바탕색, 무늬색들, 무늬]
window.MOTIFS = (function () {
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
  return BG;
})();
