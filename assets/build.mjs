// Draws the pictures of the profile page: `node assets/build.mjs`.
import { writeFileSync } from 'node:fs'

const LATTE = {
  base: '#eff1f5', mantle: '#e6e9ef', box: '#fbfcfd', surface: '#ccd0da', line: '#bcc0cc',
  text: '#4c4f69', sub: '#5c5f77', faint: '#8c8fa1',
  mauve: '#8839ef', blue: '#1e66f5', green: '#40a02b', peach: '#fe640b', red: '#d20f39', teal: '#179299',
}
const MOCHA = {
  base: '#1e1e2e', mantle: '#181825', box: '#262637', surface: '#313244', line: '#45475a',
  text: '#cdd6f4', sub: '#a6adc8', faint: '#7f849c',
  mauve: '#cba6f7', blue: '#89b4fa', green: '#a6e3a1', peach: '#fab387', red: '#f38ba8', teal: '#94e2d5',
}
// One color per plugin, the same in the picture and in the list.
const PLUGINS = { labels: '#cba6f7', theme: '#f5a9dc', notifs: '#fab387', pigment: '#f9e2af', plan: '#a6e3a1', tv: '#89b4fa' }
const INK = '#11111b'
const ICONS = {
  labels: '<path d="M3 8v4.17a2 2 0 0 0 .59 1.41l6.41 6.42a2 2 0 0 0 2.83 0l5.17-5.17a2 2 0 0 0 0-2.83l-6.41-6.41a2 2 0 0 0-1.42-.59h-4.17a3 3 0 0 0-3 3z"/><path d="M7.5 9.5h.01"/>',
  theme: '<path d="M12 21a9 9 0 1 1 0-18c4.97 0 9 3.58 9 8 0 2.2-1.8 4-4 4h-2.500a2 2 0 0 0-1 3.750a1.300 1.300 0 0 1-1 2.250z"/><path d="M8.500 10.500h.01M12.500 7.500h.01M16.500 10.500h.01"/>',
  notifs: '<path d="M10 5a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3h-16a4 4 0 0 0 2-3v-3a7 7 0 0 1 4-6"/><path d="M9 17v1a3 3 0 0 0 6 0v-1"/>',
  pigment: '<path d="M7.502 19.423c2.602 2.105 6.395 2.105 8.996 0c2.602-2.105 3.262-5.708 1.566-8.546l-4.890-7.260c-.42-.625-1.287-.803-1.936-.397a1.376 1.376 0 0 0-.41.397l-4.893 7.260c-1.695 2.838-1.035 6.441 1.567 8.546z"/>',
  plan: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M12 19h4.500a3.500 3.500 0 0 0 0-7h-8a3.500 3.500 0 0 1 0-7h3.500"/>',
  tv: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M16 3l-4 4l-4-4M10 11l4 2.500l-4 2.500z"/>',
}

const SANS = `-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif`
const MONO = `ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace`

