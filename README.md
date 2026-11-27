# Saltwake · The Bell Below

An original two-chapter isometric RPG inspired by 1994 dark-fantasy games. Explore the Saltwake coast, recover the Sanctuary Key, bring the Tidebell home, and follow its missing clapper into the Sunken Catacombs. The game draws terrain, interface, and effects with Canvas and generates audio with WebAudio. Its characters, Gothic Sanctuary, and dungeon scenery use original low-poly models baked to local PNG atlases in Blender.

## Run locally

```sh
npm install
npm run dev
```

Build the offline game with `npm run build` and serve the resulting `dist/` directory from any static HTTP server. The production build uses relative paths and makes no requests outside that server. `npm run typecheck` runs strict TypeScript checks.

Regenerate the checked-in atlases with Blender 5.2 and its bundled Python and NumPy.

```sh
npm run sprites
```

The script defaults to the macOS Blender app. Set `BLENDER` to another Blender executable if needed. Use `npm run sprites -- -- arch` to rebake just the architecture atlas.

## Controls

| Input | Action |
| --- | --- |
| Hold right mouse or hold left mouse on open ground | Steer toward the cursor. Point close to walk or farther away to run |
| Tap left mouse on terrain | Follow a route to that spot |
| WASD, arrows | Walk in eight directions |
| Shift | Run while held |
| Space | Leap in the direction you are steering or along your current walking route |
| Click enemy, F, Enter | Approach and attack an enemy, or strike nearby |
| C | Ready or lower your weapon |
| B, I | Open the Paperdoll and leather pack. Both can be open together |
| Click or drag an item | Use or equip it, move it in the pack, or drag gear onto the Paperdoll |
| Click a Paperdoll slot | Stow the equipped item in the pack |
| M, 1–4 | Open the spellbook or cast Flame Bolt, Restoration, Grant Light, and Tempest Arc once learned |
| J | View your quests and manage the Chronicle save |
| F5, F9 | Save and load progress in this browser |
| L, U | Toggle night and sound |
| Esc, ×, click outside | Dismiss an open window or conversation |

Click people to speak and objects to inspect them. Enemy attack warnings give you time to step back or leap away. Click fallen foes to collect their loot. Mana returns gradually after combat. Point at a foe to aim Flame Bolt or use your facing when the pointer is off the playfield.

### Mobile and touch

Touch controls appear automatically on phones and tablets in iOS Safari and Android Chrome, in either orientation. On a touchscreen computer, tap the playfield to reveal them.

| Control | Action |
| --- | --- |
| Left thumbstick | Steer in eight directions. Drag partway to walk or to the outer ring to run |
| Jump | Leap while holding the stick in the direction you want to travel. Use the outer ring for longer jumps |
| Act | Strike the closest enemy in combat or interact with a nearby person, chest, lever, or stair |
| Cast | Open the Flame, Mend, Light, and Arc shortcuts. Tap Book for the spellbook. Arc unlocks later in the story |
| Gear, Pack, Log, Night, Audio | Open equipment, the leather pack, or the Chronicle, or toggle night or sound |
| Tap the world or a reply | Walk to a tile, speak, attack, interact, or choose a dialogue reply |
| Tap or drag a pack item | Use or equip it, rearrange the pack, or drag equipment onto the open Paperdoll |

Tap a panel’s **×** or the surrounding playfield to dismiss it. For the short sea-stack gaps, hold the stick partway down-left and tap **Jump** near the edge. For the longer flooded Catacombs gap, hold the stick fully down-right as you jump.

## Chapter I

- Ask Mara about the bell and search the quay chest for her Brass Key. Kael trades supplies and gear for crowns at the coastal stall.
- The optional sea-stack crossing starts at the quay’s southwest edge. Hold **A + S** or **Left + Down**, then press **Space** just before each gap. Walk to the next edge before jumping again.
- Climb the wide causeway stairs, speak to Ivo at the candle circle, and unlock the Sanctuary. Enter and search the chest beside the altar.
- Follow the gravestones east to the Barrow stairs. Defeat the Tide Revenant and use the Sanctuary Key on the reliquary. Return its Tidebell to Ivo to finish the chapter and receive the Runed Blade and blessing.

## Chapter II · The Sunken Catacombs

- Click the stone stair inside the Sanctuary to descend once you have the Brass Key or have returned the Tidebell to Ivo. Click the stair at the Catacombs entrance to return to the Sanctuary.
- Cross the flooded galleries and search the side chambers for Obsidian Plate, Mana Phials, and crowns. Keep a Torch equipped or cast Grant Light between braziers. Flame Bolt briefly lights the path as it flies.
- Walk to the edge of the broken causeway and hold **D + S** or **Right + Down** as you press **Space**. Use the iron winch in the far gallery to raise the Belfry portcullis.
- Defeat the Abyssal Knight, loot its Runed Greatsword, and open the clapper chest. Read the Belfry Tome to learn **Tempest Arc** or learn it when you return the clapper to Ivo. Press **4** to strike a nearby enemy with lightning.

The Chronicle keeps one save per browser and origin. It preserves both zones, the portcullis, opened chests, enemy health and loot, learned spells, and quest progress. Chapter I saves from the earlier release still load. The next F5 writes them in the new format. Reset asks for confirmation before erasing the save.
