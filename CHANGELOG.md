# Changelog

## 1.1.0 - 2027-01-01

### Features
- **`animations: false`**: stops everything that moves in one card, its animations and its transitions, and keeps its states and its buttons. In YAML and in the visual editor, for the full card and the mini card. Nothing changes without it, and the reduced motion setting of the system still stops them everywhere.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.
- The card shows faster the first time after an update, away from home above all: Home Assistant now sends the files of the integration compressed, 30 KB instead of 90 KB

## 1.0.2 - 2026-12-27

### Fixes
- When a value changes, the card is updated in place instead of being written again: hover, focus, scroll and animations are kept.

## 1.0.1 - 2026-12-26

### Fixes
- The dashboard no longer jumps back up when the card is drawn again.
- The keyboard focus stays on its button when the card is drawn again.

## 1.0.0 - 2026-12-23

### Features
- **Avalanche risk of a French massif**, from the daily bulletin of Météo-France: by altitude, with the dangerous slopes and the days after.
- **Fresh snow** and altitude of the continuous snow, north and south.
- **Snow Card** (`custom:snow-card`): a cross-section of the mountain, the snow depth, the compass rose, the fresh snow day by day, the bulletin in one tap.
- **Snow Mini Card** (`custom:snow-mini-card`), with a zoom to the full card.
- Illustrated header where it snows when it has snowed in the massif, night with a dark theme, 22 languages.
