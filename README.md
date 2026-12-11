# In One Breath — community mod library

Private library of player-made `.iobmod` packs for **In One Breath**. The game can later fetch `index.json` from this repo and offer an **Online mods** tab in Modding Studio.

This is not official game content. Authors keep the rights to their packs. Packs here were copied from the public In One Breath Discord `#mods` threads so they can be installed and updated from one place.

**All characters in every pack must be fictional adults (18+).** The game's importer rejects anyone younger than 18.

## How to install a mod (Modding Studio)

You need In One Breath **v50.4.33** or later.

1. Download the pack's `.iobmod` file from this repo (`mods/<id>/`).
2. Open the game and go to **Modding Studio**.
3. On the Mod Library (or Create Mod) screen, press **Import .iobmod**.
4. Pick the file you downloaded.
5. Turn the pack **on** in the library if it is not already enabled.

You can also import a pack without this repo: any `.iobmod` file dropped in through Import works the same way.

If a pack is broken, the game imports it disabled and shows the error. Official heroines are never overwritten.

## Packs

### Milk's Characters
- Author: **Evil Milk** (`xerorez_official`)
- Version: `2026.12.03` (date of the latest Discord upload; the pack itself has no version field)
- Girls: Madison (19), Donna (25), Aimi (19)
- Rooms: Madison's Apartment, Fart-Mart, Donna's Home, G.G.U. Courtyard, Warehouse
- File: [`mods/milks-characters/milk_s_characters.iobmod`](mods/milks-characters/milk_s_characters.iobmod) (45.8 MB)
- Source: [Milk's Characters thread](https://discord.com/channels/1568321933768921212/1574328041373565028)
- Music in this pack is from: https://www.looperman.com/users/loops/3315737

**Updated (2026-12-03):** New pack from Evil Milk's Discord thread (16:13 Europe/Warsaw). Adds Aimi (19, mysterious girl) at the Warehouse; adds daily schedules for Madison, Donna and Aimi; removes Donna's custom fart sounds to stay under the pack size limit; adjusts some dialogue; fixes blinking images that used the wrong picture. Pack sha256 `da82ca1059c720b1e392910432711c86d2aa4fc58cb381b415f3d95abbdc1000`.

### Mandy
- Author: **Spooky Secret** (`spookycreature21`) — the pack's author field was empty, so this credit is from the Discord post
- Version: `1` (from `mandy_1.iobmod`)
- Girls: Mandy (28)
- Rooms: Mandy's crypt
- File: [`mods/mandy/mandy_1.iobmod`](mods/mandy/mandy_1.iobmod) (14.7 MB)
- Source: [Mandy mod thread](https://discord.com/channels/1568321933768921212/1575258394368016464)
- The author described this pack as far from finished.

### Ruby mod
- Author: **zerobi** (`zer0bi7992`)
- Version: `2026.12.04.2` (date of the latest Discord upload, with a .2 suffix because the first upload was the same day; the pack itself has no version field)
- Girls: Ruby (23)
- Rooms: Ruby's Studio
- File: [`mods/ruby/ruby_mod.iobmod`](mods/ruby/ruby_mod.iobmod) (6.6 MB)
- Source: [Ruby mod thread](https://discord.com/channels/1568321933768921212/1578253877076304013)
- The author described this as their first mod, with more outfits, rooms, dialogue, and sprite fixes planned.

**Updated (2026-12-04):** New pack from zerobi's Discord thread (07:20 Europe/Warsaw), posted as `ruby_mod_1.2.iobmod`. Revises greetings and the Gaming Sesh minigame (renamed from Game/Goon Sesh): unlocks earlier, longer session, three events instead of one, retuned choices, and a sanity meter. Fixes a typo in a talk line; slightly lowers Ruby's smell. Pack sha256 `0c64fbb49c2cd653d1422126b91384cbab9e493b672c6a6553a7651c921728be`.

### Maya mod
- Author: **flatus** (`flatus.`)
- Version: `2026.12.05` (date of the Discord upload; the pack itself has no version field)
- Girls: Maya (24)
- Rooms: Research Institute
- File: [`mods/maya/maya_mod.iobmod`](mods/maya/maya_mod.iobmod) (14.2 MB)
- Source: [Maya mod thread](https://discord.com/channels/1568321933768921212/1578743558800932975)
- Adds a curious researcher with a weekly schedule and two minigames. The author said the English may sound unnatural because it was translated, and listed more dialogue, costumes, and a possible Japanese version as planned.

### Sable mod
- Author: **Evil Milk** (`milk_official`)
- Version: `2026.12.11.2` (date of the latest Discord upload, with a .2 suffix because the first upload was the same day; the pack itself has no version field)
- Girls: Sable (20)
- Rooms: none added (Sable stays in the player's apartment all day)
- File: [`mods/sable/sable_mod.iobmod`](mods/sable/sable_mod.iobmod) (3.2 MB)
- Source: [Sable Mod thread](https://discord.com/channels/1568321933768921212/1580736602660012072)
- Adds a weird girl who appeared in your apartment one day and insisted it was hers, with two hold minigames (unlocked at relationship 25, hard variant at 50) and two cutscenes. The author listed custom music for her as planned.

**Updated (2026-12-11):** New pack from the Sable Mod Discord thread (09:13 Europe/Warsaw), posted as `sable_mod.iobmod` with a request to update the mod. Adds Sable's missing pictures (portrait, full-body, sitting and back sprites), which were absent from the first upload, so her images now show in game; also switches her outfit mode from "player" to "single". Pack sha256 `24c4f2bb151c163aca6a69ee1a7b3d25f249d0f86abd4cbabdfcebd214ef9fec`.

## Layout

```
index.json                 # schema version 1, list of all mods for the game to fetch later
mods/<id>/mod.json         # id, name, author, version, gameMin, description, tags, girls, cover, sha256, size
mods/<id>/cover.png        # upper-body / face crop (the in-game card is a wide banner)
mods/<id>/*.iobmod         # the installable pack
```

Covers should show the character's face. The Online mods card is a short, wide banner and will crop a full-body picture. Optional `focus` in `mod.json` and `index.json` (for example `"50% 20%"` or `{ "x": 50, "y": 20 }`) sets where the card keeps the image, so the face stays in frame.

GitHub's per-file limit is 100 MB. The game's import limit is 48 MB. Larger packs should go on a GitHub Release, not in the tree.
