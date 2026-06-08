export function cleanDomain(value) {
  return value
    .replace('https://', '')
    .replace('http://', '')
    .replace('www.', '')
    .split('/')[0]
    .trim()
    .toLowerCase();
}

export function uniqueBy(items, key) {
  const seen = new Set();

  return items.filter((item) => {
    const value = item[key];

    if (!value) {
      return false;
    }

    const normalized = String(value).trim().toLowerCase();

    if (seen.has(normalized)) {
      return false;
    }

    seen.add(normalized);
    return true;
  });
}

export function isVerifiedEmail(status) {
  const value = String(status || '').toLowerCase();

  return ['verified', 'valid', 'deliverable'].includes(value);
}