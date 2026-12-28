export function promptBody(content) {
  // Extract user-facing prompt (after frontmatter)
  const match = content.match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)/);
  if (!match) {
    return content;
  }

  return match[2].trim();
}

export function calculateMatchPercent(output, patterns) {
  const outputLower = String(output || "").toLowerCase();
  let matched = 0;

  for (const pattern of patterns) {
    if (outputLower.includes(pattern.toLowerCase())) {
      matched += 1;
    }
  }

  return Math.round((matched / patterns.length) * 100);
}
