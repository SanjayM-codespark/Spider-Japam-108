// The Font Awesome icon for a button, chosen by its label, so the same action
// looks the same on every page. A button can still pass its own `icon`.
const ICONS = [
  [/^view/i, 'fa-eye'],
  [/^edit/i, 'fa-pen-to-square'],
  [/^(delete|remove)/i, 'fa-trash-can'],
  [/^restore/i, 'fa-rotate-left'],
  [/^reload/i, 'fa-rotate-right'],
  [/^(cancel|close|clear)/i, 'fa-xmark'],
  [/^send/i, 'fa-paper-plane'],
  [/^(save|update)/i, 'fa-floppy-disk'],
  [/^(add|create)/i, 'fa-plus'],
  [/^generate/i, 'fa-wand-magic-sparkles'],
  [/^(sign in|log in)/i, 'fa-right-to-bracket'],
]

export const iconForLabel = (label) =>
  typeof label === 'string'
    ? ICONS.find(([pattern]) => pattern.test(label.trim()))?.[1]
    : undefined
