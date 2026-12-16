const PLACEHOLDER_VALUES = new Set(['n/a', 'na', 'none', 'null', 'undefined', '-', '--', '#']);

export function sanitizeExternalUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw
    .trim()
    .replace(/^mailto:/i, '')
    .replace(/[),.;]+$/, '')
    .trim();

  if (!trimmed || PLACEHOLDER_VALUES.has(trimmed.toLowerCase())) {
    return undefined;
  }

  // Reject unsafe or non-web schemes explicitly
  if (/^(?:javascript|data|vbscript|file|tel):/i.test(trimmed)) {
    return undefined;
  }

  // Allow scheme-less domain paths like "github.com/user" only if they start with a valid domain
  let candidate = trimmed;
  if (!/^https?:\/\//i.test(candidate)) {
    if (!/^[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+(?:\/.*)?$/.test(candidate)) {
      return undefined;
    }
    candidate = `https://${candidate}`;
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return undefined;
    }
    if (!parsed.hostname || !parsed.hostname.includes('.') || parsed.hostname.startsWith('.')) {
      return undefined;
    }
    return parsed.toString();
  } catch {
    return undefined;
  }
}

export function sanitizeEmail(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim().replace(/^mailto:/i, '').trim();
  if (!trimmed || PLACEHOLDER_VALUES.has(trimmed.toLowerCase())) {
    return undefined;
  }
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed) ? trimmed : undefined;
}
