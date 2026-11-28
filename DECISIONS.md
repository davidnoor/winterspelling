# Decision Log

This file records human-made product and technical decisions for **Winter's Spelling**.

## 2026-11-27

### 1. Frontend Stack: Vite + React + TypeScript
- **Decision:** Build the game as a client-side web app using Vite, React, and TypeScript.
- **Why:** Fast iteration, strong typing for game state and theme/word data, great interactive UI capabilities, and a straightforward path to connect a backend API/database later.

### 2. Core Spelling Gameplay: Progressive Mastery Modes
- **Decision:** Words progress through three mastery stages as Winter practices them:
  1. **Letter Tiles** (unscramble / tap letters to build the word)
  2. **Missing Letters** (fill in the blanks with partial scaffolding)
  3. **Full Spelling** (spell the complete word from scratch)
- **Support:** Spoken word and example sentence via the browser's Web Speech API, plus optional hints.

### 3. Modular, Pluggable Theme Worlds
- **Decision:** Start with four initial themes (**Starlight Castle / Cozy Magic**, **Whispering Woods / Animals & Nature**, **Cosmic Rocket / Space & Adventure**, and **Cupcake Studio / Arts, Crafts & Baking**), structured as data-driven theme packs so new themes can be added easily and less-fun themes can be removed without changing game logic.

### 4. Dual-Device Input: Laptop Keyboard + Tablet Touch
- **Decision:** Support both physical keyboard typing and touch-friendly on-screen controls (large tappable letter tiles and an on-screen touch keyboard for full spelling) so Winter can play comfortably on either a laptop or an iPad/tablet.

### 5. Browser-First State with Storage Abstraction
- **Decision:** Persist progress, mastery, points, and character customization in `localStorage` behind a clean `StateStore` interface so we can swap in a database/backend later if we host for multiple players.

### 6. Level Map with Curvy Path & 10 Lessons of 4 Words (Winter's Feedback)
- **Decision:** Each theme is a level presented as a scenic map with a curvy left-to-right path containing 10 numbered circles (1–10).
- **Interaction:** Winter's character appears directly on the map standing on a circle. Clicking the circle she is standing on launches that lesson. Clicking another unlocked circle moves her character there.
- **Structure:** Each lesson teaches 4 words, for 40 words per themed level (e.g., Starlight Castle / mythical creatures, Whispering Woods / forest animals, Cosmic Rocket / space, Cupcake Studio / baking & crafts). Completing a lesson unlocks the next circle along the path, and replaying a lesson advances its words through the 3 mastery stages (earning up to 3 stars per circle).

### 7. Full-Body Standing Character Figure
- **Decision:** Replace the circular portrait avatar with a full-body standing character figure (Pokémon Go style, with arms, legs, shoes, full outfit, hat/accessory, and companion standing beside her feet) used on the level map circles and throughout the app.

### 8. Four-Mode Lesson Progression, Review Words & Auto-Hiding Hints
- **Decision:** Each lesson walks through all four difficulty levels for its 4 words:
  1. **Unscramble** (scrambled exact letters of the word)
  2. **Harder Unscramble** (scrambled letters mixed with extra decoy letters)
  3. **Spell on Keyboard** (with letter-count blanks)
  4. **Free Spell** (no blanks — doesn't reveal how many letters are in the word, submitted with Enter / Check)
- **Review:** Lessons 2–10 automatically weave in review words from earlier lessons in the same level.
- **Hints:** Clicking **Hint** shows the hint and automatically hides it after 10 seconds.

### 9. Full-Body Companions, Adjustable Eye Color, Matching Previews & QWERTY Unscramble
- **Decision:** All animals and people in the game use full-body illustrations (no floating heads), character thumbnails in the studio match the actual SVG outfits/items, eye color is customizable, and the Unscramble / Harder Unscramble rounds display the full QWERTY keyboard with unavailable letters greyed out so Winter learns keyboard layout at the same time.

### 10. 8-Second Inactivity Companion Nudges & Mild Red Letter Feedback
- **Decision:** After 8 seconds of inactivity during spelling, Winter's companion gently makes its sound (hoot, meow, squeak, dragon rawr, unicorn chime) with a speech bubble — or her character says "Hello!" / "I'm still here!" if solo — until she interacts again. When a word is spelled incorrectly, any misplaced letters are shaded mild red so she can see which letters to fix.

### 11. Custom Vocabulary Module ("My Word List")
- **Decision:** Add a dedicated **My Word List** module alongside the Character Studio where Winter can add (by typing or by speaking via Web Speech Recognition with spoken/visual confirmation and alternative word choices), listen to, and remove her own spelling words (with optional sentence and hint), persisted in browser storage. Practicing her custom list shuffles and randomly picks words from her list through all 4 difficulty rounds while earning Stars and streaks.

### 12. Deployment & Per-User Cloud Sync (Vercel + Supabase)
- **Decision:** Deploy the Vite app on **Vercel** (auto-deploying from GitHub) and use **Supabase** (Postgres + Row-Level Security + Auth) for persistent per-user state.
- **Auth & Guest Fallback:** Support Email/Password and optional Google Sign-In, while keeping local guest mode as a seamless fallback and automatically migrating existing local progress to the cloud on first sign-in.

### 13. Grade-Level Word Difficulty (Grades 1–6) & Yearly Adaptive Placement Test
- **Decision:** Support 6 grade levels (Grades 1–6) across every theme world so each themed level dynamically serves 40 grade-appropriate words (10 lessons × 4 words) tailored to Winter's current level.
- **Placement Test:** Add an encouraging, adaptive 8-word spoken placement test that adjusts difficulty up/down based on answers, recommends a Grade Level (1–6), awards bonus stars, and saves a dated placement history so Winter can re-test each year and see her growth.

### 14. Deterministic Emoji Matching & Custom Word Editing
- **Decision:** Use the deterministic Unicode keyword library `emojilib` (combined with our built-in 960-word dictionary) to automatically pick accurate emojis for newly added custom words — instant, offline-friendly, and zero API dependencies. Also allow editing existing custom words (word, emoji via searchable picker, example sentence, and hint) directly in **My Word List**.

### 15. More Worlds (Mythical Skies, Coral Cove, Dino Valley) & Fry/Dolch Sight Word Integration
- **Decision:** Add three new full worlds — **Mythical Skies** (Winter's idea: mythical creatures & floating sky realms, unlockable for 300 ⭐), **Coral Cove** (undersea reef & mermaids, unlockable for 500 ⭐), and **Dino Valley** (prehistoric jungle & dinosaurs, unlockable for 750 ⭐) — each with custom illustrated backdrops, adventure-map art, music, and Grades 1–6 words.
- **Fry & Dolch Integration:** Blend 1 grade-appropriate Fry/Dolch high-frequency sight word into every 4-word lesson (3 themed words + 1 Fry/Dolch word) across all 7 worlds and all 6 grade levels.

### 16. Phonetic Pronunciation of Misspellings
- **Decision:** When a word is misspelled, gently pronounce what the child actually wrote phonetically (`"That says <misspelling>. Try <word>."`) so they can hear how their letters sound compared to the real word.

### 17. Universal Full-Body Beings Rule (Winter's Design Rule)
- **Decision:** Any being with a head (people, animals, mythical creatures, aliens, robots) must **never** appear as only a floating head — it always renders as a full body (via `CharacterAvatar`, `CompanionSprite`, `BeingIcon`, or full-body Unicode equivalents).












