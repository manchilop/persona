/**
 * Tiny, dependency-free HTML templating that is safe by default.
 *
 * Every value interpolated into an `html` tagged template is escaped unless it
 * is itself the result of `html` or explicitly wrapped with `raw`. This keeps
 * user data from config.yml from ever being interpreted as markup.
 */

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ESCAPES[ch]);
}

class SafeHtml {
  constructor(value) {
    this.value = value;
  }

  toString() {
    return this.value;
  }
}

/** Marks a trusted string as already-safe HTML. Never pass user input here. */
export const raw = (value) => new SafeHtml(String(value));

function renderValue(value) {
  if (value === null || value === undefined || value === false) return '';
  if (Array.isArray(value)) return value.map(renderValue).join('');
  if (value instanceof SafeHtml) return value.value;
  return escapeHtml(value);
}

export function html(strings, ...values) {
  let out = strings[0];
  values.forEach((value, i) => {
    out += renderValue(value) + strings[i + 1];
  });
  return new SafeHtml(out);
}
