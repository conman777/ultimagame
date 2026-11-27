# Vesper Abbey → *Ultima VIII: Pagan* (1994) Transformation Plan

**Reference Anchors:** Official *Ultima VIII: Pagan* screenshots inspected via Pentagram (`/tmp/u8-combat.png`, `/tmp/u8-minimap.png`, `/tmp/u8-lithos.png`, `/tmp/u8-pyros.png`).
**Baseline Preserved:** The completed 2-Act *Ultima VII* build is safely tagged on `main` as `ultima-7-final` (`6146599`).

---

## Complete List of What Needs to Change (Ultima VII → Ultima VIII)

### 1. Projection & Coordinate System (Core Engine Rewrite)
- **From:** Orthogonal ground + 45° up-left oblique extrusion (`dx = -z, dy = -z`) where walls lean diagonally.
- **To:** **True 2:1 Diamond Isometric (`screenX = (wx - wy)`, `screenY = (wx + wy) * 0.5 - wz`)** where ground tiles are rotated 45° diamonds and **all vertical height (`+z`) rises straight up (`dy = -z`)**.
- **True 3D Isometric Bounding Boxes & Depth Sorting:** Sort objects, walls, pillars, staircases, and actors by isometric painter's order (`wx + wy`, plus elevation `wz`) so characters walk behind tall gothic pillars, climb tiered stone stairs, and stand cleanly on raised stone plazas.

### 2. Visual Art Direction, Palette & Shading
- **From:** Bright medieval VGA palette with crisp `1px` `#000000` comic outlines around every sprite and wall.
- **To:** **Dark, painterly gothic realism**—weathered lichen-gray flagstones, jagged obsidian-indigo cliff water, rich dark umber earth, gnarled mossy/dead trees, warm firelight amber, crimson & gold armor accents, and **textured shaded pixel edges without heavy black cartoon outlines**.

### 3. Character Proportions, 8-Direction Movement & Physics
- **From:** Chunky ~24px top-down sprites with 4-direction walking and no vertical jumping.
- **To:** **Tall, realistic ~44–50px rotoscoped-style sprites** in **8 isometric directions** (`N, NE, E, SE, S, SW, W, NW`), featuring walk/run cycles, **vertical elevation (`z`) + Spacebar jump/step** across tiered ledges and staircases, and directional sword-ready combat stances.

### 4. Multi-Elevation World & Architecture
- **From:** Flat single-plane ground + cutaway single-story wooden/stone cottages.
- **To:** **Multi-tiered gothic world**—lower coastal stone quay with jagged dark-indigo water cliffs, wooden rowboat & campfire → tiered stone stairs rising to an upper gothic temple plaza with carved stone monoliths/pillars, weathered arches, flickering braziers, and an **enterable Gothic Sanctuary** whose upper roof/masonry fades smoothly when stepping inside.

### 5. Authentic *Ultima VIII* UI, Cursors & Dialogue
- **Paperdoll Gump (`B`):** Replace the golden-ochre *Ultima VII* card with *Ultima VIII*'s iconic **beveled silver-stone riveted frame**—tall realistic Avatar paperdoll on the left (sword raised, shield, leather backpack), classic green-numbered `STR / INT / DEX / ARMR / HITS / MANA / WGHT` stat block on the right, and a **blue-mana / red-health split crystal bar**.
- **Backpack Gump (`I` / click backpack):** Replace the organic sack with *Ultima VIII*'s **wide buckled rectangular leather pack** with top flap, red shoulder straps, and dark interior holding clickable/draggable pixel items.
- **Cursor:** Replace the pointing hand with *Ultima VIII*'s **directional colored arrow cursor** (blue arrow pointing toward travel direction; red arrow in combat mode).
- **Dialogue:** Replace the bottom portrait dialogue box with **floating colored gothic pixel text directly over speakers** + clean floating clickable dialogue choices.
- **Minimal HUD Badge:** Add the tiny classic bottom-right **Health/Mana pillar icon** while keeping the rest of the viewport 100% unobstructed.

### 6. Combat & Solo Action-RPG Feel
- **From:** Party-based (*Wayfarer + Sera*) loose melee.
- **To:** **Solo Avatar action-RPG** with crisp directional melee swings, **Spacebar jump**, click-to-walk/run, and dark gothic foes (e.g., **Ghouls / Undead** patrolling the ruined sanctuary courtyard).

---

## Phase 1 Deliverable ("Working Vision")
Build a complete, playable **Ultima VIII: Pagan working vision** (Vite + strict TypeScript, 100% pure offline procedural Canvas + WebAudio, zero image gen or external assets) in an isolated worktree so we can playtest and visually inspect it before deciding to ship it to `main`:
- Coastal stone quay + jagged indigo cliff water + campfire & rowboat + tiered stone stairs → upper Gothic Courtyard + enterable Sanctuary
- Tall 8-direction Avatar with walk/run/jump/combat + 2 NPCs with floating dialogue + 3 Ghouls in live combat
- Beveled silver-stone Paperdoll, buckled Leather Backpack, directional arrow cursor, bottom-right HITS/MANA badge, and dynamic firelight
- Verified via `npm run typecheck`, `npm run build`, and offline headless Chrome with 4 fresh 1600×1000 screenshots.
