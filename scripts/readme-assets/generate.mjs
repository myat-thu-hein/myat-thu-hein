/* ==================================================================
   Builds the animated SVGs used by the profile README (assets/*.svg).
   Every image comes in a dark and a light version.

     cd scripts/readme-assets && npm install && npm run build

   Text is converted to outlines (Geist and Geist Mono, the portfolio
   fonts), so the images look the same on every device. To change any
   wording, edit the data below and run the build again.
   ================================================================== */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import * as fontkit from 'fontkit'
import * as si from 'simple-icons'
import sharp from 'sharp'
import { decompress } from 'wawoff2'

const require = createRequire(import.meta.url)
const here = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.resolve(process.argv[2] || path.join(here, '../../assets'))
fs.mkdirSync(OUT, { recursive: true })

/* ----------------------------- Content ----------------------------- */

const ME = {
  name: 'Myat Thu Hein',
  roles: ['Software Engineer', 'Full-Stack Developer', 'AI-powered Apps'],
  tagline: 'I build and deploy full-stack apps and build AI into them.',
}

const STACK = [
  { title: 'Languages', icon: 'file-code-2', skills: [['TypeScript', 'si:Typescript'], ['JavaScript', 'si:Javascript'], ['Python', 'si:Python'], ['SQL', 'lu:database'], ['Java', 'si:Openjdk'], ['HTML5', 'si:Html5'], ['CSS3', 'si:Css3']] },
  { title: 'Frontend', icon: 'monitor-smartphone', skills: [['React', 'si:React'], ['Next.js', 'si:Nextdotjs'], ['Tailwind CSS', 'si:Tailwindcss'], ['Responsive design', 'lu:monitor-smartphone']] },
  { title: 'Backend', icon: 'server', skills: [['Node.js', 'si:Nodedotjs'], ['NestJS', 'si:Nestjs'], ['Express.js', 'si:Express'], ['FastAPI', 'si:Fastapi'], ['Django', 'si:Django'], ['RESTful APIs', 'lu:braces'], ['Server-Sent Events', 'lu:radio'], ['Auth.js', 'lu:key-round'], ['JWT', 'si:Jsonwebtokens']] },
  { title: 'Databases', icon: 'database', skills: [['PostgreSQL', 'si:Postgresql'], ['MySQL', 'si:Mysql'], ['MongoDB', 'si:Mongodb'], ['Redis', 'si:Redis'], ['Prisma', 'si:Prisma'], ['Drizzle ORM', 'si:Drizzle'], ['pgvector', 'lu:database-zap']] },
  { title: 'AI integration', icon: 'brain-circuit', skills: [['LLM APIs', 'lu:bot'], ['Claude API', 'si:Claude'], ['Vercel AI SDK', 'si:Vercel'], ['RAG', 'lu:sparkles'], ['Embeddings', 'lu:binary'], ['Vector search', 'lu:scan-search']] },
  { title: 'Tools & DevOps', icon: 'wrench', skills: [['Git', 'si:Git'], ['GitHub', 'si:Github'], ['Docker', 'si:Docker'], ['Linux (certified)', 'si:Linux'], ['Vercel', 'si:Vercel'], ['Render', 'si:Render']] },
]
const UIUX = {
  title: 'UI/UX design',
  icon: 'pen-tool',
  skills: [['Figma', 'si:Figma'], ['User research'], ['Personas'], ['Journey mapping'], ['Wireframing'], ['Prototyping'], ['Usability testing'], ['Design systems']],
}

const PROJECTS = [
  { slug: 'ai-interview-coach', title: 'AI Interview Coach', tagline: 'AI mock interviews with scored feedback', host: 'ai-interview-coach-zeta-ten.vercel.app', tech: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'PostgreSQL', 'Drizzle ORM', 'Auth.js', 'Vercel AI SDK', 'Recharts'] },
  { slug: 'docchat', title: 'DocChat', tagline: 'Chat with Your Documents', host: 'docchat-phi-nine.vercel.app', tech: ['RAG', 'Embeddings', 'Re-ranker', 'Claude API', 'Vercel', 'Render'] },
  { slug: 'shopshare', title: 'ShopShare', tagline: 'AI Multi-vendor Marketplace', host: 'shop-share-iota.vercel.app', tech: ['Next.js', 'NestJS', 'TypeScript', 'PostgreSQL', 'pgvector', 'Prisma', 'Redis', 'Stripe'] },
  { slug: 'smartpos', title: 'SmartPOS', tagline: 'Real-time POS & Restaurant Management', host: 'smartpos-jade.vercel.app', tech: ['Next.js', 'Python', 'FastAPI', 'PostgreSQL', 'Server-Sent Events', 'Docker'] },
]
/* Icons for project tech chips (names not listed in STACK) */
const TECH_ICONS = { Stripe: 'si:Stripe', Recharts: 'lu:chart-column', 'Re-ranker': 'lu:list-ordered' }

const CERTS = [
  { slug: 'ibm', title: 'IBM Full Stack Software Developer', issuer: 'IBM', mark: { text: 'IBM', color: '#0F62FE' } },
  { slug: 'linux', title: 'Linux System Administration', issuer: 'Edureka', icon: 'si:Linux' },
  { slug: 'google-it', title: 'Google IT Support', issuer: 'Google', icon: 'si:Google' },
  { slug: 'cisco', title: 'Network Fundamentals', issuer: 'Cisco', icon: 'si:Cisco' },
  { slug: 'google-ux', title: 'Google UX Design', issuer: 'Google', icon: 'si:Google' },
]

const LINKEDIN = 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z'
const BUTTONS = [
  { slug: 'portfolio', label: 'Portfolio', icon: 'lu:globe', primary: true },
  { slug: 'linkedin', label: 'LinkedIn', icon: 'raw:linkedin' },
  { slug: 'email', label: 'Email', icon: 'lu:mail' },
  { slug: 'resume', label: 'Resume (PDF)', icon: 'lu:file-text' },
]

const HEADINGS = [
  ['about', 'About me'],
  ['stack', 'Tech stack'],
  ['projects', 'Featured projects'],
  ['certifications', 'Certifications'],
  ['contributions', 'Contributions'],
  ['connect', "Let's connect"],
]

