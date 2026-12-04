/**
 * Vector saree artwork — the fallback shown until real photographs are added
 * (see PHOTO_GUIDE.md). Generated from each product's palette.
 */
import type { Accessory, Palette, Product, View } from '../types';
import { isAccessory } from '../types';

let counter = 0;
const uid = (p: string) => `${p}${++counter}`;

export function shade(hex: string, amt: number): string {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const num = parseInt(h, 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v + (amt < 0 ? v * amt : (255 - v) * amt))));
  const r = f(num >> 16), g = f((num >> 8) & 255), b = f(num & 255);
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

type MotifKind = 'buti' | 'paisley' | 'floral' | 'sequin' | 'plain' | 'stripes' | 'checks';

function motif(kind: MotifKind, x: number, y: number, s: number, c: string, bg: string): string {
  switch (kind) {
    case 'buti':
      return `<path d="M${x} ${y - s}L${x + s * 0.7} ${y}L${x} ${y + s}L${x - s * 0.7} ${y}Z" fill="${c}"/><circle cx="${x}" cy="${y}" r="${s * 0.22}" fill="${bg}"/>`;
    case 'paisley':
      return `<g transform="translate(${x} ${y}) rotate(35) scale(${s / 10})"><path d="M0 -10C9 -10 11 2 3 9C-3 14 -9 8 -6 2C-4 -2 0 -1 0 2C0 5 -3 5 -3 3" fill="${c}"/><circle cx="1" cy="-2" r="2.2" fill="${bg}"/></g>`;
    case 'floral': {
      let out = `<g transform="translate(${x} ${y})">`;
      for (let i = 0; i < 5; i++) {
        const a = ((i * 72 - 90) * Math.PI) / 180;
        out += `<circle cx="${(Math.cos(a) * s * 0.5).toFixed(1)}" cy="${(Math.sin(a) * s * 0.5).toFixed(1)}" r="${s * 0.36}" fill="${c}" opacity=".92"/>`;
      }
      return out + `<circle r="${s * 0.22}" fill="${bg}"/></g>`;
    }
    case 'sequin':
      return `<circle cx="${x}" cy="${y}" r="${s * 0.16}" fill="${c}"/>`;
    default:
      return '';
  }
}

function motifField(kind: MotifKind, x0: number, y0: number, x1: number, y1: number, step: number, c: string, bg: string, size: number): string {
  if (kind === 'plain') return '';
  let out = '';
  let row = 0;
  for (let y = y0; y <= y1; y += step) {
    for (let x = x0 + (row % 2 ? step / 2 : 0); x <= x1; x += step) out += motif(kind, x, y, size, c, bg);
    row++;
  }
  return out;
}

const motifKindFor = (p: Palette): MotifKind =>
  p.pattern === 'plain' || p.pattern === 'stripes' || p.pattern === 'checks' || p.pattern === 'sequin' ? 'buti' : p.pattern;

function patternOverlay(p: Palette, x0: number, y0: number, x1: number, y1: number): string {
  const k = p.pattern;
  if (k === 'stripes') {
    let o = '';
    for (let x = x0 + 12; x < x1; x += 26) o += `<rect x="${x}" y="${y0}" width="5" height="${y1 - y0}" fill="${p.zari}" opacity=".55"/>`;
    return o;
  }
  if (k === 'checks') {
    let o = '';
    for (let x = x0 + 10; x < x1; x += 30) o += `<rect x="${x}" y="${y0}" width="3" height="${y1 - y0}" fill="${p.zari}" opacity=".55"/>`;
    for (let y = y0 + 10; y < y1; y += 30) o += `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="3" fill="${p.zari}" opacity=".55"/>`;
    return o;
  }
  if (k === 'sequin') return motifField('sequin', x0 + 10, y0 + 10, x1, y1, 16, p.zari, p.body, 14);
  return motifField(k, x0 + 24, y0 + 26, x1 - 8, y1, k === 'floral' ? 50 : 46, p.zari, p.body, k === 'paisley' ? 15 : 12);
}

