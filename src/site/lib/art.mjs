// Original SVG illustrations, generated at build time. No third-party logos or photos.

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
const hash = (str) => [...str].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

function towers(r, { count, x0, x1, base, minH, maxH, minW, maxW, fill, light, windows }) {
  let out = '';
  const step = (x1 - x0) / count;
  for (let i = 0; i < count; i++) {
    const w = minW + r() * (maxW - minW);
    const h = minH + r() * (maxH - minH);
    const x = x0 + i * step + r() * step * 0.4;
    const y = base - h;
    out += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${fill}"/>`;
    out += `<rect x="${(x + w - w * 0.22).toFixed(1)}" y="${y.toFixed(1)}" width="${(w * 0.22).toFixed(1)}" height="${h.toFixed(1)}" fill="${light}" opacity=".35"/>`;
    if (r() > 0.55) out += `<rect x="${(x + w * 0.3).toFixed(1)}" y="${(y - 10).toFixed(1)}" width="${(w * 0.4).toFixed(1)}" height="10" fill="${fill}"/>`;
    if (windows) {
      for (let wy = y + 12; wy < base - 14; wy += 16) {
        for (let wx = x + 6; wx < x + w - 10; wx += 10) {
          if (r() > 0.62) out += `<rect x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="4" height="6" fill="${windows}" opacity=".8"/>`;
        }
      }
    }
  }
  return out;
}

// A dome and minaret silhouette, a nod to Delhi's older skyline.
function heritage(x, base, s, fill, light) {
  return `<g transform="translate(${x} ${base}) scale(${s})">
    <rect x="-90" y="-70" width="180" height="70" fill="${fill}"/>
    <path d="M-60 -70 Q-60 -150 0 -165 Q60 -150 60 -70 Z" fill="${fill}"/>
    <path d="M20 -150 Q55 -130 60 -70 L40 -70 Q38 -120 20 -150 Z" fill="${light}" opacity=".3"/>
    <rect x="-3" y="-188" width="6" height="24" fill="${fill}"/>
    <circle cx="0" cy="-190" r="5" fill="${fill}"/>
    <rect x="-130" y="-190" width="18" height="190" fill="${fill}"/>
    <path d="M-134 -190 L-108 -190 L-112 -200 L-130 -200 Z" fill="${fill}"/>
    <rect x="112" y="-190" width="18" height="190" fill="${fill}"/>
    <path d="M108 -190 L134 -190 L130 -200 L112 -200 Z" fill="${fill}"/>
    <path d="M-40 0 L-40 -40 Q0 -70 40 -40 L40 0 Z" fill="${light}" opacity=".18"/>
  </g>`;
}

export function heroSVG() {
  const r = rng(2026);
  const W = 1600, H = 520, base = 430;
  const far = towers(r, { count: 30, x0: 0, x1: W, base, minH: 80, maxH: 210, minW: 30, maxW: 60, fill: '#e3b9a6', light: '#fff' });
  const mid = towers(r, { count: 16, x0: 520, x1: W, base, minH: 140, maxH: 330, minW: 46, maxW: 82, fill: '#b9583a', light: '#f3cdb9', windows: '#fbe3d6' });
  const midL = towers(r, { count: 4, x0: 0, x1: 300, base, minH: 120, maxH: 230, minW: 46, maxW: 70, fill: '#b9583a', light: '#f3cdb9', windows: '#fbe3d6' });
  const near = towers(r, { count: 9, x0: 0, x1: W, base: base + 6, minH: 40, maxH: 110, minW: 60, maxW: 120, fill: '#7a2a19', light: '#c46a4d' });
  // Elevated metro line in the foreground.
  let piers = '';
  for (let x = 40; x < W; x += 120) piers += `<rect x="${x}" y="${base - 58}" width="14" height="64" fill="#5c1e12"/><rect x="${x - 10}" y="${base - 62}" width="34" height="8" fill="#5c1e12"/>`;
  const train = `<g transform="translate(980 ${base - 92})"><rect width="420" height="30" rx="10" fill="#f6f1ee"/><rect y="20" width="420" height="5" fill="#1f5fbf"/>${Array.from({ length: 12 }, (_, i) => `<rect x="${18 + i * 33}" y="6" width="20" height="10" rx="2" fill="#2b3440"/>`).join('')}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t">
  <title id="t">Illustrated Delhi NCR skyline with an older domed monument, residential towers and an elevated metro line</title>
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe9df"/><stop offset=".7" stop-color="#f6d3c1"/><stop offset="1" stop-color="#eebda6"/></linearGradient>
    <radialGradient id="sun" cx=".22" cy=".55" r=".35"><stop offset="0" stop-color="#fff6ef"/><stop offset="1" stop-color="#fff6ef" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  <rect width="${W}" height="${H}" fill="url(#sun)"/>
  <circle cx="350" cy="250" r="62" fill="#fff4ec" opacity=".9"/>
  ${far}
  ${heritage(420, base, 1.25, '#8f3520', '#f7c9b3')}
  ${midL}${mid}
  <rect x="0" y="${base - 66}" width="${W}" height="12" fill="#5c1e12"/>
  ${train}
  ${piers}
  ${near}
  <rect x="0" y="${base + 6}" width="${W}" height="${H - base}" fill="#5c1e12"/>
  <rect x="0" y="${base + 6}" width="${W}" height="4" fill="#a3472c"/>
</svg>`;
}