const FOOTER = 'Learning continuously. Building consistently. Growing one project at a time.'

/* ------------------------------ Themes ------------------------------ */

const THEMES = {
  dark: {
    bg: '#07080C', card: '#0C0E14', sunken: '#050609', fg: '#F5F5F7', muted: '#A1A1AA', subtle: '#8B8B94',
    line: '#FFFFFF', lineA: 0.085, tint: '#FFFFFF', tintA: 0.03,
    accent: '#7C6CFF', accentFg: '#A99CFF', accent2: '#22D3EE', accent2Fg: '#67E8F9', solid: '#5B4BEA', solid2: '#7C3AED',
    pink: '#F472B6', orbA: 0.42, orb2A: 0.24, gridA: 0.05,
  },
  light: {
    bg: '#FBFBFD', card: '#FFFFFF', sunken: '#F4F4F7', fg: '#0A0A12', muted: '#52525B', subtle: '#63636E',
    line: '#0A0A12', lineA: 0.09, tint: '#6A5AF9', tintA: 0.035,
    accent: '#6A5AF9', accentFg: '#4F3FD8', accent2: '#0891B2', accent2Fg: '#0E7490', solid: '#5B4BEA', solid2: '#7C3AED',
    pink: '#DB2777', orbA: 0.2, orb2A: 0.14, gridA: 0.06,
  },
}

/* ------------------------------- Fonts ------------------------------ */

async function loadFont(file) {
  const woff2 = require.resolve(file)
  const ttf = Buffer.from(await decompress(fs.readFileSync(woff2)))
  return fontkit.create(ttf)
}
const FONTS = {
  sans: await loadFont('@fontsource-variable/geist/files/geist-latin-wght-normal.woff2'),
  mono: await loadFont('@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2'),
}
const instances = new Map()
function face(family, weight) {
  const key = `${family}${weight}`
  if (!instances.has(key)) instances.set(key, FONTS[family].getVariation({ wght: weight }))
  return instances.get(key)
}

const r1 = (n) => String(Math.round(n * 10) / 10)
const r4 = (n) => String(Math.round(n * 10000) / 10000)

/* Glyphs are defined once per SVG (<path id>) and placed with <use>. */
let GLYPHS = null
const beginDoc = () => (GLYPHS = new Map())
const glyphDefs = () => [...GLYPHS.values()].map((g) => `<path id="${g.id}" d="${g.d}"/>`).join('')
function glyphRef(family, weight, g) {
  const key = `${family}${weight}-${g.id}`
  if (!GLYPHS.has(key)) {
    let d = ''
    for (const c of g.path.commands) {
      const a = c.args.map((v, j) => (j % 2 ? -Math.round(v) : Math.round(v)))
      if (c.command === 'moveTo') d += `M${a[0]} ${a[1]}`
      else if (c.command === 'lineTo') d += `L${a[0]} ${a[1]}`
      else if (c.command === 'quadraticCurveTo') d += `Q${a[0]} ${a[1]} ${a[2]} ${a[3]}`
      else if (c.command === 'bezierCurveTo') d += `C${a[0]} ${a[1]} ${a[2]} ${a[3]} ${a[4]} ${a[5]}`
      else if (c.command === 'closePath') d += 'Z'
    }
    GLYPHS.set(key, { id: `g${GLYPHS.size.toString(36)}`, d, empty: !d })
  }
  return GLYPHS.get(key)
}
async function doc(fn) {
  beginDoc()
  const svg = await fn()
  return svg.replace('<!--G-->', glyphDefs())
}

/** Measure a run of text in px. */
function measure(str, { family = 'sans', size = 16, weight = 400, tracking = 0 } = {}) {
  const f = face(family, weight)
  const run = f.layout(str)
  return (run.advanceWidth * size) / f.unitsPerEm + tracking * size * Math.max(0, run.glyphs.length - 1)
}

/** Text as one <path>. Returns { svg, width }. */
function text(str, { x = 0, y = 0, family = 'sans', size = 16, weight = 400, tracking = 0, fill = '#000', anchor = 'start', opacity, attrs = '', inline = false } = {}) {
  const f = face(family, weight)
  const s = size / f.unitsPerEm
  const run = f.layout(str)
  const width = measure(str, { family, size, weight, tracking })
  let pen = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x
  if (!inline && GLYPHS) {
    let uses = ''
    run.glyphs.forEach((g, i) => {
      const p = run.positions[i]
      const ref = glyphRef(family, weight, g)
      if (!ref.empty) uses += `<use href="#${ref.id}" transform="matrix(${r4(s)} 0 0 ${r4(s)} ${r1(pen + p.xOffset * s)} ${r1(y - p.yOffset * s)})"/>`
      pen += p.xAdvance * s + tracking * size
    })
    const op = opacity != null ? ` fill-opacity="${opacity}"` : ''
    return { svg: uses ? `<g fill="${fill}"${op}${attrs ? ' ' + attrs : ''}>${uses}</g>` : '', width }
  }
  let d = ''
  run.glyphs.forEach((g, i) => {
    const p = run.positions[i]
    const ox = pen + p.xOffset * s
    const oy = y - p.yOffset * s
    for (const c of g.path.commands) {
      const a = c.args
      const P = (j) => `${r1(ox + a[j] * s)} ${r1(oy - a[j + 1] * s)}`
      if (c.command === 'moveTo') d += `M${P(0)}`
      else if (c.command === 'lineTo') d += `L${P(0)}`
      else if (c.command === 'quadraticCurveTo') d += `Q${P(0)} ${P(2)}`
      else if (c.command === 'bezierCurveTo') d += `C${P(0)} ${P(2)} ${P(4)}`
      else if (c.command === 'closePath') d += 'Z'
    }
    pen += p.xAdvance * s + tracking * size
  })
  const op = opacity != null ? ` fill-opacity="${opacity}"` : ''
  return { svg: d ? `<path d="${d}" fill="${fill}"${op}${attrs ? ' ' + attrs : ''}/>` : '', width }
}

/** Greedy word wrap. */
function wrap(str, maxWidth, opts) {
  const lines = []
  let line = ''
  for (const word of str.split(' ')) {
    const next = line ? `${line} ${word}` : word
    if (line && measure(next, opts) > maxWidth) {
      lines.push(line)
      line = word
    } else line = next
  }
  if (line) lines.push(line)
  return lines
}

