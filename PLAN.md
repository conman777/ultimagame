# Vesper Abbey — Act I RPG Plan

**Goal:** Evolve the pure-code *Ultima VII*-style Vesper Abbey visual slice into a complete, self-contained **Chapter I playable RPG** ("The Bell & The Crypt") built on a clean, data-driven engine ready for future chapters.

All visuals remain **100% pure offline JavaScript/Canvas pixel art** (no image generation, no external URLs, no raster assets), preserving the 45° up-left oblique projection, `1px` black outlines, HUD-free fullscreen viewport, Bayer-dithered lighting, custom bitmap font, and ornate *Ultima VII* gumps.

---

## Chapter I Story Loop: *The Bell & The Crypt*

1. **Arrival in Pilgrim's Court:**
   - The Wayfarer arrives at Vesper Abbey to find the chapel reliquary sealed, Warden Vale's brass key lost near the fountain, and strange scratching echoing from beneath the **Rose Chapel** flagstones.
   - Warden Vale keeps the east abbey road barred until the crypt threat is settled.
2. **Investigate & Gear Up:**
   - Talk to **Brother Oren**, **Warden Vale**, and **Mara the Innkeeper**—clues dynamically unlock new dialogue topics and entries in your **Chronicle (`J`)**.
   - Trade gold with **Mara** (`+trade`) for Bread, Healing Potions, a **Brass Lantern**, or a **Steel Sword**, and equip gear directly onto the **Wayfarer Paperdoll (`B`)**.
   - Recover the **Brass Key** by the fountain, open the **Rose Chapel Reliquary**, and discover the **Crypt Key** + clue pointing to the **Chapel Trapdoor**.
3. **Delve into the Rose Chapel Crypt:**
   - Descend the trapdoor into a dark, multi-room 45° oblique stone dungeon lit by toggleable wall sconces and your equipped light source (Bayer-dithered darkness).
   - Fight **Crypt Rats** and **Skeletal Wardens** using real-time *Ultima VII* melee combat (`C` combat stance + click enemy or `Space` to strike, floating damage numbers, XP & level-ups).
   - Pull an **iron wall lever** to raise a barred portcullis, loot treasure chests, defeat the **Bone Warden**, and recover the **Silver Thorn**.
4. **Resolve Chapter I:**
   - Return to the surface and present the **Silver Thorn** to **Brother Oren** to earn a **Blessed Blade** (or sovereign reward + XP), heal to full, and complete Chapter I—unlocking Warden Vale's blessing for the road east.

---

## Core RPG Architecture (Milestone 1)

### 1. Data-Driven State & Persistence (`rpg.js` / clean modular split)
- Centralized serializable game state:
  - `zone`: `'court'` | `'crypt'`
  - `player`: `x, y, dir, hp, maxHp, level, xp, nextXp, gold, combatMode, equip: { weapon, shield, armor, light }`
  - `bag`: array of item IDs (consumables, keys, quest items, equippable gear)
  - `quests`: structured quest states (`lost_key`, `chapel_crypt`, `silver_thorn`) with dynamic journal entries
  - `flags`: opened doors/chests, pulled levers, lit/unlit flames, collected world loot, defeated enemies, NPC dialogue flags
- **Save / Load / New Game** via `localStorage` (accessible from the **Chronicle (`J`)** gump and `F5` / `F9`).

### 2. Real Paperdoll Equipment, Stats & Tavern Trade
- **Equippable gear** with real stat bonuses and lighting effects:
  - Weapons: `Short Sword` (+3 ATK), `Steel Sword` (+6 ATK), `Blessed Blade` (+9 ATK)
  - Shields: `Oak Shield` (+2 DEF), `Abbey Kite Shield` (+4 DEF)
  - Armor: `Chain Hauberk` (+2 DEF), `Plate Mail` (+4 DEF)
  - Light: `Candle` (small radius), `Brass Lantern` (wide warm radius in crypt & night!)
- Paperdoll gump (`B`) displays `LVL`, `HP`, `ATK`, `DEF`, `GOLD`, and active equipment slots; clicking **Equip / Unequip** in the Leather Backpack updates stats and paperdoll visuals.
- Clicking **`+trade`** with Mara opens an ornate buy/sell overlay using `player.gold`.

### 3. Quest Chronicle Gump (`J`)
- Parchment-and-filigree journal gump (also reachable via a compact chronicle icon on the Paperdoll card so the main viewport stays 100% HUD-free).
- Lists active/completed quests, current clues, controls reminder, and **Save / Load / Reset** actions.

### 4. Second Map Zone: The Rose Chapel Crypt (`crypt.js`)
- Built with the same 45° up-left oblique masonry, dressed dark crypt flagstones, stone pillars, wall sconces, sarcophagi, cobwebs, a pullable **wall lever**, a **barred iron portcullis** (blocking the sanctum until pulled), loot chests, and stone stairs back up to Rose Chapel.
- Always dimly lit using the Bayer-dithered light engine so lighting sconces and carrying a Brass Lantern feels genuinely atmospheric and tactical.

### 5. Real-Time *Ultima VII* Combat & Enemies
- Toggle **Combat Mode** with **`C`** (or clicking a hostile enemy directly enters combat and engages).
- Pixel-art 45° oblique enemies with `1px` black outlines and walk/attack/hit frames:
  - **Crypt Rat** (fast, low HP, drops coins)
  - **Skeletal Guard** (patrols crypt halls, drops gold/potion)
  - **Bone Warden** (boss guarding the sanctum vault, guards the Silver Thorn)
- Melee swing arc, brief hit-flash, floating pixel damage numbers, XP gain + `Level Up!` celebration, and classic *Ultima* rescue if defeated (wake up at Pilgrim Inn bed with Mara tending your wounds).

---

## Future Milestones (Post-Act I)
- **Milestone 2:** World Clock (Dawn / Day / Dusk / Night) + full NPC daily schedules + Reagent/Rune Spellbook (*Light*, *Heal*, *Unlock*, *Firebolt*).
- **Milestone 3:** East Forest Road, Bandit Camp, and a second walled town with recruitable party companion.
