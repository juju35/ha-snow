# Snow Integration — Agent Context

## Purpose
Follows the avalanche bulletin of a French massif, and ships its own Lovelace cards.

## Architecture

```
custom_components/snow/
├── __init__.py       # The avalanche risk and the snow of a French massif, from the bulletins of Météo-France
├── api.py            # Client of the avalanche bulletins of Météo-France (API « DPBRA »), with a free key
├── bulletin.py       # The avalanche bulletin of Météo-France (BRA): its XML, turned into what the sensors and the card show
├── config_flow.py    # Config flow: the key of Météo-France, then the massif; a key refused later is asked again
├── const.py          # Constants for the Snow integration
├── coordinator.py    # Data update coordinator: the latest bulletin of a massif
├── diagnostics.py    # Diagnostics: the massif and its bulletin, without the key
├── entity.py         # Base entity: one service device per massif
├── frontend.py       # Serve the Snow card and load it on every dashboard
├── sensor.py         # Sensors: the avalanche risk, the fresh snow, where the continuous snow begins
├── icons.json / strings.json / translations/*.json / brand/
└── frontend/snow-card.js   # Vanilla JS cards, one classic script, no build
```

## Rules
- This is about safety: never soften, round or guess a risk; what the bulletin does not say is shown as unknown.
- The card always links to the official bulletin.
- The key never goes to the logs nor to the diagnostics.
- The texts of the bulletin go to the card escaped.
- The card finds the entities by `translation_key` in the entity registry: a renamed key breaks it.
- The data and its traps are in « Data sources » of the repository's `CLAUDE.md`.

## Release
The version is in `manifest.json`, `const.py` and the card; see `CLAUDE.md`.