/* ------------------------------- Icons ------------------------------ */

function lucideInner(name) {
  const file = require.resolve(`lucide-static/icons/${name}.svg`)
  const src = fs.readFileSync(file, 'utf8')
  return src.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>[\s\S]*$/, '').replace(/\s*class="[^"]*"/g, '').replace(/\n\s*/g, '')
}
function lum(hex) {
  const n = parseInt(hex.replace('#', ''), 16)
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    v /= 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
function mix(hex, other, t) {
  const a = parseInt(hex.slice(1), 16)
  const b = parseInt(other.slice(1), 16)
  const ch = (sh) => Math.round(((a >> sh) & 255) * (1 - t) + ((b >> sh) & 255) * t)
  return '#' + [16, 8, 0].map((sh) => ch(sh).toString(16).padStart(2, '0')).join('').toUpperCase()
}
/** Brand colour that stays visible on the theme background. */
function brandColor(hex, T, theme) {
  const c = `#${hex}`
  if (theme === 'dark' && lum(c) < 0.06) return T.fg
  if (theme === 'light' && lum(c) > 0.55) return mix(c, '#000000', 0.3)
  return c
}
/** Any icon ref ('si:React', 'lu:bot', 'raw:linkedin') drawn at x,y with size. */
function icon(ref, x, y, size, T, theme, color) {
  if (!ref) return ''
  const [kind, name] = ref.split(':')
  if (kind === 'si' || kind === 'raw') {
    const data = kind === 'raw' ? { path: LINKEDIN, hex: '0A66C2' } : si[`si${name}`]
    if (!data) throw new Error(`Unknown simple-icon ${name}`)
    const fill = color || brandColor(data.hex, T, theme)
    return `<path transform="translate(${r1(x)} ${r1(y)}) scale(${size / 24})" d="${data.path}" fill="${fill}"/>`
  }
  return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${size / 24})" fill="none" stroke="${color || T.accentFg}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${lucideInner(name)}</g>`
}
const SKILL_ICON = Object.fromEntries([...STACK.flatMap((g) => g.skills), ...UIUX.skills].map(([n, i]) => [n, i]))
SKILL_ICON['React.js'] = 'si:React'
Object.assign(SKILL_ICON, TECH_ICONS)

/* ----------------------------- Helpers ------------------------------ */

const esc = (str) => str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
const svgOpen = (w, h, label) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}"><title>${esc(label)}</title><defs><!--G--></defs>`
const line = (T, a) => `stroke="${T.line}" stroke-opacity="${a ?? T.lineA}"`
const tintFill = (T, a = 1) => `fill="${T.tint}" fill-opacity="${r1(T.tintA * a * 100) / 100}"`
const reducedMotion = `@media (prefers-reduced-motion: reduce){*{animation:none!important}}`

/** A rounded chip with optional icon. Returns { svg, w }. */
function chip(label, x, y, T, theme, { iconRef, size = 16, h = 32, padX = 12, iconSize, color } = {}) {
  const is = iconSize || Math.round(size * 1.05)
  const gap = iconRef ? is + 8 : 0
  const tw = measure(label, { size, weight: 500 })
  const w = padX * 2 + gap + tw
  let s = `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${h}" rx="${Math.round(h * 0.3)}" ${tintFill(T, theme === 'dark' ? 1 : 0.9)} ${line(T)}/>`
  if (iconRef) s += icon(iconRef, x + padX, y + (h - is) / 2, is, T, theme)
  s += text(label, { x: x + padX + gap, y: y + h / 2 + size * 0.36, size, weight: 500, fill: color || T.fg }).svg
  return { svg: s, w }
}
/** Lay chips out in rows inside maxWidth. */
function flow(items, x0, y0, maxWidth, T, theme, opts = {}) {
  const gap = opts.gap ?? 8
  const h = opts.h ?? 32
  let x = x0
  let y = y0
  let out = ''
  for (const it of items) {
    const w = chip(it.label, 0, 0, T, theme, { ...opts, iconRef: it.icon }).w
    if (x > x0 && x + w > x0 + maxWidth) {
      x = x0
      y += h + gap
    }
    out += chip(it.label, x, y, T, theme, { ...opts, iconRef: it.icon }).svg
    x += w + gap
  }
  return { svg: out, bottom: y + h }
}

/** Perspective particle wave (CSS-animated dots). */
function wave(id, { x0, y0, w, h, rows = 8, cols = 54 }, T) {
  const cx = x0 + w / 2
  let css = ''
  let dots = ''
  const period = 7
  const PH = 28 // phase buckets
  const CB = 10 // colour buckets
  for (let k = 0; k < PH; k++) css += `.${id}p${k}{animation-delay:-${r1((k / PH) * period)}s}`
  for (let k = 0; k < CB; k++) css += `.${id}c${k}{fill:${mix(T.accent2, T.accent, k / (CB - 1))}}`
  for (let r = 0; r < rows; r++) {
    const t = r / (rows - 1)
    const amp = r1(1.5 + 6 * t)
    const op = r1((0.24 + 0.66 * t) * 100) / 100
    css += `@keyframes ${id}w${r}{0%,100%{transform:translateY(${amp}px)}50%{transform:translateY(-${amp}px)}}.${id}r${r}{animation:${id}w${r} ${period}s ease-in-out infinite;fill-opacity:${op}}`
    const y = r1(y0 + h * t ** 1.35)
    const span = w * (0.62 + 0.55 * t)
    const rad = r1(0.75 + 1.55 * t)
    for (let c = 0; c < cols; c++) {
      const u = c / (cols - 1)
      const x = cx - span / 2 + span * u
      const ph = Math.round((((u * 1.6 + t * 0.55) % 1) * PH)) % PH
      dots += `<circle class="${id}r${r} ${id}p${ph} ${id}c${Math.round(u * (CB - 1))}" cx="${r1(x)}" cy="${y}" r="${rad}"/>`
    }
  }
  const defs = `<linearGradient id="${id}fx" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".18" stop-color="#fff"/><stop offset=".82" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="${id}m"><rect x="${x0}" y="${y0 - 20}" width="${w}" height="${h + 40}" fill="url(#${id}fx)"/></mask>`
  return { css, defs, svg: `<g mask="url(#${id}m)">${dots}</g>` }
}

/* ------------------------------ Header ------------------------------ */

function header(theme) {
  const T = THEMES[theme]
  const W = 1000
  const H = 430
  const X = 64
  let css = reducedMotion
  let defs = `<clipPath id="hc"><rect width="${W}" height="${H}" rx="26"/></clipPath>
<pattern id="hg" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="${T.line}" stroke-opacity="${T.gridA}"/></pattern>
<radialGradient id="hgm"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<mask id="hgmask"><rect width="${W}" height="${H}" fill="url(#hgm)"/></mask>
<radialGradient id="ho1"><stop offset="0" stop-color="${T.accent}" stop-opacity="${T.orbA}"/><stop offset="1" stop-color="${T.accent}" stop-opacity="0"/></radialGradient>
<radialGradient id="ho2"><stop offset="0" stop-color="${T.accent2}" stop-opacity="${T.orb2A}"/><stop offset="1" stop-color="${T.accent2}" stop-opacity="0"/></radialGradient>
<linearGradient id="hn" gradientUnits="userSpaceOnUse" x1="${X}" x2="${X + 560}"><stop offset="0" stop-color="${T.fg}"/><stop offset=".55" stop-color="${T.fg}"/><stop offset="1" stop-color="${T.accentFg}"/></linearGradient>
<radialGradient id="hcore" cx=".35" cy=".3"><stop offset="0" stop-color="${mix(T.accent, '#FFFFFF', 0.35)}"/><stop offset=".6" stop-color="${T.solid}"/><stop offset="1" stop-color="${T.solid2}"/></radialGradient>
<radialGradient id="hglow"><stop offset="0" stop-color="${T.accent}" stop-opacity="${theme === 'dark' ? 0.5 : 0.28}"/><stop offset="1" stop-color="${T.accent}" stop-opacity="0"/></radialGradient>`

  let s = `<g clip-path="url(#hc)"><rect width="${W}" height="${H}" fill="${T.bg}"/>`
  s += `<rect width="${W}" height="${H}" fill="url(#hg)" mask="url(#hgmask)"/>`
  s += `<circle cx="150" cy="40" r="380" fill="url(#ho1)"><animateTransform attributeName="transform" type="translate" values="0 0;50 26;0 0" dur="16s" repeatCount="indefinite"/></circle>`
  s += `<circle cx="880" cy="420" r="330" fill="url(#ho2)"><animateTransform attributeName="transform" type="translate" values="0 0;-40 -18;0 0" dur="19s" repeatCount="indefinite"/></circle>`

  // Wave along the bottom
  const wv = wave('hw', { x0: 0, y0: 352, w: W, h: 62, rows: 7, cols: 58 }, T)
  css += wv.css
  defs += wv.defs
  s += wv.svg

  // Left column: greeting, name, typed roles, tagline
  s += text("Hi, I'm", { x: X, y: 112, size: 24, weight: 500, fill: T.muted }).svg
  s += text(ME.name, { x: X, y: 192, size: 78, weight: 600, tracking: -0.045, fill: 'url(#hn)', inline: true }).svg

  const ry = 252
  const mono = { family: 'mono', size: 26, weight: 500 }
  s += text('>_', { ...mono, x: X, y: ry, fill: T.accent2Fg }).svg
  const rx = X + measure('>_ ', mono)
  const slot = 4.6
  const D = slot * ME.roles.length
  const widths = ME.roles.map((r) => measure(r, mono))
  ME.roles.forEach((role, i) => {
    const n = role.length
    const pts = [[0, 0]]
    const t0 = i * slot
    for (let k = 1; k <= n; k++) pts.push([t0 + 0.25 + k * 0.065, measure(role.slice(0, k), mono) + (k === n ? 2 : -0.5)])
    const tErase = t0 + slot - 1.05
    for (let k = n - 1; k >= 0; k--) pts.push([tErase + (n - k) * 0.03, k ? measure(role.slice(0, k), mono) - 0.5 : 0])
    const kt = pts.map(([t]) => r1((t / D) * 10000) / 10000)
    kt[0] = 0
    const base = i === 0 ? r1(widths[0] + 2) : 0
    defs += `<clipPath id="hr${i}"><rect x="${r1(rx)}" y="${ry - 30}" width="${base}" height="40"><animate attributeName="width" dur="${D}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${kt.join(';')}" values="${pts.map(([, w]) => r1(w)).join(';')}"/></rect></clipPath>`
    s += `<g clip-path="url(#hr${i})">${text(role, { ...mono, x: rx, y: ry, fill: T.fg }).svg}</g>`
  })
  // Caret follows whichever role is being typed (only the active slot moves it)
  const cpts = []
  ME.roles.forEach((role, i) => {
    const n = role.length
    const t0 = i * slot
    cpts.push([t0, rx])
    for (let k = 1; k <= n; k++) cpts.push([t0 + 0.25 + k * 0.065, rx + measure(role.slice(0, k), mono) + 3])
    const tErase = t0 + slot - 1.05
    for (let k = n - 1; k >= 0; k--) cpts.push([tErase + (n - k) * 0.03, rx + (k ? measure(role.slice(0, k), mono) + 3 : 0)])
  })
  const ckt = cpts.map(([t]) => r1((t / D) * 10000) / 10000)
  ckt[0] = 0
  s += `<rect x="${r1(rx + widths[0] + 3)}" y="${ry - 22}" width="13" height="27" rx="2" fill="${T.accent2}" fill-opacity=".85"><animate attributeName="x" dur="${D}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${ckt.join(';')}" values="${cpts.map(([, x]) => r1(x)).join(';')}"/><animate attributeName="opacity" values="1;0" dur="1.06s" repeatCount="indefinite" calcMode="discrete"/></rect>`

  const tl = wrap(ME.tagline, 540, { size: 21 })
  tl.forEach((l, i) => (s += text(l, { x: X, y: 302 + i * 30, size: 21, fill: T.muted }).svg))

  // Right column: orbiting stack around a glowing core
  const cx = 800
  const cy = 200
  const phi = (-12 * Math.PI) / 180
  const orbit = (rxE, ryE) => {
    const pt = (th) => [cx + rxE * Math.cos(th) * Math.cos(phi) - ryE * Math.sin(th) * Math.sin(phi), cy + rxE * Math.cos(th) * Math.sin(phi) + ryE * Math.sin(th) * Math.cos(phi)]
    const [ax, ay] = pt(Math.PI / 2)
    const [bx, by] = pt((3 * Math.PI) / 2)
    const rot = r1((phi * 180) / Math.PI)
    return `M${r1(ax)} ${r1(ay)}A${rxE} ${ryE} ${rot} 1 1 ${r1(bx)} ${r1(by)}A${rxE} ${ryE} ${rot} 1 1 ${r1(ax)} ${r1(ay)}`
  }
  const rings = [
    { rx: 158, ry: 92, dur: 40, tile: 42, icons: ['si:React', 'si:Nextdotjs', 'si:Typescript', 'si:Postgresql', 'si:Docker', 'si:Claude'] },
    { rx: 100, ry: 64, dur: 26, tile: 36, icons: ['si:Nodedotjs', 'si:Python', 'si:Nestjs', 'si:Tailwindcss'] },
  ]
  s += `<circle cx="${cx}" cy="${cy}" r="130" fill="url(#hglow)"/>`
  css += `@keyframes hd{to{stroke-dashoffset:-64}}.hring{animation:hd 6s linear infinite}@keyframes hp{0%{transform:scale(1);opacity:.55}100%{transform:scale(1.9);opacity:0}}.hpulse{transform-box:fill-box;transform-origin:center;animation:hp 3.2s ease-out infinite}`
  rings.forEach((ring) => {
    s += `<ellipse class="hring" cx="${cx}" cy="${cy}" rx="${ring.rx}" ry="${ring.ry}" transform="rotate(${r1((phi * 180) / Math.PI)} ${cx} ${cy})" fill="none" stroke="${T.accentFg}" stroke-opacity="${theme === 'dark' ? 0.3 : 0.35}" stroke-dasharray="2 6"/>`
  })
  s += `<circle class="hpulse" cx="${cx}" cy="${cy}" r="40" fill="none" stroke="${T.accent}" stroke-width="1.5"/>`
  s += `<circle cx="${cx}" cy="${cy}" r="40" fill="url(#hcore)"/><circle cx="${cx}" cy="${cy}" r="39.5" fill="none" stroke="#fff" stroke-opacity=".28"/>`
  s += text('MTH', { family: 'mono', size: 19, weight: 600, x: cx, y: cy + 7, anchor: 'middle', fill: '#FFFFFF', tracking: 0.04 }).svg
  rings.forEach((ring) => {
    const p = orbit(ring.rx, ring.ry)
    ring.icons.forEach((ref, k) => {
      const begin = r1(-(ring.dur * k) / ring.icons.length)
      const t = ring.tile
      const ease = 'keySplines=".45 0 .55 1;.45 0 .55 1" calcMode="spline" keyTimes="0;.5;1"'
      s += `<g><animateMotion dur="${ring.dur}s" begin="${begin}s" repeatCount="indefinite" path="${p}"/>`
      s += `<animate attributeName="opacity" values="1;.42;1" ${ease} dur="${ring.dur}s" begin="${begin}s" repeatCount="indefinite"/>`
      s += `<g><animateTransform attributeName="transform" type="scale" values="1;.74;1" ${ease} dur="${ring.dur}s" begin="${begin}s" repeatCount="indefinite"/>`
      s += `<rect x="${-t / 2}" y="${-t / 2}" width="${t}" height="${t}" rx="${t * 0.28}" fill="${T.card}" ${line(T, theme === 'dark' ? 0.14 : 0.1)}/>`
      s += icon(ref, -t * 0.27, -t * 0.27, t * 0.54, T, theme)
      s += `</g></g>`
    })
  })
  s += `</g><rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="25.5" fill="none" ${line(T)}/>`
  return `${svgOpen(W, H, `${ME.name} — ${ME.roles.join(' · ')}`)}<defs>${defs}</defs><style>${css}</style>${s}</svg>`
}

/* ----------------------------- Headings ----------------------------- */

function heading(theme, i, title) {
  const T = THEMES[theme]
  const W = 1000
  const H = 64
  const num = String(i + 1).padStart(2, '0')
  let s = `<defs><linearGradient id="hl" x1="0" x2="1"><stop offset="0" stop-color="${T.accent}" stop-opacity=".7"/><stop offset=".5" stop-color="${T.accent2}" stop-opacity=".35"/><stop offset="1" stop-color="${T.accent2}" stop-opacity="0"/></linearGradient></defs>`
  s += `<rect x="1" y="16" width="52" height="32" rx="16" fill="${T.accent}" fill-opacity="${theme === 'dark' ? 0.14 : 0.1}" stroke="${T.accent}" stroke-opacity=".35"/>`
  s += text(num, { family: 'mono', size: 15, weight: 600, x: 27, y: 37.5, anchor: 'middle', fill: T.accentFg }).svg
  const t = text(title, { x: 70, y: 43, size: 31, weight: 600, tracking: -0.02, fill: T.fg })
  s += t.svg
  const lx = 70 + t.width + 24
  s += `<rect x="${r1(lx)}" y="31.5" width="${r1(W - lx)}" height="1.5" fill="url(#hl)"/>`
  return `${svgOpen(W, H, title)}${s}</svg>`
}

/* ------------------------------ About ------------------------------- */

function about(theme) {
  const T = THEMES[theme]
  const W = 1000
  const mono = { family: 'mono', size: 19, weight: 450 }
  const LH = 32
  const P = { pr: T.accent2Fg, key: T.accentFg, str: theme === 'dark' ? '#86EFAC' : '#15803D', num: theme === 'dark' ? '#FDBA74' : '#C2410C', pun: T.subtle, out: T.fg, dim: T.muted }
  const q = (v) => [`"${v}"`, P.str]
  const json = (k, v, last) => [['  ', P.pun], [`"${k}"`, P.key], [': ', P.pun], ...v, [last ? '' : ',', P.pun]]
  const arr = (...xs) => [['[', P.pun], ...xs.flatMap((x, i) => (i ? [[', ', P.pun], q(x)] : [q(x)])), [']', P.pun]]
  const lines = [
    { cmd: 'whoami' },
    { out: [[ME.name, P.out], ['  ·  ', P.pun], ['Software Engineer · Full-Stack · AI-powered Apps', P.dim]] },
    { gap: true },
    { cmd: 'cat about.json' },
    { out: [['{', P.pun]] },
    { out: json('university', [q('Rangsit University')]) },
    { out: json('degree', [q('B.Sc. Computer Science')]) },
    { out: json('year', [['3', P.num]]) },
    { out: json('expectedGraduation', [['2028', P.num]]) },
    { out: json('location', [q('Pathum Thani, Thailand')]) },
    { out: json('languages', arr('Burmese', 'English')) },
    { out: json('focus', arr('Full-Stack', 'AI-powered Apps', 'UI/UX'), true) },
    { out: [['}', P.pun]] },
    { gap: true },
    { cmd: 'ls projects/' },
    { out: [['ai-interview-coach/', P.pr], ['   ', P.pun], ['docchat/', P.pr], ['   ', P.pun], ['shopshare/', P.pr], ['   ', P.pun], ['smartpos/', P.pr]] },
    { gap: true },
    { prompt: true },
  ]
  const barH = 46
  const padX = 32
  const top = barH + 40
  const H = top + LH * (lines.length - 1) + 34
  const promptW = measure('~ $ ', mono)

  // Reveal timeline (the static image, without animation, shows everything)
  let t = 0.5
  const events = lines.map((l) => {
    const at = t
    if (l.cmd) t += l.cmd.length * 0.06 + 0.35
    else if (l.gap) t += 0.45
    else if (!l.prompt) t += 0.09
    return { at }
  })
  const D = r1(t + 0.4)
  const kt = (x) => r1((x / D) * 10000) / 10000
  const reveal = (at) => `<animate attributeName="opacity" dur="${D}s" calcMode="discrete" keyTimes="0;${kt(at)}" values="0;1" fill="freeze"/>`

  let defs = `<radialGradient id="ag"><stop offset="0" stop-color="${T.accent}" stop-opacity="${theme === 'dark' ? 0.22 : 0.1}"/><stop offset="1" stop-color="${T.accent}" stop-opacity="0"/></radialGradient><clipPath id="aw"><rect width="${W}" height="${H}" rx="20"/></clipPath>`
  let s = `<g clip-path="url(#aw)"><rect width="${W}" height="${H}" fill="${T.card}"/><circle cx="${W - 60}" cy="${H - 40}" r="340" fill="url(#ag)"/>`
  s += `<rect width="${W}" height="${barH}" ${tintFill(T, 1.2)}/><rect y="${barH}" width="${W}" height="1" fill="${T.line}" fill-opacity="${T.lineA}"/>`
  ;['#FF5F57', '#FEBC2E', '#28C840'].forEach((c, i) => (s += `<circle cx="${26 + i * 22}" cy="${barH / 2}" r="6.5" fill="${c}"/>`))
  s += text('myat-thu-hein — zsh', { family: 'mono', size: 14.5, weight: 500, x: W / 2, y: barH / 2 + 5, anchor: 'middle', fill: T.subtle }).svg

  lines.forEach((l, i) => {
    const y = top + i * LH
    const ev = events[i]
    if (l.gap) return
    if (l.cmd || l.prompt) {
      let g = text('~', { ...mono, x: padX, y, fill: T.accentFg }).svg + text('$', { ...mono, x: padX + measure('~ ', mono), y, fill: T.accent2Fg }).svg
      g = `<g opacity="1">${reveal(ev.at)}${g}</g>`
      s += g
      if (l.cmd) {
        const cx0 = padX + promptW
        const full = measure(l.cmd, mono) + 2
        const n = l.cmd.length
        const steps = Array.from({ length: n + 1 }, (_, k) => [ev.at + k * 0.06, k === n ? full : k ? measure(l.cmd.slice(0, k), mono) - 0.5 : 0])
        defs += `<clipPath id="ac${i}"><rect x="${r1(cx0)}" y="${y - 24}" width="${r1(full)}" height="32"><animate attributeName="width" dur="${D}s" calcMode="discrete" fill="freeze" keyTimes="0;${steps.map(([tt]) => kt(tt)).join(';')}" values="0;${steps.map(([, w]) => r1(w)).join(';')}"/></rect></clipPath>`
        s += `<g clip-path="url(#ac${i})">${text(l.cmd, { ...mono, x: cx0, y, fill: T.fg, weight: 500 }).svg}</g>`
      } else {
        s += `<rect x="${r1(padX + promptW)}" y="${y - 19}" width="11" height="24" rx="1.5" fill="${T.accent2}" fill-opacity=".85"><animate attributeName="opacity" values="1;0" dur="1.06s" repeatCount="indefinite" calcMode="discrete"/></rect>`
      }
    } else {
      let x = padX
      let g = ''
      for (const [str, color] of l.out) {
        if (!str) continue
        const r = text(str, { ...mono, x, y, fill: color })
        g += r.svg
        x += r.width
      }
      s += `<g opacity="1">${reveal(ev.at)}${g}</g>`
    }
  })
  s += `</g><rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="19.5" fill="none" ${line(T)}/>`
  return `${svgOpen(W, H, `About ${ME.name}: Software Engineer · Full-Stack · AI-powered Apps. B.Sc. Computer Science, third year, Rangsit University, expected graduation 2028. Based in Pathum Thani, Thailand. Languages: Burmese, English.`)}<defs>${defs}</defs>${s}</svg>`
}

/* ------------------------------ Stack ------------------------------- */

function stack(theme) {
  const T = THEMES[theme]
  const W = 1000
  const gap = 16
  const cols = 3
  const cw = (W - gap * (cols - 1)) / cols
  const pad = 22
  const chipOpts = { size: 16.5, h: 34, iconSize: 17 }
  const headH = 36
  const card = (g, x, y, w, h, accent) => {
    let s = `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="20" fill="${T.card}" ${line(T)}/>`
    s += `<rect x="${r1(x + 28)}" y="${r1(y)}" width="${r1(w - 56)}" height="1.2" fill="url(#sg-${accent === T.pink ? 'p' : 'a'})"/>`
    s += `<rect x="${r1(x + pad)}" y="${r1(y + pad)}" width="${headH}" height="${headH}" rx="11" fill="${accent}" fill-opacity="${theme === 'dark' ? 0.14 : 0.1}" stroke="${accent}" stroke-opacity=".28"/>`
    s += icon(`lu:${g.icon}`, x + pad + 8, y + pad + 8, 20, T, theme, accent === T.pink ? T.pink : T.accentFg)
    s += text(g.title, { x: x + pad + headH + 12, y: y + pad + 24, size: 20, weight: 600, fill: T.fg }).svg
    return s
  }
  const items = (g) => g.skills.map(([label, ic]) => ({ label, icon: ic }))
  let s = ''
  let y = 0
  for (let r = 0; r < STACK.length / cols; r++) {
    const row = STACK.slice(r * cols, r * cols + cols)
    const heights = row.map((g) => flow(items(g), 0, 0, cw - pad * 2, T, theme, chipOpts).bottom)
    const ch = pad + headH + 18 + Math.max(...heights) + pad
    row.forEach((g, i) => {
      const x = i * (cw + gap)
      s += card(g, x, y, cw, ch, T.accent)
      s += flow(items(g), x + pad, y + pad + headH + 18, cw - pad * 2, T, theme, chipOpts).svg
    })
    y += ch + gap
  }
  const ub = flow(items(UIUX), 0, 0, W - pad * 2, T, theme, chipOpts).bottom
  const uh = pad + headH + 18 + ub + pad
  s += card(UIUX, 0, y, W, uh, T.pink)
  s += flow(items(UIUX), pad, y + pad + headH + 18, W - pad * 2, T, theme, chipOpts).svg
  const H = y + uh + 1
  const grad = (id, c) => `<linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${c}" stop-opacity="0"/><stop offset=".5" stop-color="${c}" stop-opacity=".75"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`
  const label = [...STACK, UIUX].map((g) => `${g.title}: ${g.skills.map(([n]) => n).join(', ')}`).join('. ')
  return `${svgOpen(W, r1(H), `Tech stack. ${label}.`)}<defs>${grad('sg-a', T.accent)}${grad('sg-p', T.pink)}</defs>${s}</svg>`
}

/* ----------------------------- Projects ----------------------------- */

async function screenshot(slug) {
  const file = path.join(here, 'screens', `${slug}.webp`)
  const buf = await sharp(file).resize(1120).webp({ quality: 74 }).toBuffer()
  return `data:image/webp;base64,${buf.toString('base64')}`
}

function projectLayout(p, T, theme) {
  const W = 640
  const pad = 22
  const frameW = W - pad * 2
  const barH = 38
  const shotH = (frameW * 10) / 16
  const y0 = pad + barH + shotH
  const titleY = y0 + 58
  const tagY = titleY + 36
  const chipOpts = { size: 19, h: 40, iconSize: 20, padX: 14 }
  const chipsY = tagY + 26
  // Fit chips into two rows, then "+N"
  let shown = p.tech.length
  const fits = (n) => {
    const list = p.tech.slice(0, n).map((t) => ({ label: t, icon: SKILL_ICON[t] }))
    if (n < p.tech.length) list.push({ label: `+${p.tech.length - n}` })
    const f = flow(list, pad, chipsY, frameW, T, theme, chipOpts)
    return { f, rows: Math.round((f.bottom - chipsY + 10) / (chipOpts.h + 10)) }
  }
  while (shown > 1 && fits(shown).rows > 2) shown--
  return { W, pad, frameW, barH, shotH, titleY, tagY, chipsY, chipOpts, chips: fits(shown).f }
}

async function project(theme, p, H) {
  const T = THEMES[theme]
  const L = projectLayout(p, T, theme)
  const { W, pad, frameW, barH, shotH } = L
  const img = await screenshot(p.slug)
  let defs = `<clipPath id="pf"><rect x="${pad}" y="${pad}" width="${frameW}" height="${r1(barH + shotH)}" rx="14"/></clipPath><radialGradient id="pg"><stop offset="0" stop-color="${T.accent}" stop-opacity="${theme === 'dark' ? 0.2 : 0.09}"/><stop offset="1" stop-color="${T.accent}" stop-opacity="0"/></radialGradient>`
  let s = `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="26" fill="${T.card}" ${line(T)}/>`
  defs += `<clipPath id="pc"><rect width="${W}" height="${H}" rx="26"/></clipPath>`
  s += `<circle cx="${W - 40}" cy="${H - 30}" r="260" fill="url(#pg)" clip-path="url(#pc)"/>`
  s += `<g clip-path="url(#pf)"><rect x="${pad}" y="${pad}" width="${frameW}" height="${barH}" fill="${theme === 'dark' ? '#14161E' : '#F1F1F5'}"/>`
  s += `<image href="${img}" x="${pad}" y="${pad + barH}" width="${frameW}" height="${r1(shotH)}" preserveAspectRatio="xMidYMin slice"/></g>`
  s += `<rect x="${pad + 0.5}" y="${pad + 0.5}" width="${frameW - 1}" height="${r1(barH + shotH - 1)}" rx="13.5" fill="none" ${line(T)}/>`
  ;['#FF5F57', '#FEBC2E', '#28C840'].forEach((c, i) => (s += `<circle cx="${pad + 20 + i * 18}" cy="${pad + barH / 2}" r="5.5" fill="${c}"/>`))
  const ax = pad + 82
  const aw = frameW - 100
  s += `<rect x="${ax}" y="${pad + 8}" width="${aw}" height="${barH - 16}" rx="${(barH - 16) / 2}" fill="${theme === 'dark' ? '#0A0B10' : '#FFFFFF'}" ${line(T)}/>`
  s += icon('lu:lock', ax + 11, pad + 13, 12, T, theme, T.subtle)
  s += text(p.host, { family: 'mono', size: 13, weight: 450, x: ax + 30, y: pad + barH / 2 + 4.5, fill: T.subtle }).svg
  s += icon('lu:arrow-up-right', ax + aw - 26, pad + 11, 16, T, theme, T.accentFg)
  s += text(p.title, { x: pad, y: L.titleY, size: 38, weight: 600, tracking: -0.025, fill: T.fg }).svg
  s += text(p.tagline, { x: pad, y: L.tagY, size: 22, weight: 500, fill: T.accentFg }).svg
  s += L.chips.svg
  return `${svgOpen(W, H, `${p.title} — ${p.tagline}. Built with ${p.tech.join(', ')}.`)}<defs>${defs}</defs>${s}</svg>`
}

/* --------------------------- Certifications ------------------------- */

function cert(theme, c, H) {
  const T = THEMES[theme]
  const W = 420
  const pad = 24
  const tile = 60
  let s = `<defs><radialGradient id="cg" cx="0" cy="0" r="1"><stop offset="0" stop-color="${T.accent}" stop-opacity="${theme === 'dark' ? 0.16 : 0.07}"/><stop offset="1" stop-color="${T.accent}" stop-opacity="0"/></radialGradient></defs>`
  s += `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="22" fill="${T.card}" ${line(T)}/><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="21.5" fill="url(#cg)"/>`
  if (c.mark) {
    s += `<rect x="${pad}" y="${pad}" width="${tile}" height="${tile}" rx="16" fill="${c.mark.color}"/>`
    s += text(c.mark.text, { x: pad + tile / 2, y: pad + tile / 2 + 7, size: 20, weight: 700, anchor: 'middle', fill: '#FFFFFF', tracking: 0.02 }).svg
  } else {
    s += `<rect x="${pad}" y="${pad}" width="${tile}" height="${tile}" rx="16" ${tintFill(T, 2.2)} ${line(T)}/>`
    s += icon(c.icon, pad + 12, pad + 12, 36, T, theme)
  }
  const tx = pad + tile + 18
  const lines = wrap(c.title, W - tx - pad, { size: 23, weight: 600 })
  lines.forEach((l, i) => (s += text(l, { x: tx, y: pad + 24 + i * 29, size: 23, weight: 600, tracking: -0.01, fill: T.fg }).svg))
  const iy = pad + 24 + lines.length * 29 + 2
  s += text(c.issuer, { x: tx, y: iy, size: 19, fill: T.muted }).svg
  const vy = H - pad - 2
  const v = text('View credential', { x: pad, y: vy, size: 18, weight: 500, fill: T.accentFg })
  s += `<rect x="${pad}" y="${vy - 31}" width="${W - pad * 2}" height="1" fill="${T.line}" fill-opacity="${T.lineA}"/>`
  s += v.svg + icon('lu:arrow-up-right', pad + v.width + 6, vy - 15, 17, T, theme, T.accentFg)
  return `${svgOpen(W, H, `${c.title} — ${c.issuer}. View credential.`)}${s}</svg>`
}
function certHeight() {
  const pad = 24
  const tx = pad + 60 + 18
  const maxLines = Math.max(...CERTS.map((c) => wrap(c.title, 420 - tx - pad, { size: 23, weight: 600 }).length))
  return pad + 24 + maxLines * 29 + 2 + 70
}

/* ------------------------------ Buttons ----------------------------- */

function button(theme, b) {
  const T = THEMES[theme]
  const H = 60
  const size = 21
  const is = 22
  const tw = measure(b.label, { size, weight: 600 })
  const W = Math.ceil(26 + is + 12 + tw + 28)
  let defs = `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${T.solid}"/><stop offset="1" stop-color="${T.solid2}"/></linearGradient>`
  let s = b.primary
    ? `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="${H / 2}" fill="url(#bg)"/><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="${H / 2 - 1}" fill="none" stroke="#fff" stroke-opacity=".22"/>`
    : `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="${H / 2}" fill="${T.card}" ${line(T, theme === 'dark' ? 0.16 : 0.14)}/>`
  const color = b.primary ? '#FFFFFF' : T.fg
  s += icon(b.icon, 26, (H - is) / 2, is, T, theme, b.primary ? '#FFFFFF' : b.icon.startsWith('raw') ? brandColor('0A66C2', T, theme) : T.accentFg)
  s += text(b.label, { x: 26 + is + 12, y: H / 2 + size * 0.36, size, weight: 600, fill: color }).svg
  return `${svgOpen(W, H, b.label)}<defs>${defs}</defs>${s}</svg>`
}

/* ------------------------------ Footer ------------------------------ */

function footer(theme) {
  const T = THEMES[theme]
  const W = 1000
  const H = 170
  const wv = wave('f', { x0: 0, y0: 92, w: W, h: 64, rows: 7, cols: 60 }, T)
  let s = text(FOOTER, { x: W / 2, y: 46, size: 21, weight: 500, anchor: 'middle', fill: T.muted }).svg
  s += wv.svg
  return `${svgOpen(W, H, FOOTER)}<defs>${wv.defs}</defs><style>${reducedMotion}${wv.css}</style>${s}</svg>`
}

/* ------------------------------- Build ------------------------------ */

const files = {}
for (const theme of ['dark', 'light']) {
  files[`header-${theme}.svg`] = await doc(() => header(theme))
  files[`about-${theme}.svg`] = await doc(() => about(theme))
  files[`stack-${theme}.svg`] = await doc(() => stack(theme))
  files[`footer-${theme}.svg`] = await doc(() => footer(theme))
  for (const [i, [slug, title]] of HEADINGS.entries()) files[`heading-${slug}-${theme}.svg`] = await doc(() => heading(theme, i, title))
  const T = THEMES[theme]
  const pH = Math.ceil(Math.max(...PROJECTS.map((p) => projectLayout(p, T, theme).chips.bottom)) + 26)
  for (const p of PROJECTS) files[`project-${p.slug}-${theme}.svg`] = await doc(() => project(theme, p, pH))
  const cH = certHeight()
  for (const c of CERTS) files[`cert-${c.slug}-${theme}.svg`] = await doc(() => cert(theme, c, cH))
  for (const b of BUTTONS) files[`button-${b.slug}-${theme}.svg`] = await doc(() => button(theme, b))
}
let total = 0
for (const [name, svg] of Object.entries(files)) {
  fs.writeFileSync(path.join(OUT, name), svg)
  total += svg.length
}
console.log(`Wrote ${Object.keys(files).length} files to ${OUT} (${Math.round(total / 1024)} KB)`)
