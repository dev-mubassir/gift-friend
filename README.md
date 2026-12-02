# 🌸 Friendship & Sports Encouragement Gift Website

An elegant, mobile-first interactive digital keepsake created as a personal friendship appreciation and sports encouragement gift for a friend. Designed with a dreamy botanical aesthetic featuring warm cream, soft ivory, sage green, and pastel floral tones.

---

## ✨ Features & Experience Flow

1. **Screen 1: Welcoming Scene**
   - Opening heading: *"A little surprise for you! 🌷"*
   - Subtitle: *"Because even the strongest people deserve a little encouragement sometimes."*
   - Button: *"Let's begin! ♡"*
   - Secret hint pill below the button: *"A second little page is waiting for you. Secret code: 1212"*

2. **Screen 2: Secret Keypad**
   - Passcode **`5656`**: opens the Botanical Garden & Sports Encouragement experience.
   - Passcode **`1212`**: opens the code-split *"Dil se Maafi"* night-sky experience (`src/sorry/`).
   - Message: *"One little secret stands between you and your surprise."*
   - Custom keypad with blooming flower-bud indicators, vibration feedback on mobile, reset, and backspace.

3. **Screen 3: Magical Entrance & Music Seeking (1:20 / 80s)**
   - Persistent background playback of Alfaz's track starts precisely at **1 minute 20 seconds (80 seconds)**.
   - Colorful falling flower rain flurry with sakura petals, daisies, peach petals, leaves, and sparkles behind content.

4. **Screen 4: Main Greeting Hero**
   - Heading: *"Hey, keep blooming! 🌼"*
   - Paragraph: *"Here's a tiny reminder from your friend: you're stronger than you sometimes realise. Every little effort, every tough training session and every challenge you face is helping you become a better version of yourself. Keep believing in yourself!"*

5. **Screen 5: Sports Motivation Section**
   - Heading: *"To the Strong Girl 💪"*
   - Dedicated encouragement for weightlifting, training, and an upcoming tournament.
   - Highlights: *"Lift strong. Play strong. Stay confident. You've got this!"*
   - Delicate sports & strength botanical motifs.

6. **Screen 6: Polaroid Scrapbook Moments**
   - Heading: *"A Few Little Moments 📸"*
   - 4 personal photographs with natural tilts, washi tape, and handwritten captions:
     - *"Keep being you!"*
     - *"A little collection of smiles."*
     - *"Strong, cheerful and unstoppable."*
     - *"Another reason to keep smiling."*
   - Clean scrapbook presentation with preserved aspect ratios and zero disruptive modals.

7. **Screen 7: Vintage Friendship Letter**
   - Heading: *"A Little Note for You"*
   - Displayed on cream ruled paper with vintage postal stamp and pressed floral corners.
   - Heartfelt, respectful encouragement letter with interactive typewriter reveal.
   - Signature: *"Your friend, Someone cheering for you! 💚"*

8. **Screen 8: Final Surprise & Interactive Garden**
   - Heading: *"Go Shine! 🌸"*
   - Message: *"Your next chapter is waiting. Walk into it with confidence, give your best and make yourself proud. Sending you lots of positive energy for your upcoming tournament!"*
   - Final line: *"Keep growing. Keep getting stronger. Keep blooming."*
   - Interactive touch: Tap anywhere to plant blooming flowers!
   - Replay button.

9. **Persistent Music Player**
   - Floating frosted capsule with Play/Pause, Mute, animated equalizer bars, and song title.
   - Gracefully handles browser restrictions and seeks to 80s seamlessly.

10. **Code-Split "Dil se Maafi" Page (`1212`) & Preview Hooks**
   - Dynamically imported via `React.lazy(() => import('./sorry/SorryPage'))` so the main garden bundle stays lightweight.
   - Centralized audio director (`src/audio/audioDirector.js`) ensures only one song plays at any moment, predicts the song at boot, preloads while on the numpad, loops seamlessly back to the start offset, and auto-recovers from unexpected pauses.
   - Visit-based song selection (`localStorage` `sorry_state` = `{ count, song, lastSeen }`): first visit plays *Bulleya* from `40s` (starlit teal night + lanterns); reloading within `120s` keeps the same song; returning after `120s+` advances to *Dagabaaz Re* from `80s` (warm golden dusk + paper planes + chai cup).
   - **Preview URL Hooks**: append `?preview=bulleya` or `?preview=dagabaaz` to force either song when `1212` is entered without reading or writing `sorry_state`. Use `?debug=moods` to display a compact mood/gesture trigger bar without touching `sorry_state`.
   - Original Words Engine (`src/sorry/words/bulleya.json` and `dagabaaz-re.json`) drives `requestAnimationFrame`-synced words, mood expressions, and continuous sticky-ribbon + chapter scrolling.

---

## 🚀 Running the Project

```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npm run dev

# 3. Build for production
npm run build
```