export function citySVG(city) {
  const r = rng(hash(city.slug));
  const W = 800, H = 420, base = 360;
  const h = city.hue;
  const sky = `hsl(${h} 45% 93%)`, far = `hsl(${h} 30% 78%)`, mid = `hsl(${h} 38% 42%)`, near = `hsl(${h} 40% 24%)`;
  const farT = towers(r, { count: 14, x0: 0, x1: W, base, minH: 70, maxH: 180, minW: 30, maxW: 56, fill: far, light: '#fff' });
  const midT = towers(r, { count: 9, x0: 0, x1: W, base, minH: 110, maxH: 260, minW: 44, maxW: 76, fill: mid, light: `hsl(${h} 50% 80%)`, windows: `hsl(${h} 60% 92%)` });
  const nearT = towers(r, { count: 6, x0: 0, x1: W, base: base + 4, minH: 30, maxH: 80, minW: 70, maxW: 130, fill: near, light: `hsl(${h} 35% 45%)` });
  const extra = city.slug === 'delhi' ? heritage(620, base, 0.9, near, `hsl(${h} 50% 80%)`) : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t">
  <title id="t">Illustrated skyline for ${city.name}</title>
  <rect width="${W}" height="${H}" fill="${sky}"/>
  <circle cx="${120 + r() * 520}" cy="110" r="40" fill="#fff" opacity=".8"/>
  ${farT}${extra}${midT}${nearT}
  <rect x="0" y="${base + 4}" width="${W}" height="${H - base}" fill="${near}"/>
</svg>`;
}

export function monogramSVG(dev) {
  const words = dev.name.replace(/[()]/g, '').split(/\s+/).filter(Boolean);
  const initials = (words.length === 1 ? words[0].slice(0, 3) : words.slice(0, 2).map((w) => w[0]).join('')).toUpperCase();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240" role="img" aria-labelledby="t">
  <title id="t">${dev.name} monogram</title>
  <rect width="240" height="240" rx="28" fill="#171721"/>
  <rect x="0" y="170" width="240" height="70" fill="#22222e"/>
  <path d="M0 170 L240 170" stroke="#c4643f" stroke-width="6"/>
  <text x="120" y="132" text-anchor="middle" font-family="Archivo, Arial, sans-serif" font-weight="600" font-stretch="118%" font-size="${initials.length > 2 ? 60 : 78}" fill="#f4efe6">${initials}</text>
</svg>`;
}

export function genericSVG(seed, label) {
  return citySVG({ slug: seed, name: label, hue: 14 }).replace(`Illustrated skyline for ${label}`, label);
}

// Branded project tile, used when no official photo is on file. Line-drawn towers under an arch,
// with the developer and project names. Palette varies by developer so cards do not repeat.
const TILE_PALETTES = [['#421d24', '#2a1217', '#d9b77e'], ['#0c4243', '#072a2b', '#d9b77e'], ['#22222c', '#121218', '#c9a46a']];
const xmlEsc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export function tileSVG({ project, developer, place, seed }) {
  const [bg, bg2, brass] = TILE_PALETTES[hash(seed || developer) % TILE_PALETTES.length];
  const r = rng(hash(project));
  let lines = '';
  const n = 5 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const w = 70 + r() * 60, h = 220 + r() * 300, x = 900 + i * 115 + r() * 20, y = 820 - h;
    lines += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}"/>`;
    for (let k = y + 30; k < 800; k += 34) lines += `<path d="M${(x + 12).toFixed(0)} ${k.toFixed(0)}H${(x + w - 12).toFixed(0)}"/>`;
  }
  const big = project.length > 24 ? 92 : project.length > 16 ? 112 : 132;
  const X = 180, Y = 470;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" role="img" aria-label="${xmlEsc(project)} by ${xmlEsc(developer)}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="${bg2}"/></linearGradient></defs>
<rect width="1600" height="900" fill="url(#g)"/>
<g fill="none" stroke="${brass}" stroke-width="2.5" opacity=".22">${lines}</g>
<path d="M860 820V420C860 300 1000 220 1170 170C1340 220 1500 300 1500 420V820" fill="none" stroke="${brass}" stroke-width="3.5" opacity=".45"/>
<path d="M0 820H1600" stroke="${brass}" stroke-width="3" opacity=".45"/>
<path d="M${X} ${Y - 90}h70" stroke="${brass}" stroke-width="5"/>
<text x="${X}" y="${Y - 30}" fill="${brass}" font-family="Inter,Helvetica,Arial,sans-serif" font-size="44" font-weight="600" letter-spacing="7">${xmlEsc(developer.toUpperCase())}</text>
<text x="${X - 4}" y="${Y + big}" fill="#f2f0eb" font-family="Inter,Helvetica,Arial,sans-serif" font-size="${big}" font-weight="500" letter-spacing="-2">${xmlEsc(project)}</text>
<text x="${X}" y="${Y + big + 80}" fill="#f2f0eb" opacity=".75" font-family="Inter,Helvetica,Arial,sans-serif" font-size="50">${xmlEsc(place)}</text>
</svg>`;
}
