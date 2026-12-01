/**
 * Mood configuration & optional sidecar loader for the Sorry page.
 * Supports 7 distinct moods with night-sky palettes, character expressions,
 * manga impact effects, and Hinglish SFX bubbles.
 */

export const MOOD_DEFINITIONS = {
  nervous: {
    id: 'nervous',
    label: 'nervous',
    skyTop: '#0B1023',
    skyMid: '#1C2244',
    skyBottom: '#3E2B3E',
    accent: '#9EC5E8',
    effect: 'sweat-shimmer',
    sfx: 'huff...',
  },
  'sorry-bow': {
    id: 'sorry-bow',
    label: 'sorry-bow',
    skyTop: '#0E1026',
    skyMid: '#241F3D',
    skyBottom: '#5B342E',
    accent: '#E8B968',
    effect: 'impact-radial',
    sfx: 'sorry!',
  },
  teary: {
    id: 'teary',
    label: 'teary',
    skyTop: '#080D1F',
    skyMid: '#142244',
    skyBottom: '#2B3A5C',
    accent: '#9BD0F5',
    effect: 'starlight-rain',
    sfx: 'shh...',
  },
  hopeful: {
    id: 'hopeful',
    label: 'hopeful',
    skyTop: '#101531',
    skyMid: '#242A54',
    skyBottom: '#8C583A',
    accent: '#F5C469',
    effect: 'speed-lines',
    sfx: 'hope ♪',
  },
  blush: {
    id: 'blush',
    label: 'blush',
    skyTop: '#14122B',
    skyMid: '#2F2042',
    skyBottom: '#783C46',
    accent: '#F59BB1',
    effect: 'halftone-hearts',
    sfx: 'dhak-dhak',
  },
  determined: {
    id: 'determined',
    label: 'determined',
    skyTop: '#0D132B',
    skyMid: '#25264A',
    skyBottom: '#7A462B',
    accent: '#FFD17A',
    effect: 'speed-burst',
    sfx: 'dil se!',
  },
  'relieved-smile': {
    id: 'relieved-smile',
    label: 'relieved-smile',
    skyTop: '#111630',
    skyMid: '#2B2B4B',
    skyBottom: '#B06F42',
    accent: '#FCE09B',
    effect: 'lantern-glow',
    sfx: 'sukoon ♡',
  },
};

const MOOD_SEQUENCE = [
  'nervous',
  'sorry-bow',
  'teary',
  'hopeful',
  'blush',
  'determined',
  'relieved-smile',
];

export function buildDefaultMoodTimeline(startTime, duration) {
  const safeDuration = Math.max(startTime + 28, duration || startTime + 120);
  const span = safeDuration - startTime;
  const slice = span / MOOD_SEQUENCE.length;

  return MOOD_SEQUENCE.map((mood, idx) => ({
    start: startTime + idx * slice,
    end: startTime + (idx + 1) * slice,
    mood,
    effect: MOOD_DEFINITIONS[mood].effect,
    palette: null,
  }));
}

export async function loadMoodTimeline(moodsSrc, startTime, duration) {
  if (!moodsSrc) {
    return buildDefaultMoodTimeline(startTime, duration);
  }

  try {
    const res = await fetch(moodsSrc, { cache: 'no-cache' });
    if (!res.ok) {
      return buildDefaultMoodTimeline(startTime, duration);
    }
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json') && !contentType.includes('text/plain')) {
      return buildDefaultMoodTimeline(startTime, duration);
    }
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) {
      return buildDefaultMoodTimeline(startTime, duration);
    }
    return data
      .filter((item) => item && typeof item.start === 'number' && MOOD_DEFINITIONS[item.mood])
      .map((item) => ({
        start: item.start,
        end: typeof item.end === 'number' ? item.end : item.start + 15,
        mood: item.mood,
        effect: item.effect || MOOD_DEFINITIONS[item.mood].effect,
        palette: item.palette || null,
      }));
  } catch {
    return buildDefaultMoodTimeline(startTime, duration);
  }
}

export function resolveMoodAtTime(timeline, currentTime) {
  if (!timeline || timeline.length === 0) {
    return MOOD_DEFINITIONS['sorry-bow'];
  }

  for (let i = 0; i < timeline.length; i += 1) {
    const entry = timeline[i];
    if (currentTime >= entry.start && currentTime < entry.end) {
      const base = MOOD_DEFINITIONS[entry.mood] || MOOD_DEFINITIONS['sorry-bow'];
      return entry.palette ? { ...base, ...entry.palette, effect: entry.effect || base.effect } : base;
    }
  }

  const last = timeline[timeline.length - 1];
  if (currentTime >= last.end) {
    return MOOD_DEFINITIONS[last.mood] || MOOD_DEFINITIONS['relieved-smile'];
  }
  const first = timeline[0];
  return MOOD_DEFINITIONS[first.mood] || MOOD_DEFINITIONS.nervous;
}
