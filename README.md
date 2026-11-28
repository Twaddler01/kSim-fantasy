# kSim — Fantasy

A mobile-first native HTML/CSS/JavaScript RPG game.

## Relesses

- Latest alpha (development) pre-release:
https://github.com/Twaddler01/kSim-fantasy/releases/tag/v0.7.0-alpha
- NOTE: Current pre-releases are intentionally small to establish and test code architecture; much more content will be added soon.

## Recent Updates

### 0.7.0-alpha - Various Updates

Summary
- Battle, world, and looting enhancements.

Changes
- Added battle popup bubbles for damage dealt and received.
- Updated scrolling for some panels.
- Map panel now uses overlay for details and has a border area around it.
- Inventory panel revamped.
- Inventory system updated.
- Updated player death process.
- **New loot system:**
  - Loot panel enhancement: Loot is available immediately after tapping node again if gathered loot remains. User can return to loot more before timer expires.
  - Loot expiration timer icons added.
  - Gathering: now uses an action progress timer--no longer uses strikes.              
  - Enemy defeat: enemies now drop loot.                                                               
- Camera now centers on player unless panning.
- Guaranteed rolls added for caches.                  

Technical Notes
- Extracted WorldCamera, ZoneRenderer, and ZonezEntityManager from ZoneCanvas.js.
- Added layer to go over world; ActionProgress uses this layer with room for expansion.    

Future Work
- Make panning mode transition smoother.
- Hostile enemies should chase player if within range; All enemies should follow a standard pattern of behavior (evade, leash, etc).
- Basic battle animations; ATTACK button progress cooldown indicator.

## To Run Remotely

- Visit: https://Twaddler01.github.io/kSim-fantasy
- If pronpted, install PWA for a better experience.

## To Run Locally (using included local node server):

1. Install Termux (Android, if applicable).

2. Edit settings.config in /mobile-dev-console/DevServer folder:
```text
directory: <folder of index.html>
start_page: index.html
```

4. Run:
```text
node startServer.js
```

6. Load in browser:
http://localhost:8080/index.html
