// Copied from leak-check/detect.mjs in SuleymanKilincc/tools. Change it there, measure, then copy again.
// Sensitive-data matchers that run on OCR text, one line at a time.
// Each match is { cat, start, end } in the line's character positions.

// OCR confuses digits with letters, and a slashed or dotted zero with @ © u. These swaps keep
// the length, and apply only to words that are mostly digits, so "SKT" stays "SKT".
const swap = s => s.replace(/[Oo©®@uU]/g, '0').replace(/[Il|]/g, '1').replace(/S/g, '5').replace(/B/g, '8')
const toDigits = s => s.replace(/\S+/g, w => (w.replace(/\D/g, '').length * 2 >= w.length ? swap(w) : w))

// Fonts with a short hyphen are often read with a long dash. One character for one.
const dashes = s => s.replace(/[\u2010-\u2015\u2212]/g, '-')

export function validTckn(s) {
  if (!/^[1-9]\d{10}$/.test(s)) return false
  const d = [...s].map(Number)
  const odd = d[0] + d[2] + d[4] + d[6] + d[8]
  const even = d[1] + d[3] + d[5] + d[7]
  if ((((odd * 7 - even) % 10) + 10) % 10 !== d[9]) return false
  return d.slice(0, 10).reduce((a, b) => a + b, 0) % 10 === d[10]
}

export function validLuhn(s) {
  let sum = 0
  for (let i = 0; i < s.length; i++) {
    let n = Number(s[s.length - 1 - i])
    if (i % 2) { n *= 2; if (n > 9) n -= 9 }
    sum += n
  }
  return sum % 10 === 0
}

const RULES = [
  { cat: 'tckn', digits: true, re: /(?<![0-9])[1-9][0-9]{10}(?![0-9])/g,
    ok: (m, line) => validTckn(m) || /T\.?\s?C|TCKN|Kimlik/i.test(line) },
  { cat: 'iban', re: /TR\s?[0-9OoIl|SB©®@uU]{2}(?:\s?[0-9OoIl|SB©®@uU]){20,24}/g },
  { cat: 'card', digits: true, re: /(?<![0-9])[0-9](?:[ -]?[0-9]){12,18}(?![0-9])/g,
    // Card numbers start with 2-6, or 9792 (Troy). This drops 869... barcodes that pass Luhn.
    ok: m => /^([2-6]|9792)/.test(m) && (validLuhn(m.replace(/\D/g, '')) || /^\d{4}([ -]\d{4}){3}$/.test(m)) },
  { cat: 'card', re: /(?<![\w@©®])[2-6uU][\w@©®]{3,4}([ -])[\w@©®]{4,5}\1[\w@©®]{4,5}\1[\w@©®]{4,5}(?![\w@©®])/g,
    ok: m => m.replace(/\D/g, '').length >= 12 },
  { cat: 'phone', digits: true, re: /(?:\+\s?90|(?<![0-9])0)\s?\(?5[0-9]{2}\)?[\s.-]?[0-9]{3}[\s.-]?[0-9]{2}[\s.-]?[0-9]{2}(?![0-9])/g },
  { cat: 'email', re: /(?:(?<![\w.:-])[a-z]+ )?[\p{L}\d_.+@©®-]+\s?[@©®]\s?[\w-]+(?:\s?\.\s?[\w-]+)*\s?\.\s?[A-Za-z]{2,}/gu },
  // After a known prefix, take the whole word: OCR puts é or ; inside keys. A short last
  // piece is taken too when it ends the line. "AKIA" is also read as "AKTA" or "AK1A".
  { cat: 'apikey', re: /(?:sk[-_ ]ant[-_ ]|sk[-_ ]proj[-_ ]|sk[-_ ]live[-_ ]|sk-|gh[pousr][_ ]|github[_ ]pat[_ ]|AK[IT1l|]A|AIza|xox[abp]-|hf_)[^\s"'`,<>=]{8,}(?:[ _][^\s"'`,<>=]{6,})*(?: \S{1,5}$)?/g,
    ok: m => !/^AK[T1l|]A/.test(m) || /\d/.test(m) },
  // AWS key ids have a fixed shape, so a space that OCR inserted anywhere can be bridged.
  { cat: 'apikey', re: /AK[IT1l|]A(?: ?[A-Z0-9©®@]){12,18}/g,
    ok: m => m.startsWith('AKIA') || /\d/.test(m) },
  { cat: 'jwt', re: /ey[J)\]lI1](?:hbG|0eX).{10,}$/g },
  { cat: 'path', re: /(?:[A-Za-z]\s?:\s?[\\/|]\s?Users\s?[\\/|]|\/Users\/|\/home\/)\s?[^\\/\s|"']+/g },
]

export function detectLine(raw) {
  const line = dashes(raw)
  const digits = toDigits(line)
  const out = []
  for (const r of RULES) {
    const text = r.digits ? digits : line
    for (const m of text.matchAll(r.re)) {
      if (r.ok && !r.ok(m[0], line)) continue
      out.push({ cat: r.cat, start: m.index, end: m.index + m[0].length })
    }
  }
  return out
}
