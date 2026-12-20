// Tailwind for the Pin-to-Prompt preview on /tools, separate from the site's own config
// (tailwind.config.js), whose colours change with the site theme. This one keeps Tailwind's
// default palette, so pasted code looks the way it would in its own project.
// Pasted code is only known in the browser, so common utilities are listed ahead of time;
// arbitrary values such as w-[37px] cannot be, and inline styles cover those.

const colors = 'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose'
// Gradients, rings and dividers keep to the palettes most code uses, so the file stays small
const mainColors = 'slate|gray|neutral|red|amber|emerald|sky|blue|indigo|violet|rose'
const shades = '50|100|200|300|400|500|600|700|800|900|950'
const spacing = '0|px|0\\.5|1|1\\.5|2|2\\.5|3|3\\.5|4|5|6|7|8|9|10|11|12|14|16|20|24|28|32|36|40|44|48|52|56|60|64|72|80|96'
const fractions = '1/2|1/3|2/3|1/4|3/4|full|auto|screen|fit|min|max'

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./lib/pinToPrompt/templates.ts'],
  darkMode: 'class',
  safelist: [
    // Colour
    { pattern: new RegExp(`^(bg|text)-(${colors})-(${shades})$`), variants: ['hover'] },
    { pattern: new RegExp(`^border-(${colors})-(${shades})$`) },
    { pattern: new RegExp(`^(divide|ring|from|to)-(${mainColors})-(${shades})$`) },
    { pattern: /^(bg|text|border|divide|ring|from|to)-(white|black|transparent|current)$/, variants: ['hover'] },
    // Spacing and size
    { pattern: new RegExp(`^-?(m|mx|my|mt|mr|mb|ml)-(${spacing}|auto)$`) },
    { pattern: new RegExp(`^(p|px|py|pt|pr|pb|pl|gap|gap-x|gap-y|space-x|space-y|inset|inset-x|inset-y|top|right|bottom|left)-(${spacing})$`) },
    { pattern: new RegExp(`^(w|h|min-w|min-h|size)-(${spacing}|${fractions})$`) },
    { pattern: /^max-w-(xs|sm|md|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl|full|prose|screen-sm|screen-md|screen-lg|none)$/ },
    // Layout
    { pattern: /^(block|inline-block|inline|flex|inline-flex|grid|inline-grid|hidden|contents|table|table-row|table-cell)$/, variants: ['sm', 'md', 'lg'] },
    { pattern: /^flex-(row|col|row-reverse|col-reverse|wrap|nowrap|1|auto|initial|none)$/, variants: ['sm', 'md', 'lg'] },
    { pattern: /^(grow|shrink|grow-0|shrink-0|order-first|order-last)$/ },
    { pattern: /^grid-(cols|rows)-([1-9]|1[0-2]|none)$/, variants: ['sm', 'md', 'lg'] },
    { pattern: /^(col|row)-span-([1-9]|1[0-2]|full)$/, variants: ['sm', 'md', 'lg'] },
    { pattern: /^(items|self)-(start|end|center|baseline|stretch|auto)$/ },
    { pattern: /^(justify|content|place-items|place-content)-(start|end|center|between|around|evenly|stretch|normal)$/ },
    { pattern: /^(static|relative|absolute|fixed|sticky)$/ },
    { pattern: /^z-(0|10|20|30|40|50)$/ },
    { pattern: /^overflow(-x|-y)?-(auto|hidden|visible|scroll)$/ },
    // Type
    { pattern: /^text-(xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl)$/, variants: ['sm', 'md'] },
    { pattern: /^font-(thin|light|normal|medium|semibold|bold|extrabold|black|sans|serif|mono)$/ },
    { pattern: /^text-(left|center|right|justify)$/ },
    { pattern: /^(leading|tracking)-(none|tight|tighter|snug|normal|relaxed|loose|wide|wider|widest|[3-9]|10)$/ },
    { pattern: /^(uppercase|lowercase|capitalize|normal-case|italic|not-italic|underline|line-through|no-underline|truncate|whitespace-nowrap|whitespace-normal|break-words|antialiased)$/ },
    // Borders, effects
    { pattern: /^rounded(-(t|r|b|l|tl|tr|bl|br))?(-(none|sm|md|lg|xl|2xl|3xl|full))?$/ },
    { pattern: /^border(-(t|r|b|l|x|y))?(-(0|2|4|8))?$/ },
    { pattern: /^(border-(solid|dashed|dotted|none)|divide-(x|y)|ring|ring-(0|1|2|4|8)|outline-none)$/ },
    { pattern: /^shadow(-(sm|md|lg|xl|2xl|inner|none))?$/, variants: ['hover'] },
    { pattern: /^opacity-(0|5|10|20|25|30|40|50|60|70|75|80|90|95|100)$/, variants: ['hover'] },
    { pattern: /^bg-gradient-to-(t|tr|r|br|b|bl|l|tl)$/ },
    { pattern: /^(transition|transition-all|transition-colors|duration-(75|100|150|200|300|500)|cursor-pointer|cursor-not-allowed|select-none|pointer-events-none|object-cover|object-contain|aspect-square|aspect-video)$/ },
  ],
  theme: { extend: {} },
  plugins: [],
}
