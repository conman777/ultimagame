# Vesper Abbey — Full RPG Roadmap

**Visual & Technical Guardrails:** 100% pure offline JavaScript/HTML/CSS Canvas pixel art (zero image generation, zero external URLs or raster/audio assets), `400×250` logical pixel art with nearest-neighbor scaling, 45° up-left oblique projection, `1px` `#000000` outlines, HUD-free fullscreen viewport, Bayer-dithered lighting, custom bitmap font, pointing-hand cursor, and ornate *Ultima VII* gumps.

---

## Milestone 1 — Act I: *The Bell & The Crypt* ✅ (Complete)
- Pilgrim's Court, enterable Rose Chapel & Pilgrim Inn, and the 4-room **Rose Chapel Crypt**
- Paperdoll equipment (`W/S/A/L`), Leather Backpack drag/drop, Mara's Tavern Trade, Quest Chronicle (`J`), `localStorage` Save/Load/Reset (`F5`/`F9`)
- Real-time melee combat (`C` / `Space` / click enemy), Crypt Rats, Skeletal Guard, Bone Warden boss, XP & leveling, Inn rescue

---

## Milestone 2 — Deep *Ultima* Systems: *Magic, Time, Ranged & Sound* ✅ (Complete)

### 1. Classic *Ultima* Reagent & Rune Spellbook (`M` / `magic.js`)
- **4 Collectible & Purchasable Reagents:** `Garlic`, `Ginseng`, `Sulfurous Ash`, `Nightshade` (found growing in abbey gardens/crypt + sold by Brother Oren & Mara; stacked with crisp counts in the backpack/reagent pouch).
- **Ornate Spellbook Gump (`M` or clickable book button on Paperdoll):**
  - Classic *Ultima* open-parchment leather grimoire showing 4 spells with rune sigils, Words of Power, reagent costs, MP/mana cost, and clickable **Cast** (or quick hotkeys `1`–`4`):
    1. **`In Lor` (Light — 1 Sulfurous Ash, 3 MP):** Summons a golden magical aura around the Wayfarer that expands the Bayer-dithered light radius for 60 seconds.
    2. **`An Mani` (Heal — 1 Garlic + 1 Ginseng, 4 MP):** Golden healing sparkles restoring `+14 HP`.
    3. **`Vas Flam` (Firebolt — 1 Sulfurous Ash + 1 Nightshade, 5 MP):** Launches a blazing pixel fireball projectile toward the cursor or nearest foe, exploding in pixel embers for heavy magic damage!
    4. **`An Ex Por` (Unlock — 1 Sulfurous Ash + 1 Garlic, 4 MP):** Magically unlocks a nearby locked chest, door, or trapdoor without needing the key (and briefly reveals secrets).
  - Casting any spell floats classic golden-cyan **Words of Power** (`"In Lor!"`, `"Vas Flam!"`) above the Wayfarer and updates `MP` (slowly regenerating over time and restored by resting at Pilgrim Inn's bed or drinking a Potion!).

### 2. Ranged Combat — Shortbow & Arrows
- Add **`Shortbow`** (`weapon` slot, `+4 ATK`, ranged projectile attack!) and **`Arrows`** (purchasable from Mara / found in the court & crypt).
- When `Shortbow` is equipped in Combat Mode, clicking an enemy or pressing `Space` looses a crisp pixel arrow across the room with impact flash & damage!

### 3. Living World Clock & NPC Daily Schedules
- Replace the static boolean `night` with a real **24-hour Britannia World Clock** (`state.time`, advancing smoothly through **Dawn → Morning → Midday → Dusk → Night**; pressing `L` advances to the next phase of day, and clicking the quilted **Pilgrim Inn Bed** lets you **Rest until Dawn** restoring full HP & MP!).
- Display a subtle, ornate *Ultima*-style **Sun/Moon phase emblem & hour** inside the Paperdoll/Chronicle (keeping the main gameplay viewport unobstructed).
- **Dynamic Lighting Phases:** Warm golden Dawn tint, crisp bright Day, amber-violet Dusk, and full Bayer-dithered torchlit Night (surface torches automatically light at dusk/night unless manually extinguished!).
- **Real NPC Daily Routines & Time-Aware Greetings:**
  - **Brother Oren:** Morning prayers inside Rose Chapel → Midday tending west cloister & garden → Dusk/Night evening vigil inside Rose Chapel by the altar.
  - **Warden Vale:** Morning/Midday patrolling Pilgrim's Court & east gate → Dusk/Night warming up by Pilgrim Inn's hearth & doorway before late-night rounds.
  - **Mara the Innkeeper:** Morning outside inspecting the supply cart & courtyard → Midday through Night inside Pilgrim Inn tending the hearth, bar, and travelers.

### 4. Procedural 1992 Sound Blaster / AdLib WebAudio Engine (`audio.js`)
- 100% pure code using `AudioContext` (unlocks automatically on first user gesture; zero external audio files; toggle mute with **`U`** or icon in Chronicle).
- Crisp retro SFX for footsteps (cobble/wood/crypt stone), sword swing, bow twang, flesh/bone impact, miss whoosh, door creak, chest unlock, iron lever clank & portcullis grind, coin clink, potion gulp/bread crunch, flame toggle, spell Words-of-Power chime & Firebolt burst, and Level Up fanfare.
- Optional gentle procedural medieval lute/harpsichord background motif (quiet, atmospheric, distinct mood for Pilgrim's Court vs. Rose Chapel Crypt, cleanly toggleable with `U`).

---

## Milestone 3 — Act II World Expansion: *Briarwood Road, Thornwatch & Companion* ✅ (Complete)
- **East Road Transition:** Once Warden Vale opens the East Gate (or via Act I completion), step east into **Briarwood Road** (45° oblique autumn forest, sparkling brook & wooden footbridge, ruined wayside shrine, herb glade, wolves & highwaymen, and a **Bandit Watchtower** mini-dungeon).
- **Second Settlement — Thornwatch Hamlet:** Blacksmith (forges upgraded armor/weapons/arrows), Apothecary (reagents & advanced spells), and Act II storyline continuing the Order of the Thorn mystery.
- **Recruitable Party Companion (*Sera the Ranger*):** Joins your party, follows across zones, automatically fights nearby hostiles with a bow or blade, has her own arched portrait, camp/town banter, and a switchable **Companion Paperdoll tab** in the inventory gump!
- **Act II Chronicle:** Track the road, the Bandit Captain and his Sealed Orders, and the Thorn Conspiracy. Deliver the orders to Elira or Brother Oren for Elira's Arcane Ring and a permanent 4 MP blessing.
- **Thornwatch Trade & Runes:** Garrick stocks the Longbow (+7 ATK), Tempered Blade (+8 ATK), shields, armor, and arrows. Elira stocks reagents, potions, the Mana Draught (+12 MP), and scrolls that teach **In Vas Mani** (Greater Heal) and **Kal Vas Flam** (Flame Nova).
- **Persistence:** Version 3 saves keep zone, equipment, Sera's state, learned spells, loot, defeated enemies, and both acts' quest progress. Versions 1 and 2 migrate on load.
