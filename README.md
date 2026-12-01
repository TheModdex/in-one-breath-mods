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
- Version: `2026.11.29` (date of the latest Discord upload; the pack itself has no version field)
- Girls: Madison (19), Donna (25)
- Rooms: Madison's Apartment, Fart-Mart, Donna's Home, G.G.U. Courtyard, Warehouse
- File: [`mods/milks-characters/milk_s_characters.iobmod`](mods/milks-characters/milk_s_characters.iobmod) (43.2 MB)
- Source: [Milk's Characters thread](https://discord.com/channels/1568321933768921212/1574328041373565028)
- Music in this pack is from: https://www.looperman.com/users/loops/3315737

### Mandy
- Author: **Spooky Secret** (`spookycreature21`) — the pack's author field was empty, so this credit is from the Discord post
- Version: `1` (from `mandy_1.iobmod`)
- Girls: Mandy (28)
- Rooms: Mandy's crypt
- File: [`mods/mandy/mandy_1.iobmod`](mods/mandy/mandy_1.iobmod) (14.7 MB)
- Source: [Mandy mod thread](https://discord.com/channels/1568321933768921212/1575258394368016464)
- The author described this pack as far from finished.

## Layout

```
index.json                 # schema version 1, list of all mods for the game to fetch later
mods/<id>/mod.json         # id, name, author, version, gameMin, description, tags, girls, cover, sha256, size
mods/<id>/cover.png        # from the pack cover if present, otherwise a portrait or promo picture
mods/<id>/*.iobmod         # the installable pack
```

GitHub's per-file limit is 100 MB. The game's import limit is 48 MB. Larger packs should go on a GitHub Release, not in the tree.

## Note on the pack files

`index.json` and each pack's `mod.json` are in this repo. The `.iobmod` files and `cover.png` images are prepared and validated, but they could not be pushed in this first commit because the GitHub connector used here only accepts text files (not binaries).

Until those files are added, download the packs from the Discord threads linked above, or ask Emil for the files. Both packs are under GitHub's 100 MB per-file limit and under the game's 48 MB import limit.