function borderStrip(p: Palette, x: number, y: number, w: number, h: number): string {
  const mid = y + h / 2;
  let o =
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${p.border}"/>` +
    `<rect x="${x}" y="${y + 5}" width="${w}" height="3" fill="${p.zari}"/>` +
    `<rect x="${x}" y="${y + h - 8}" width="${w}" height="3" fill="${p.zari}"/>`;
  const kind = motifKindFor(p);
  for (let i = x + 18; i < x + w; i += 30) o += motif(kind, i, mid, Math.min(11, h / 4), p.zari, p.border);
  if (h > 60) {
    o += `<rect x="${x}" y="${y + 13}" width="${w}" height="1.5" fill="${p.zari}" opacity=".7"/>` +
      `<rect x="${x}" y="${y + h - 15}" width="${w}" height="1.5" fill="${p.zari}" opacity=".7"/>`;
  }
  return o;
}

const bodyGradient = (id: string, p: Palette) => {
  const bottom = p.body2 || shade(p.body, -0.18);
  const top = p.body2 ? p.body : shade(p.body, 0.06);
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>`;
};

const pleatGradient = (id: string, x: number) =>
  `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x}" y1="0" x2="${x + 44}" y2="0" spreadMethod="repeat">` +
  `<stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset=".35" stop-color="#000" stop-opacity="0"/>` +
  `<stop offset=".6" stop-color="#fff" stop-opacity=".13"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient>`;

/** Saree hung on a rod. `back` shows the reverse: plain body, mirrored. */
function front(p: Palette, viewBox = '0 0 400 560', tone = '#f6efe6', back = false, rod = true): string {
  const bg = uid('bg'), pl = uid('pl'), cp = uid('cp');
  const bh = p.wide ? 96 : 70;
  const by = 515 - bh;
  const shape = 'M60 46H340V508Q310 528 275 510T205 512T135 510T60 510Z';
  const pallu = p.pallu || shade(p.body, -0.12);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`;
  s += `<defs>${bodyGradient(bg, p)}${pleatGradient(pl, 60)}<clipPath id="${cp}"><path d="${shape}"/></clipPath></defs>`;
  s += `<rect width="400" height="560" fill="${tone}"/>`;
  if (rod) {
    s += `<ellipse cx="200" cy="540" rx="150" ry="11" fill="#000" opacity=".08"/>`;
    s += `<rect x="48" y="30" width="304" height="7" rx="3.5" fill="#2b2b2d"/><circle cx="46" cy="33.5" r="7" fill="#3a3a3c"/><circle cx="354" cy="33.5" r="7" fill="#3a3a3c"/>`;
  }
  s += `<g clip-path="url(#${cp})"${back ? ' transform="translate(400 0) scale(-1 1)"' : ''}>`;
  s += `<rect x="60" y="40" width="280" height="500" fill="url(#${bg})"/>`;
  if (!back) s += patternOverlay(p, 74, 56, 326, by - 118);
  s += `<rect x="60" y="${by - 112}" width="280" height="104" fill="${pallu}"/>`;
  s += `<rect x="60" y="${by - 112}" width="280" height="4" fill="${p.zari}"/>`;
  s += `<rect x="60" y="${by - 14}" width="280" height="3" fill="${p.zari}"/>`;
  for (let x = 74; x < 330; x += 22) s += `<rect x="${x}" y="${by - 98}" width="6" height="76" fill="${p.zari}" opacity="${back ? '.18' : '.32'}"/>`;
  if (!back) s += motifField(motifKindFor(p), 84, by - 76, 326, by - 20, 40, p.zari, pallu, 11);
  s += borderStrip(p, 60, by, 280, bh);
  s += `<rect x="60" y="40" width="14" height="500" fill="${p.border}"/><rect x="66" y="40" width="2.5" height="500" fill="${p.zari}"/>`;
  s += `<rect x="326" y="40" width="14" height="500" fill="${p.border}"/><rect x="331.5" y="40" width="2.5" height="500" fill="${p.zari}"/>`;
  s += `<rect x="60" y="40" width="280" height="500" fill="url(#${pl})"/>`;
  s += '</g></svg>';
  return s;
}

/** Saree draped on a dress form. */
function drape(p: Palette, tone = '#f2e9de'): string {
  const bg = uid('bg'), pl = uid('pl'), cp = uid('cp');
  const pallu = p.pallu || shade(p.body, -0.12);
  const skin = '#e4d6c8';
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`;
  s += `<defs>${bodyGradient(bg, p)}${pleatGradient(pl, 90)}<clipPath id="${cp}"><path d="M118 296Q98 420 84 544H316Q302 420 282 296Z"/></clipPath></defs>`;
  s += `<rect width="400" height="560" fill="${tone}"/><ellipse cx="200" cy="548" rx="130" ry="9" fill="#000" opacity=".1"/>`;
  s += `<rect x="192" y="40" width="16" height="64" rx="8" fill="#cbbfb2"/>`;
  s += `<path d="M148 112Q200 92 252 112L284 196Q290 250 268 300H132Q110 250 116 196Z" fill="${skin}"/>`;
  s += `<path d="M150 114Q200 96 250 114L274 168L254 184L250 232Q200 244 150 232L146 184L126 168Z" fill="${p.blouse}"/>`;
  s += `<path d="M170 106Q200 128 230 106" fill="none" stroke="${p.zari}" stroke-width="2.5" opacity=".9"/>`;
  s += `<path d="M146 232Q200 246 254 232" fill="none" stroke="${p.zari}" stroke-width="2" opacity=".8"/>`;
  s += `<g clip-path="url(#${cp})"><rect x="80" y="290" width="240" height="260" fill="url(#${bg})"/>`;
  s += patternOverlay(p, 92, 306, 308, 470);
  s += borderStrip(p, 80, 470, 240, p.wide ? 80 : 62);
  s += `<rect x="80" y="290" width="240" height="260" fill="url(#${pl})"/></g>`;
  for (let i = 0; i < 7; i++) {
    const x = 168 + i * 9;
    s += `<path d="M${x} 262L${x - 7 + i * 2.3} 330" stroke="${shade(p.body, -0.35)}" stroke-width="2" opacity=".5" fill="none"/>`;
  }
  s += `<path d="M128 262Q200 282 272 262L280 304Q200 326 120 304Z" fill="${p.body}"/><path d="M120 304Q200 326 280 304" stroke="${p.zari}" stroke-width="2.5" fill="none"/>`;
  s += `<path d="M136 108L180 104L296 300L300 556L248 556L244 322Z" fill="${pallu}"/>`;
  s += `<path d="M136 108L244 322L248 556" stroke="${p.zari}" stroke-width="3" fill="none"/><path d="M180 104L296 300L300 556" stroke="${p.zari}" stroke-width="3" fill="none"/>`;
  s += `<g opacity=".9">${motifField(motifKindFor(p), 262, 360, 292, 540, 38, p.zari, pallu, 9)}</g>`;
  s += `<rect x="248" y="500" width="52" height="56" fill="${p.border}"/><rect x="248" y="504" width="52" height="3" fill="${p.zari}"/></svg>`;
  return s;
}

