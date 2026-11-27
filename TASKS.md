# Tasks & Next Steps

## Completed (v0.1 — Playable Foundation)
- [x] Scaffold Vite + React + TypeScript project
- [x] Define modular theme packs (Cozy Magic, Animals & Nature, Space & Adventure, Arts/Crafts & Baking)
- [x] Implement progressive 3-stage word mastery (Letter Tiles -> Missing Letters -> Full Spelling)
- [x] Add Web Speech API pronunciation (word + example sentence) and optional hints
- [x] Support both physical keyboard and touch-friendly on-screen tiles / keyboard
- [x] Build customizable SVG character + companion and Star Shop rewards
- [x] Add `localStorage` persistence behind an extensible `StateStore` interface

## Completed (v0.2 — Level Maps & 40-Word Themes)
- [x] Build curvy left-to-right level map with 10 numbered circles (1–10) and Winter's character standing on the active circle
- [x] Expand each themed level to 40 words organized into 10 lessons of 4 words
- [x] Add 4-word lesson flow with Lesson Complete celebration and automatic progression along the map
- [x] Upgrade character to a full-body standing figure used on the map and across the app
- [x] Take each lesson through all 4 difficulty modes (Unscramble -> Harder Unscramble -> Keyboard with Blanks -> Free Spell without blanks), weave in review words from prior lessons, and auto-hide hints after 10 seconds

## Up Next (Let's Explore Together!)
- [x] Add custom word lists module ("My Word List") with shuffled random practice & star rewards
- [x] Add Vercel + Supabase persistent backend, Email/Google auth, and local-to-cloud progress migration
- [x] Magical visual & animation revamp — transform from edutainment UI into a whimsical, storybook-animated game world:
  - Illustrated, layered scenic backdrops per theme (e.g., twinkling castles & clouds, glowing forest & fireflies, drifting planets & nebulae, pastel bakery wonderland) with subtle ambient motion
  - Expressive character & companion animations (idle breathing/blinking, walking/hopping along the curvy path, joyful celebration jumps)
  - Particle effects (sparkles, confetti, floating stars) on correct words and lesson completions, plus tactile game-like HUD & whimsical typography
- [ ] Add fun minigames that Winter can spend earned Stars/points to play (arcade / reward break!)
- [ ] Add adjustable character body shape in Character Studio
- [ ] Auto-generate matching emoji (and optional example sentence + spelling hint) for newly added custom words using a Vercel Serverless Function + AI API (e.g. Gemini)
- [x] Add full-screen / immersive mode (Fullscreen toggle + PWA standalone app manifest for iPad/phone) so it feels more like a video game
- [ ] Playtest with Winter and tune word difficulty, speech rate/voice selection, and favorite themes
- [x] Richer audio design (original, playful game feel):
  - Light background music/ambience on the home/worlds screen + per-theme background music (with separate music & SFX mute toggles so spoken words stay crystal clear)
  - Celebratory chimes & fanfares when spelling a word right or finishing a lesson
  - Gentle nudge sounds on wrong letters, plus tactile UI sounds for button taps, entering a level, and starting a lesson
- [x] Add Grade Level adjustment (Grades 1–6, 960 graded words) & adaptive yearly Placement Test with history
- [ ] Add daily streaks, themed badges, or a trophy room
- [ ] Add a simple theme editor / toggle screen so themes can be enabled/disabled or created in-app
