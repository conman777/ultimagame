# Saltwake · The Bell Below

An original isometric RPG chapter inspired by 1994 dark-fantasy games. Explore the Saltwake coast, recover the Sanctuary Key, and bring the Tidebell home. The game draws terrain, interface, and effects with Canvas and generates audio with WebAudio. Its characters and scenery use original low-poly models baked to local PNG atlases in Blender.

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

The script defaults to the macOS Blender app. Set `BLENDER` to another Blender executable if needed. Add `-- props` to the direct Blender script invocation to rebake only the props atlas.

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
| M, 1–3 | Open the spellbook or cast Flame Bolt, Restoration, and Grant Light |
| J | View your quests and manage the Chronicle save |
| F5, F9 | Save and load the chapter in this browser |
| L, U | Toggle night and sound |
| Esc, ×, click outside | Dismiss an open window or conversation |

Click people to speak and objects to inspect them. Enemy attack warnings give you time to step back or leap away. Click fallen foes to collect their loot. Mana returns gradually after combat. Point at a foe to aim Flame Bolt or use your facing when the pointer is off the playfield.

## Chapter I

- Ask Mara about the bell and search the quay chest for her Brass Key. Kael trades supplies and gear for crowns at the coastal stall.
- The optional sea-stack crossing starts at the quay’s southwest edge. Hold **A + S** or **Left + Down**, then press **Space** just before each gap. Walk to the next edge before jumping again.
- Climb the wide causeway stairs, speak to Ivo at the candle circle, and unlock the Sanctuary. Enter and search the chest beside the altar.
- Follow the gravestones east to the Barrow stairs. Defeat the Tide Revenant and use the Sanctuary Key on the reliquary. Return its Tidebell to Ivo to finish the chapter and receive the Runed Blade and blessing.

The Chronicle stores one save per browser and origin. It preserves your inventory, equipment, vitals, location, opened chests, defeated foes and collected loot, and quest progress. Reset asks you to confirm before erasing that slot.
