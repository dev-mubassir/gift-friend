/**
 * Sincere Friendship Hinglish / Light Urdu Copy ("Dil se Maafi")
 * Rules enforced:
 * - Strictly aap / aapka / aapko / aapki / aapse pronouns only.
 * - Light Urdu (maafi, sharminda, dil se, qeemti, shukriya, sukoon, dua).
 * - Zero mention of recipient's name or any hint of what happened.
 * - Respectful friendship tone only (no romantic or religious wording).
 */

export const SORRY_COPY = {
  headerBadge: 'Dil Se Maafi',
  swipeHint: 'Neeche scroll karein — kuch dil ki baatein aapke liye',
  holdHeartHint: 'Dil ko thodi der daba ke rakhein',
  chaiNote: 'Ek cup garam chai, thoda sa sukoon',
  tapToPlayButton: 'Tap to play ♪',
  tapToContinueButton: 'Tap to continue the song ♪',
  replayButton: 'Phir se dekhein',
  backButton: 'Wapas jaayein',
  closingLine: 'Koi jaldi nahi. Bas aap hamesha khush aur sukoon mein rahein.',
  signOff: '- Aapka dost',
  chapters: [
    {
      id: 1,
      tag: '01 · Khamoshi',
      sfx: 'sorry!',
      mood: 'sorry-bow',
      reveal: 'wipe-diagonal',
      text: 'Sorry, dil se.',
    },
    {
      id: 2,
      tag: '02 · Ehsaas',
      sfx: 'huff...',
      mood: 'nervous',
      reveal: 'slide-tilt',
      text: 'Jo bhi hua, uske liye main sach mein sharminda hoon.',
    },
    {
      id: 3,
      tag: '03 · Maafi',
      sfx: 'shh...',
      mood: 'teary',
      reveal: 'ink-bloom',
      text: 'Meri wajah se aapko jo bhi takleef hui, uske liye dil se maafi.',
    },
    {
      id: 4,
      tag: '04 · Dosti',
      sfx: 'dil se!',
      mood: 'determined',
      reveal: 'parallax-lines',
      text: 'Aapki dosti mere liye bahut qeemti hai.',
    },
    {
      id: 5,
      tag: '05 · Umeed',
      sfx: 'umeed ♪',
      mood: 'hopeful',
      reveal: 'mask-curtain',
      text: 'Bas itni dua hai ki hum pehle ki tarah normal baat kar saken. Sab kuch bhula ke.',
    },
    {
      id: 6,
      tag: '06 · Waqt',
      sfx: 'dhak-dhak',
      mood: 'blush',
      reveal: 'wipe-diagonal',
      text: 'Koi jaldi nahi. Jab aapka dil kahe, tab.',
    },
    {
      id: 7,
      tag: '07 · Shukriya',
      sfx: 'sukoon ♡',
      mood: 'relieved-smile',
      reveal: 'ink-bloom',
      text: 'Shukriya, yeh sab dekhne ke liye. Aapki muskurahat hamesha aise hi bani rahe.',
    },
  ],
};
