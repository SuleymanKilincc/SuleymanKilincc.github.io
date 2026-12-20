// Pin-to-Prompt's framework-free core: everything here works on plain DOM elements, so the same
// files can be published as the pinpoint-ui package and used outside this site.
export { uniqueSelector, domPath, visibleText, classList, cssEscape } from './dom'
export { compactStyles, formatStyles, toHex } from './styles'
export type { StyleEntry } from './styles'
export { sanitizeMarkup } from './sanitize'
export type { CleanMarkup } from './sanitize'
export { estimateTokens, savingsPercent } from './tokens'
export { buildPrompt, snapshotPin } from './prompt'
export type { PinSnapshot, PromptLanguage } from './prompt'
export { TEMPLATES, TEMPLATE_IDS } from './templates'
export type { TemplateId } from './templates'
