# Pioneer Match

A memory-card game for the GWIST website. Flip two cards to match a woman in STEM (name card) with her achievement (clue card). After each match a "Meet the scientist" popup opens.

**Play:** open `index.html` in a browser. No build step and no libraries.

## Files

| File | What's in it |
|---|---|
| `index.html` | Screens and markup only (start, game, end, gallery, bio popup) |
| `style.css` | All styling. GWIST colours (sampled from the club Instagram) and fonts are CSS variables at the top |
| `data.js` | All content: `CONFIG` (site URL, difficulty modes, star thresholds, messages) and `PIONEERS` (59 women: 20 historical, 19 India, 20 present day) |
| `game.js` | All game logic, no content |
| `images/` | Portraits from Wikimedia Commons (credited in each popup) |
| `fonts/` | Open Sans, Lora & Fraunces (SIL Open Font License), bundled so the game works offline |
| `FACT-CHECK.md` | Checklist for the second team member to verify every fact |

## How it plays

- Boards: 4×3 (6 pairs), 4×4 (8 pairs, default), 5×4 (10 pairs). Cards resize to fit any screen with no scrolling.
- Each round spreads its pairs evenly across the three groups (historical, India, present day). Within each group, pioneers are picked at random but weighted: ones you haven't met yet are most likely, ones you've seen often are less likely, and anyone from your last two rounds is held back. The game remembers this in `localStorage`, so repeat rounds keep showing new faces.
- The timer starts on the first flip and pauses while a bio popup is open.
- Stars are based on moves: 3★ if moves ≤ pairs × 1.5, 2★ if ≤ pairs × 2.25, otherwise 1★.
- Best score per board and everyone you've met are saved in `localStorage`.
- Pioneer Gallery: everyone met so far, filterable by group. Tap a portrait to reopen her bio.

## Editing

- **Add or change a pioneer:** edit `PIONEERS` in `data.js`. `photo` is optional; without one, the popup shows her initials.
- **Back-to-site link:** set `CONFIG.siteUrl` in `data.js`.
- **Brand:** edit `CONFIG.theme` in `data.js` (mirrored by the `:root` variables in `style.css`). Current GWiST × Plaksha palette: paper `#F4E9DA`, ink `#044544`, brandTeal `#027978`, brandCyan `#03A2B5`, bugCoral `#C84B31`, okSage `#1D7A57`, hintOchre `#B5710A`, fonts Lora (display) & Open Sans (body).
- **Logo & card-back watermark:** `images/gwist-logo.png` (wordmark without subtext) and `images/gwist-mark.png` (woman silhouette `I` monogram used as a CSS mask on card backs).

## Accessibility

Cards are `<button>`s with descriptive `aria-label`s and work with the keyboard. Messages are announced through an `aria-live` region. Animations turn off under `prefers-reduced-motion`.

## Photo licences

Photos are public domain, CC0, CC BY, CC BY-SA or GODL-India files from Wikimedia Commons. Each popup credits the author and licence. Five pioneers (Asima Chatterjee, Kamala Sohonie, Anna Mani, Gagandeep Kang, Muthayya Vanitha) have no freely licensed photo on Wikipedia, so they show initials. The 24 pioneers added in December 2026 don't have photos yet either.
