/**
 * Standard LRC Parser with optional word-level <mm:ss.xx> tag support.
 * Handles [mm:ss.xx], [mm:ss.xxx], [mm:ss], multiple timestamps per line,
 * and [offset:ms] metadata.
 */

const LINE_TAG_RE = /\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]/g;
const WORD_TAG_RE = /<(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?>/g;
const OFFSET_RE = /^\[offset:\s*([+-]?\d+)\s*\]$/i;

function toSeconds(minStr, secStr, fracStr = '') {
  const mins = Number.parseInt(minStr, 10) || 0;
  const secs = Number.parseInt(secStr, 10) || 0;
  let frac = 0;
  if (fracStr) {
    if (fracStr.length === 1) frac = Number.parseInt(fracStr, 10) / 10;
    else if (fracStr.length === 2) frac = Number.parseInt(fracStr, 10) / 100;
    else frac = Number.parseInt(fracStr.slice(0, 3), 10) / 1000;
  }
  return mins * 60 + secs + frac;
}

function parseWords(rawText, lineTime) {
  const matches = [...rawText.matchAll(WORD_TAG_RE)];
  if (matches.length === 0) {
    const clean = rawText.trim();
    const parts = clean ? clean.split(/\s+/) : [];
    return {
      text: clean,
      words: parts.map((w) => ({ text: w, time: null })),
      hasWordTimings: false,
    };
  }

  const words = [];
  for (let i = 0; i < matches.length; i += 1) {
    const m = matches[i];
    const startIdx = m.index + m[0].length;
    const endIdx = i + 1 < matches.length ? matches[i + 1].index : rawText.length;
    const segmentText = rawText.slice(startIdx, endIdx).trim();
    const wordTime = toSeconds(m[1], m[2], m[3]);
    if (segmentText) {
      words.push({ text: segmentText, time: wordTime });
    }
  }

  const plainText = rawText.replace(WORD_TAG_RE, '').replace(/\s+/g, ' ').trim();
  return {
    text: plainText,
    words: words.length > 0 ? words : [{ text: plainText, time: lineTime }],
    hasWordTimings: words.length > 0,
  };
}

export function parseLrc(lrcContent, { startOffset = 0 } = {}) {
  if (!lrcContent || typeof lrcContent !== 'string') {
    return { lines: [], allLines: [], isPlaceholder: false, hasWordTimings: false };
  }

  const rawLines = lrcContent.split(/\r?\n/);
  let offsetSeconds = 0;
  let isPlaceholder = false;
  const parsed = [];

  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    if (trimmed.includes('[PLACEHOLDER]') || trimmed.toLowerCase().includes('placeholder lrc')) {
      isPlaceholder = true;
    }

    const offsetMatch = trimmed.match(OFFSET_RE);
    if (offsetMatch) {
      offsetSeconds = (Number.parseInt(offsetMatch[1], 10) || 0) / 1000;
      continue;
    }

    const timeMatches = [...trimmed.matchAll(LINE_TAG_RE)];
    if (timeMatches.length === 0) continue;

    const textPart = trimmed.replace(LINE_TAG_RE, '').trim();
    if (!textPart) continue;

    for (const tm of timeMatches) {
      const time = Math.max(0, toSeconds(tm[1], tm[2], tm[3]) + offsetSeconds);
      const { text, words, hasWordTimings } = parseWords(textPart, time);
      if (text) {
        parsed.push({
          time,
          text,
          words,
          hasWordTimings,
          isPlaceholder: text.includes('[PLACEHOLDER]'),
        });
      }
    }
  }

  parsed.sort((a, b) => a.time - b.time);

  const allLines = parsed.map((line, idx) => {
    const nextTime = idx + 1 < parsed.length ? parsed[idx + 1].time : line.time + 4.5;
    return {
      ...line,
      id: `lrc-${idx}`,
      index: idx,
      endTime: Math.max(line.time + 0.5, nextTime),
    };
  });

  // On start, jump straight to the line at the start offset and ignore earlier lines
  const lines = allLines
    .filter((line) => line.endTime > startOffset)
    .map((line, idx) => ({
      ...line,
      visibleIndex: idx,
    }));

  return {
    lines,
    allLines,
    isPlaceholder,
    hasWordTimings: lines.some((l) => l.hasWordTimings),
  };
}

/**
 * Find the active line index at currentTime using binary search.
 * Returns -1 when currentTime is before the first line in `lines`.
 */
export function findActiveLineIndex(lines, currentTime) {
  if (!lines || lines.length === 0) return -1;
  if (currentTime < lines[0].time) return -1;

  let lo = 0;
  let hi = lines.length - 1;
  let ans = 0;

  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (lines[mid].time <= currentTime) {
      ans = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }

  return ans;
}
