/**
 * Copy for the "Dil se Maafi" experience.
 * Tone: sincere, warm, respectful friend.
 * Rules:
 *  - Strictly aap / aapka / aapko / aapki / aapse only.
 *  - Light Urdu vocabulary (maafi, sharminda, dil se, dua, qeemti, shukriya, sukoon).
 *  - Zero mention of recipient's name or any hint of what happened.
 *  - 10 short cards, one idea each, max 20 words per card.
 */

export const SORRY_COPY = {
  headerBadge: 'Dil Se Maafi',
  swipeHint: 'Upar swipe karein — ek chhota sa khat aapke liye',
  lyricsCompleteHint: 'Neeche ek chhota sa khat intezaar kar raha hai',
  holdHeartHint: 'Dil ko thodi der daba ke rakhein',
  chaiNote: 'Ek cup garam chai, thoda sa sukoon',
  tapToPlayTitle: 'Gaana sunne ke liye tap karein',
  tapToPlayButton: 'Tap to play ♪',
  replayButton: 'Phir se dekhein',
  backButton: 'Wapas jaayein',
  closingLine: 'Koi jaldi nahi. Bas aap hamesha khush rahein, yahi dua hai.',
  signOff: '- Aapka dost',
  cards: [
    {
      id: 1,
      panelTag: '01 · Dil Se',
      sfx: 'sorry!',
      reveal: 'wipe-diagonal',
      text: 'Sorry, dil se.',
    },
    {
      id: 2,
      panelTag: '02 · Ehsaas',
      sfx: 'huff...',
      reveal: 'slide-tilt',
      text: 'Jo bhi hua, uske liye main sach mein bahut sharminda hoon.',
    },
    {
      id: 3,
      panelTag: '03 · Maafi',
      sfx: null,
      reveal: 'ink-bloom',
      text: 'Meri wajah se aapko jo bhi takleef hui, uske liye dil se maafi.',
    },
    {
      id: 4,
      panelTag: '04 · Qeemti',
      sfx: 'dhak-dhak',
      reveal: 'parallax-lines',
      text: 'Aapki dosti aur aapka sukoon mere liye bahut qeemti hai.',
    },
    {
      id: 5,
      panelTag: '05 · Kami',
      sfx: null,
      reveal: 'mask-curtain',
      text: 'Mujhe aapki baatein aur aapki hansi ki bahut kami mehsoos hoti hai.',
    },
    {
      id: 6,
      panelTag: '06 · Dua',
      sfx: 'please ♡',
      reveal: 'wipe-diagonal',
      text: 'Bas ek chhoti si dua hai — please sab bhula ke pehle ki tarah normal baat kar saken.',
    },
    {
      id: 7,
      panelTag: '07 · Waqt',
      sfx: 'shh...',
      reveal: 'slide-tilt',
      text: 'Koi jaldi nahi hai, aur koi pressure bhi nahi. Jab aapka dil kahe, tab.',
    },
    {
      id: 8,
      panelTag: '08 · Khushi',
      sfx: null,
      reveal: 'ink-bloom',
      text: 'Aapki muskurahat aur sukoon hamesha sabse zyada zaroori hai.',
    },
    {
      id: 9,
      panelTag: '09 · Shukriya',
      sfx: 'sukoon',
      reveal: 'parallax-lines',
      text: 'Shukriya, itna waqt nikal kar yeh sab dekhne ke liye.',
    },
    {
      id: 10,
      panelTag: '10 · Hamesha',
      sfx: '♡',
      reveal: 'mask-curtain',
      text: 'Sab kuch bhula ke phir se wahi purani dosti ka intezaar rahega.',
    },
  ],
};