function piece(a: Accessory): string {
  const c = a.color, ac = a.accent;
  let g: string;
  if (a.kind === 'blouse') {
    g = `<path d="M30 28L50 20Q60 30 70 20L90 28L104 54L88 62L84 100H36L32 62L16 54Z" fill="${c}"/><path d="M50 20Q60 34 70 20" stroke="${ac}" stroke-width="2" fill="none"/>`;
  } else if (a.kind === 'jhumka') {
    g = `<g fill="${c}"><circle cx="42" cy="36" r="6"/><path d="M26 52Q42 40 58 52L54 76H30Z"/><circle cx="42" cy="84" r="5"/><circle cx="82" cy="36" r="6"/><path d="M66 52Q82 40 98 52L94 76H70Z"/><circle cx="82" cy="84" r="5"/></g>`;
  } else if (a.kind === 'choker') {
    g = `<path d="M18 38Q60 88 102 38" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M18 38Q60 88 102 38" stroke="${ac}" stroke-width="2" fill="none" stroke-dasharray="1 7" stroke-linecap="round"/><path d="M60 88L52 74L60 62L68 74Z" fill="${ac}"/><circle cx="60" cy="75" r="2.6" fill="${c}"/>`;
  } else if (a.kind === 'ottiyanam') {
    g = `<ellipse cx="60" cy="62" rx="46" ry="20" fill="none" stroke="${c}" stroke-width="12"/><ellipse cx="60" cy="62" rx="46" ry="20" fill="none" stroke="${ac}" stroke-width="2.4" stroke-dasharray="3 6"/><path d="M60 82L52 94L60 106L68 94Z" fill="${ac}"/><circle cx="60" cy="94" r="2.6" fill="${c}"/>`;
  } else {
    g = `<g fill="none" stroke="${c}" stroke-width="6"><circle cx="45" cy="60" r="22"/><circle cx="75" cy="60" r="22"/></g><g fill="none" stroke="${ac}" stroke-width="2" stroke-dasharray="3 5"><circle cx="45" cy="60" r="22"/><circle cx="75" cy="60" r="22"/></g>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="120" height="120" fill="#f6efe6"/>${g}</svg>`;
}

/** Folded sarees on shelves (store imagery). */
export function shelfArt(palettes: Palette[]): string {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`;
  s += `<rect width="440" height="520" fill="#efe4d6"/><rect x="20" y="20" width="400" height="480" rx="6" fill="#e4d4c0"/>`;
  [64, 214, 364].forEach((y, si) => {
    s += `<rect x="20" y="${y + 122}" width="400" height="10" fill="#9b7a4b"/><rect x="20" y="${y + 132}" width="400" height="5" fill="#000" opacity=".1"/>`;
    let x = 36;
    for (let i = 0; i < 4; i++) {
      const p = palettes[(si * 4 + i) % palettes.length];
      s += `<g transform="translate(${x} ${y + 6})">`;
      for (let r = 0; r < 4; r++) {
        const yy = r * 29;
        const col = r % 2 ? p.body : p.body2 || shade(p.body, 0.04);
        s += `<rect y="${yy}" width="84" height="27" rx="3" fill="${col}"/><rect y="${yy + 19}" width="84" height="8" fill="${p.border}"/><rect y="${yy + 22}" width="84" height="1.6" fill="${p.zari}"/><rect y="${yy}" width="84" height="27" rx="3" fill="#000" opacity="${0.04 * r}"/>`;
      }
      s += '</g>';
      x += 96;
    }
  });
  return s + '</svg>';
}

/** A blouse piece, front or back. */
function blouseArt(p: Palette, back: boolean, tone = '#f6efe6'): string {
  const bg = uid('bg'), cp = uid('cp');
  const shape = back
    ? 'M110 130L168 108Q200 168 232 108L290 130L350 222L302 262L290 240V448Q200 480 110 448V240L98 262L50 222Z'
    : 'M110 130L168 108Q200 160 232 108L290 130L350 222L302 262L290 240V448Q200 480 110 448V240L98 262L50 222Z';
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`;
  s += `<defs>${bodyGradient(bg, p)}<clipPath id="${cp}"><path d="${shape}"/></clipPath></defs>`;
  s += `<rect width="400" height="560" fill="${tone}"/>`;
  s += `<g clip-path="url(#${cp})"><rect x="40" y="100" width="320" height="400" fill="url(#${bg})"/>`;
  s += patternOverlay(p, 100, 150, 300, 430);
  s += `<rect x="40" y="426" width="320" height="30" fill="${p.border}"/><rect x="40" y="432" width="320" height="3" fill="${p.zari}"/>`;
  s += `<rect x="40" y="206" width="70" height="26" fill="${p.border}" transform="rotate(-24 75 220)"/><rect x="290" y="206" width="70" height="26" fill="${p.border}" transform="rotate(24 325 220)"/></g>`;
  s += back
    ? `<path d="M168 108Q200 168 232 108" fill="none" stroke="${p.zari}" stroke-width="3"/><path d="M178 150Q200 200 222 150" fill="none" stroke="${p.zari}" stroke-width="2" opacity=".7"/><path d="M178 160C170 200 168 230 176 262M222 160C230 200 232 230 224 262" stroke="${p.zari}" stroke-width="2.5" fill="none"/><circle cx="176" cy="266" r="5" fill="${p.zari}"/><circle cx="224" cy="266" r="5" fill="${p.zari}"/>`
    : `<path d="M168 108Q200 160 232 108" fill="none" stroke="${p.zari}" stroke-width="3"/>`;
  s += '</svg>';
  return s;
}

const embed = (svg: string, x: number, y: number, w: number, h: number): string =>
  svg.replace('viewBox="0 0 400 560" preserveAspectRatio="xMidYMid slice"', `x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 400 560" preserveAspectRatio="xMidYMax meet"`);

/** Wide heritage-showroom scene for the hero: arches, silk-stacked shelves, draped mannequins. */
export function showroomArt(shelfPalettes: Palette[], mannequins: Palette[]): string {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`;
  s += `<defs><linearGradient id="sr-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a1020"/><stop offset="1" stop-color="#1f0810"/></linearGradient>` +
    `<linearGradient id="sr-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1912"/><stop offset="1" stop-color="#140808"/></linearGradient>` +
    `<radialGradient id="sr-glow" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>`;
  s += `<rect width="1600" height="900" fill="url(#sr-wall)"/>`;
  // arched niches in the back wall
  [160, 520, 880, 1240].forEach((x) => {
    s += `<path d="M${x} 560V250Q${x} 130 ${x + 150} 130T${x + 300} 250V560Z" fill="#2a0b14" stroke="#b8924f" stroke-width="4" opacity=".9"/>` +
      `<path d="M${x + 22} 560V256Q${x + 22} 156 ${x + 150} 156T${x + 278} 256V560Z" fill="none" stroke="#d9bd84" stroke-width="1.5" opacity=".55"/>`;
  });
  s += `<rect y="560" width="1600" height="340" fill="url(#sr-floor)"/><rect y="560" width="1600" height="5" fill="#b8924f" opacity=".5"/>`;
  s += `<ellipse cx="900" cy="300" rx="620" ry="320" fill="url(#sr-glow)"/>`;
  // silk-stacked shelves (left and right)
  const shelfAt = (x0: number) => {
    let o = '';
    [150, 300, 450, 600].forEach((y, si) => {
      o += `<rect x="${x0}" y="${y + 112}" width="360" height="12" fill="#6b4a2a"/><rect x="${x0}" y="${y + 124}" width="360" height="5" fill="#000" opacity=".3"/>`;
      for (let i = 0; i < 4; i++) {
        const p = shelfPalettes[(si * 4 + i + (x0 > 800 ? 3 : 0)) % shelfPalettes.length];
        o += `<g transform="translate(${x0 + 8 + i * 88} ${y + 8})">`;
        for (let r = 0; r < 4; r++) {
          const yy = r * 26;
          o += `<rect y="${yy}" width="80" height="24" rx="3" fill="${r % 2 ? p.body : p.body2 || shade(p.body, 0.05)}"/><rect y="${yy + 16}" width="80" height="8" fill="${p.border}"/><rect y="${yy + 19}" width="80" height="1.5" fill="${p.zari}"/>`;
        }
        o += '</g>';
      }
    });
    return o;
  };
  s += shelfAt(20) + shelfAt(1220);
  // mannequins
  const spots: [number, number, number, number][] = [[560, 330, 340, 500], [790, 290, 380, 560], [1050, 330, 340, 500]];
  mannequins.slice(0, 3).forEach((p, i) => {
    const [x, y, w, h] = spots[i];
    s += `<ellipse cx="${x + w / 2}" cy="${y + h - 6}" rx="${w * 0.36}" ry="12" fill="#000" opacity=".4"/>` + embed(drape(p, 'none'), x, y, w, h);
  });
  return s + '</svg>';
}

/** Returns SVG markup for an item. `tone` overrides the backdrop colour. */
export function renderArt(item: Product | Accessory, view: View = 'front', tone?: string): string {
  if (isAccessory(item)) return piece(item);
  const p = item.palette;
  if (item.category === 'blouse') return blouseArt(p, view === 'back', view === 'hung' ? 'none' : tone);
  if (view === 'drape') return drape(p, tone);
  if (view === 'detail') return front(p, '120 300 200 267', tone);
  if (view === 'back') return front(p, '0 0 400 560', tone, true);
  if (view === 'hung') return front(p, '54 38 292 494', 'none', false, false);
  return front(p, '0 0 400 560', tone);
}
