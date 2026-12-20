// Pin-to-Prompt for the /tools page. The framework-free core comes from the pinpoint-ui package
// (vendored as a packed tarball in vendor/, see scripts/update-pinpoint.sh); only the demo
// templates and the preview's stylesheet live in this site.
export {
  buildPrompt,
  classList,
  compactStyles,
  cssEscape,
  domPath,
  estimateTokens,
  formatStyles,
  sanitizeMarkup,
  savingsPercent,
  snapshotPin,
  toHex,
  uniqueSelector,
  visibleText,
} from 'pinpoint-ui'
export type { CleanMarkup, PinSnapshot, PromptLanguage, StyleEntry } from 'pinpoint-ui'
export { TEMPLATES, TEMPLATE_IDS } from './templates'
export type { TemplateId } from './templates'