const rect = (x, y, w, h, r, fill, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`
const text = (x, y, content, fill, more = '') => `<text x="${x}" y="${y}" fill="${fill}" ${more}>${content}</text>`
const icon = (name, x, y, size, color = INK) =>
  `<g transform="translate(${x} ${y}) scale(${size / 24})" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</g>`

/** The outline of what a plugin adds, with its name on a tab. */
const outline = (plugin, name, x, y, w, h, r, tabX = x + 14) => {
  const width = name.length * 6.7 + 36

  return `${rect(x, y, w, h, r, 'none', `stroke="${PLUGINS[plugin]}" stroke-width="2"`)}
${rect(tabX, y - 11, width, 22, 7, PLUGINS[plugin])}${icon(plugin, tabX + 7, y - 7, 14)}
${text(tabX + 26, y + 4, name, INK, 'font-size="12" font-weight="600"')}`
}

const hero = c => {
  const session = (y, dot, title, isOn) => `${isOn ? rect(22, y - 17, 128, 26, 7, c.surface) : ''}
${dot ? `<circle cx="35" cy="${y - 4}" r="4.500" fill="${dot}"/>` : ''}${text(dot ? 46 : 31, y, title, isOn ? c.text : c.sub)}`
  const pill = (x, w, dot, name) => `${rect(x, 471, w, 22, 11, c.surface)}<circle cx="${x + 13}" cy="482" r="4" fill="${dot}"/>${text(x + 23, 486, name, c.text, 'font-size="12"')}`
  const code = [
    [`<tspan fill="${c.mauve}">export async function</tspan> <tspan fill="${c.blue}">exportPdf</tspan>(report) {`, 41],
    [`  <tspan fill="${c.mauve}">const</tspan> pdf = <tspan fill="${c.mauve}">new</tspan> <tspan fill="${c.teal}">PdfStream</tspan>()`, 29],
    ['', 0],
    [`  <tspan fill="${c.mauve}">for await</tspan> (<tspan fill="${c.mauve}">const</tspan> page <tspan fill="${c.mauve}">of</tspan> report.<tspan fill="${c.blue}">pages</tspan>()) {`, 43],
    [`    pdf.<tspan fill="${c.blue}">write</tspan>(<tspan fill="${c.blue}">render</tspan>(page))`, 27],
    ['  }', 3],
    [`  <tspan fill="${c.mauve}">return</tspan> pdf.<tspan fill="${c.blue}">end</tspan>()`, 18],
  ]
  let wait = 0.4
  const typed = code.map(([line, length], index) => {
    const y = 108 + index * 17
    const cover = length ? `<rect class="cover" x="534" y="${y - 12}" width="318" height="16" fill="${c.base}" style="animation-duration:${(length * 0.022).toFixed(2)}s;animation-delay:${wait.toFixed(2)}s;animation-timing-function:steps(${length})"/>` : ''
    wait += length * 0.022

    return `${text(516, y, index + 1, c.faint, `text-anchor="end" font-size="10.500" font-family="${MONO}"`)}${text(536, y, line, c.text, `xml:space="preserve" font-size="10.500" font-family="${MONO}"`)}${cover}`
  })
  const swatch = (x, w, color, name, ink) => `${rect(x, 256, w, 18, 4, color)}${text(x + w / 2, 269, name, ink, `text-anchor="middle" font-size="11" font-family="${MONO}"`)}`
  const station = (x, y, color, label) => `<circle cx="${x}" cy="${y}" r="6.500" fill="${c.base}" stroke="${color}" stroke-width="3"/>${text(x, y + 23, label, c.text, 'text-anchor="middle" font-size="11"')}`

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 572" width="880" height="572" font-family="${SANS}" font-size="13">
<style>
.cover{transform-box:fill-box;transform-origin:100% 50%;transform:scaleX(0);animation:type 1s both}
.card{animation:arrive .5s cubic-bezier(.2,.9,.3,1.200) ${(wait + 0.3).toFixed(2)}s both}
.bell{transform-box:fill-box;transform-origin:50% 0;animation:ring .7s ease-in-out ${(wait + 0.8).toFixed(2)}s 2}
@keyframes type{from{transform:scaleX(1)}to{transform:scaleX(0)}}
@keyframes arrive{from{opacity:0;transform:translateY(14px)}}
@keyframes ring{25%{transform:rotate(14deg)}75%{transform:rotate(-14deg)}}
@media (prefers-reduced-motion:reduce){.cover,.card,.bell{animation:none}}
</style>
${rect(12, 32, 552, 528, 14, c.base)}
<path d="M12 46a14 14 0 0 1 14-14h134v528h-134a14 14 0 0 1-14-14z" fill="${c.mantle}"/>
<path d="M160 32v528" stroke="${c.surface}"/>
${text(31, 66, 'Sessions', c.sub, 'font-size="12"')}
${session(128, c.red, 'Report export', true)}
${session(158, c.mauve, 'Login page')}
${session(188, c.green, 'Release notes')}
${session(218, '', 'Search filters')}
${text(180, 80, 'Report export', c.text, 'font-weight="600"')}
${text(180, 116, 'The report page has no export yet, so', c.text)}
${text(180, 136, 'I looked at how invoices do it.', c.text)}
${text(180, 172, 'I would write the PDF page by page:', c.text)}
${text(180, 192, 'large reports stay light in memory.', c.text)}
${text(180, 228, 'The button would use your two purples:', c.text)}
${swatch(186, 86, '#7c3aed', 'var(--brand)', '#ffffff')}${swatch(280, 58, '#ddd6fe', '#ddd6fe', '#000000')}
${outline('pigment', 'pigment-cc', 176, 246, 296, 36, 10, 356)}
${rect(326, 292, 218, 34, 12, c.surface)}${text(435, 314, 'Good idea. Go ahead with it.', c.text, 'text-anchor="middle"')}
${text(180, 354, 'On it. The export works, and I am adding the', c.text)}
${text(180, 374, 'Download button to the report page.', c.text)}
${rect(176, 508, 372, 38, 11, c.box, `stroke="${c.line}"`)}${text(191, 532, 'Ask Claude anything...', c.sub)}
${outline('theme', 'catppuccin-desktop', 12, 32, 552, 528, 14, 180)}
<g>${pill(180, 76, c.red, 'Feature')}${text(268, 486, '+ Label', c.sub, 'font-size="12"')}</g>
${outline('labels', 'session-labels', 18, 92, 136, 140, 10, 26)}
<g class="card">${rect(176, 404, 372, 56, 12, c.base)}
${rect(188, 416, 32, 32, 9, PLUGINS.notifs)}<g class="bell">${icon('notifs', 194, 422, 20)}</g>
${text(232, 431, 'Claude is waiting for you', c.text, 'font-weight="500"')}${text(232, 448, 'Login page, 2m ago', c.sub, 'font-size="12"')}
${rect(466, 420, 48, 24, 7, c.surface)}${text(490, 436, 'Open', c.text, 'text-anchor="middle" font-size="12"')}${text(530, 437, '✕', c.sub, 'text-anchor="middle" font-size="12"')}
${outline('notifs', 'catppuccin-notifs', 176, 404, 372, 56, 12, 390)}</g>
${rect(488, 22, 380, 246, 12, c.base)}
<path d="M488 34a12 12 0 0 1 12-12h356a12 12 0 0 1 12 12v44h-380z" fill="${c.mantle}"/>
${rect(502, 43, 352, 24, 8, c.base)}${text(678, 59, '127.0.0.1:4317', c.sub, 'text-anchor="middle" font-size="11"')}
${typed.join('\n')}
<path d="M488 228h380" stroke="${c.surface}"/>
<path d="M506 247l4 4l7-8" fill="none" stroke="${c.green}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>${text(524, 252, 'Write the PDF', c.sub, 'font-size="12"')}
<circle cx="640" cy="248" r="4.500" fill="${c.blue}"/>${text(652, 252, 'Add the Download button', c.text, 'font-size="12"')}
${outline('tv', 'vibing-tv', 488, 22, 380, 246, 12, 502)}
${rect(588, 306, 280, 254, 12, c.base)}
${text(606, 346, 'Export a report as a PDF', c.text, 'font-size="14" font-weight="600"')}
${text(606, 365, '2 of 3 steps are in this change', c.sub, 'font-size="12"')}
${rect(602, 378, 252, 58, 8, c.mantle)}${text(612, 399, 'Back end', c.sub, 'font-size="11"')}${text(612, 462, 'Front end', c.sub, 'font-size="11"')}
<path d="M706 396h73" stroke="${c.green}" stroke-width="4"/><path d="M779 396h34a8 8 0 0 1 8 8v46" fill="none" stroke="${c.blue}" stroke-width="3" stroke-dasharray="6 5"/>
${station(706, 396, c.green, 'Write the PDF')}${station(784, 396, c.green, 'Route')}${station(821, 458, c.blue, 'Button')}
<path d="M602 498h252" stroke="${c.surface}"/>
<path d="M608 517l4 4l7-8" fill="none" stroke="${c.green}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>${text(628, 522, 'Write it page by page', c.text, 'font-size="12"')}
<path d="M609 534l8 8m0-8l-8 8" stroke="${c.faint}" stroke-width="2" stroke-linecap="round"/>${text(628, 542, 'Build the whole file in memory', c.sub, 'font-size="12"')}
${outline('plan', 'plan-card', 588, 306, 280, 254, 12, 602)}
</svg>`
}

const write = (name, content) => writeFileSync(new URL(name, import.meta.url), `${content}\n`)

write('desk-light.svg', hero(LATTE))
write('desk-dark.svg', hero(MOCHA))

for (const name of Object.keys(PLUGINS)) {
  write(
    `${name}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44" width="44" height="44">${rect(0, 0, 44, 44, 12, PLUGINS[name])}${icon(name, 9, 9, 26)}</svg>`,
  )
}
