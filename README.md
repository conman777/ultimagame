# Vesper Abbey · The Bell & The Crypt / The Thorn Conspiracy

## Run locally or on your LAN

Use Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. To play from another device on the same Wi-Fi or wired LAN, open the **Network** URL printed by Vite on that device.

```sh
npm run typecheck
npm run build
npm run preview
```

The production build is in `dist/`. Serve that directory with any static HTTP server, including under a subdirectory. The bundle has no external runtime requests.

## Play

Begin in Pilgrim’s Court. Warden Vale has lost the key to the Rose Chapel reliquary, and something is scratching beneath the flagstones. Speak to Vale, Brother Oren, and Mara to follow the trail.

| Control | Action |
| --- | --- |
| **WASD**, arrow keys, or click the ground | Walk |
| Click an object, door, or villager | Interact |
| Click a hostile creature | Enter combat and close into melee, or fire the equipped bow |
| **C** / **Space** | Toggle combat stance / attack with the equipped weapon |
| **B** or double-click the Wayfarer | Open the paperdoll and Leather Backpack. Switch to the Sera tab after recruiting her |
| **J** | Open the Chronicle, with Act I and Act II tabs, Save, Load, and Reset |
| **F5** / **F9** | Save / restore the Chronicle in this browser |
| **M** | Open the Spellbook and check the reagent pouch |
| **1–6** | Quick-cast runes. Keys 5–6 require scrolls from Elira |
| **L** | Advance to Dawn, Day, Dusk, or Night |
| **U** | Toggle sound and music, also available in the Chronicle |
| Click the quilted bed at Pilgrim Inn | Rest until dawn and restore full health and mana |
| **Esc** | Close the active gump or cancel an action |

Select a backpack item to use, equip, or drop it. The paperdoll's **W**, **S**, **A**, and **L** slots return equipped gear to the backpack when clicked. Click **+trade** with Mara, Garrick, or Elira, or **+reagents** with Brother Oren. Click a price to buy, or use Mara’s **Sell** tab to sell. The Shortbow costs 10 gold and spends one arrow per shot. Buy a quiver of 10 for 4 gold, or pick up arrow bundles in the court and crypt.

Spells spend MP and reagents from the pouch. Gather Garlic, Ginseng, Sulfurous Ash, and Nightshade in the gardens and crypt, or buy them from Mara and Brother Oren (**+reagents**). Mana slowly returns outside combat, and a Healing Potion restores up to 6 MP alongside its healing. Aim Vas Flam at a foe or let the spell select the nearest foe in its line of fire.

The clock pauses while you read a gump or talk. At 06:00–10:00, Oren prays in Rose Chapel and Mara checks the cart outside the inn. During the day Oren tends the west cloister, Mara runs the inn, and Vale patrols the court and east gate. Oren returns to the chapel at 17:00 and Vale goes to the inn at 18:00. Check the time in the Chronicle or paperdoll.

## Act II · The Thorn Conspiracy

Return the Silver Thorn to Brother Oren and ask Warden Vale about **+road**. Walk through or click the East Gate to reach **Briarwood Road**. Cross the brook on the footbridge, meet Sera beside the ruined shrine, and follow the road east through the arch to **Thornwatch Hamlet**. The routes work in both directions.

Ask Sera to **+join**, **+stay**, or **+follow**. She fights nearby enemies, earns her own XP, and accepts equipment from the shared Leather Backpack. Press **B**, choose **Sera**, select an item, and click **Equip**. **An Mani**, **In Vas Mani**, and resting at Pilgrim Inn restore her health.

Open the Bandit Watchtower door, defeat the Captain, and take the Sealed Orders from his chest. Deliver them through **+orders** with Elira or Brother Oren for the Arcane Ring and a permanent **+4 maximum MP** blessing.

Garrick's smithy sells the **Longbow** (+7 ATK), **Tempered Blade** (+8 ATK), **Kite Shield**, **Plate Mail**, and arrows. Elira's Herb & Candle Apothecary sells all four reagents, Healing Potions, and **Mana Draughts** (+12 MP). Her scrolls immediately add two spells to the Act II page of the Book of Runes.

| Spell | Cost | Effect |
| --- | --- | --- |
| **5 · In Vas Mani** | 8 MP, Garlic, Ginseng, and Sulfurous Ash | Fully heals nearby party members |
| **6 · Kal Vas Flam** | 10 MP, Sulfurous Ash, Nightshade, and Ginseng | Deals heavy fire damage to nearby visible enemies |

The game runs offline with a 400 × 250 canvas. The TypeScript modules draw the maps, sprites, lighting, and interface and synthesizes sound through Web Audio. Saves stay in local storage under `vesper-abbey.act-i` for the address you use to play. The game migrates existing Act I saves when you load them. To move a save to a new address, copy that local-storage entry to the new address or keep serving the game at its previous address. Saves track all four zones, the companion, learned spells, defeated enemies, and both acts’ quests.
